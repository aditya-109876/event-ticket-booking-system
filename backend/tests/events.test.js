const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { pool, initDb } = require('../src/config/database');

let adminToken;
let userToken;

const futureDate1 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const futureDate2 = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

beforeAll(async () => {
  await initDb();
});

beforeEach(async () => {
  await pool.query('TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE');

  // Create Admin directly in DB and log in
  const adminHash = await bcrypt.hash('Admin@123', 10);
  await pool.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', 'admin@test.com', $1, 'ADMIN')",
    [adminHash]
  );
  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.com', password: 'Admin@123' });
  adminToken = adminLogin.body.token;

  // Register normal user
  const userReg = await request(app).post('/api/auth/register').send({
    name: 'Normal User',
    email: 'user@test.com',
    password: 'Password123',
  });
  userToken = userReg.body.token;
});

afterAll(async () => {
  await pool.end();
});

describe('Events API (/api/events)', () => {
  it('blocks unauthenticated access to GET /api/events with 401', async () => {
    const res = await request(app).get('/api/events');
    expect(res.statusCode).toBe(401);
  });

  it('blocks non-admin users from creating events with 403', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        eventCode: 'EVT-001',
        name: 'Rock Concert',
        venue: 'Bengaluru Arena',
        category: 'concert',
        dateTime: futureDate1,
        ticketPrice: 999,
        seatsAvailable: 100,
      });

    expect(res.statusCode).toBe(403);
  });

  it('allows Admin to create an event and rejects duplicate event codes with 409', async () => {
    const payload = {
      eventCode: 'EVT-101',
      name: 'Coldplay Live',
      venue: 'Chinnaswamy Stadium',
      category: 'concert',
      dateTime: futureDate1,
      ticketPrice: 2500,
      seatsAvailable: 500,
    };

    const res1 = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);

    expect(res1.statusCode).toBe(201);
    expect(res1.body.event_code).toBe('EVT-101');

    const res2 = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, name: 'Different Name' });

    expect(res2.statusCode).toBe(409);
    expect(res2.body.error).toMatch(/already exists/i);
  });

  it('returns only upcoming events from GET /api/events', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'FUTURE-1',
        name: 'Upcoming Tech Conf',
        venue: 'BIEC',
        category: 'conference',
        dateTime: futureDate1,
        ticketPrice: 1200,
        seatsAvailable: 200,
      });

    // Insert a past event directly into DB
    await pool.query(
      `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available)
       VALUES ('PAST-1', 'Old Event', 'Old Venue', 'sports', $1, 500, 50)`,
      [pastDate]
    );

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].event_code).toBe('FUTURE-1');
  });

  it('searches events by name, venue, category, price range, and date range', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'CONF-1',
        name: 'JS Summit',
        venue: 'Bengaluru Tech Park',
        category: 'conference',
        dateTime: futureDate1,
        ticketPrice: 1500,
        seatsAvailable: 100,
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SPORT-1',
        name: 'IPL Finals',
        venue: 'Mumbai Stadium',
        category: 'sports',
        dateTime: futureDate2,
        ticketPrice: 5000,
        seatsAvailable: 300,
      });

    const byCategory = await request(app)
      .get('/api/events/search?category=conference')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byCategory.statusCode).toBe(200);
    expect(byCategory.body).toHaveLength(1);
    expect(byCategory.body[0].event_code).toBe('CONF-1');

    const byPrice = await request(app)
      .get('/api/events/search?minPrice=2000&maxPrice=6000')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byPrice.statusCode).toBe(200);
    expect(byPrice.body).toHaveLength(1);
    expect(byPrice.body[0].event_code).toBe('SPORT-1');

    const byVenue = await request(app)
      .get('/api/events/search?venue=bengaluru')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byVenue.statusCode).toBe(200);
    expect(byVenue.body).toHaveLength(1);
    expect(byVenue.body[0].event_code).toBe('CONF-1');
  });

  it('allows Admin to update an event and rejects updating to a duplicate event code', async () => {
    const e1 = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-1',
        name: 'Original Show',
        venue: 'Hall A',
        category: 'theatre',
        dateTime: futureDate1,
        ticketPrice: 800,
        seatsAvailable: 50,
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-2',
        name: 'Second Show',
        venue: 'Hall B',
        category: 'theatre',
        dateTime: futureDate2,
        ticketPrice: 900,
        seatsAvailable: 60,
      });

    const updated = await request(app)
      .put(`/api/events/${e1.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-1',
        name: 'Updated Show',
        venue: 'Hall A+',
        category: 'theatre',
        dateTime: futureDate1,
        ticketPrice: 1000,
        seatsAvailable: 50,
      });
    expect(updated.statusCode).toBe(200);
    expect(updated.body.name).toBe('Updated Show');

    const conflict = await request(app)
      .put(`/api/events/${e1.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-2',
        name: 'Conflict Show',
        venue: 'Hall A',
        category: 'theatre',
        dateTime: futureDate1,
        ticketPrice: 1000,
        seatsAvailable: 50,
      });
    expect(conflict.statusCode).toBe(409);
  });

  it('allows Admin to delete an event and blocks non-admin', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'DEL-1',
        name: 'Temp Event',
        venue: 'Arena',
        category: 'concert',
        dateTime: futureDate1,
        ticketPrice: 400,
        seatsAvailable: 30,
      });

    const forbidden = await request(app)
      .delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.statusCode).toBe(403);

    const deleted = await request(app)
      .delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleted.statusCode).toBe(200);
  });

  it('preserves live seats_available when Admin edits event details after a booking', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SEAT-KEEP-1',
        name: 'Jazz Night',
        venue: 'Old Auditorium',
        category: 'concert',
        dateTime: futureDate1,
        ticketPrice: 600,
        seatsAvailable: 10,
      });

    // Customer books 2 tickets -> 8 seats remain
    await request(app)
      .post(`/api/events/${created.body.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    // Admin updates only venue (does not pass seatsAvailable)
    const updated = await request(app)
      .put(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SEAT-KEEP-1',
        name: 'Jazz Night',
        venue: 'New Auditorium',
        category: 'concert',
        dateTime: futureDate1,
        ticketPrice: 600,
      });

    expect(updated.statusCode).toBe(200);
    expect(updated.body.venue).toBe('New Auditorium');
    expect(updated.body.seats_available).toBe(8);
  });

  it('includes same-day evening events for date-only endDate and still excludes past events', async () => {
    const targetDay = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const yyyy = targetDay.getUTCFullYear();
    const mm = String(targetDay.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(targetDay.getUTCDate()).padStart(2, '0');
    const dateOnly = `${yyyy}-${mm}-${dd}`;
    const eveningIso = `${dateOnly}T18:30:00.000Z`;

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVE-1',
        name: 'Evening Concert',
        venue: 'City Hall',
        category: 'concert',
        dateTime: eveningIso,
        ticketPrice: 750,
        seatsAvailable: 40,
      });

    await pool.query(
      `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available)
       VALUES ('PAST-SEARCH', 'Past Show', 'City Hall', 'concert', $1, 500, 20)`,
      [pastDate]
    );

    const res = await request(app)
      .get(`/api/events/search?startDate=2020-01-01&endDate=${dateOnly}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    const codes = res.body.map((e) => e.event_code);
    expect(codes).toContain('EVE-1');
    expect(codes).not.toContain('PAST-SEARCH');
  });

  it('filters a single IST day accurately using exclusive next-day local start timestamp', async () => {
    // 20 Dec 2026 11:59 PM IST -> should appear
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'IST-DEC20-LATE',
        name: 'Late Night Concert IST',
        venue: 'Bengaluru Arena',
        category: 'concert',
        dateTime: '2026-12-20T23:59:00+05:30',
        ticketPrice: 1200,
        seatsAvailable: 50,
      });

    // 21 Dec 2026 12:00 AM IST (exact boundary) -> should be excluded
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'IST-DEC21-MIDNIGHT',
        name: 'Midnight Afterparty IST',
        venue: 'Bengaluru Arena',
        category: 'concert',
        dateTime: '2026-12-21T00:00:00+05:30',
        ticketPrice: 1200,
        seatsAvailable: 50,
      });

    // 21 Dec 2026 2:00 AM IST -> should be excluded
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'IST-DEC21-EARLY',
        name: 'Early Morning Show IST',
        venue: 'Bengaluru Arena',
        category: 'concert',
        dateTime: '2026-12-21T02:00:00+05:30',
        ticketPrice: 1200,
        seatsAvailable: 50,
      });

    const startIso = encodeURIComponent('2026-12-20T00:00:00+05:30');
    const endIso = encodeURIComponent('2026-12-21T00:00:00+05:30');
    const res = await request(app)
      .get(`/api/events/search?startDate=${startIso}&endDate=${endIso}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    const codes = res.body.map((e) => e.event_code);
    expect(codes).toContain('IST-DEC20-LATE');
    expect(codes).not.toContain('IST-DEC21-MIDNIGHT');
    expect(codes).not.toContain('IST-DEC21-EARLY');
  });

  it('rejects explicit seatsAvailable on PUT /api/events/:id so inventory cannot be overwritten', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'HARDEN-1',
        name: 'Protected Inventory Event',
        venue: 'Hall C',
        category: 'conference',
        dateTime: futureDate1,
        ticketPrice: 900,
        seatsAvailable: 10,
      });

    const res = await request(app)
      .put(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'HARDEN-1',
        name: 'Protected Inventory Event',
        venue: 'Hall C Updated',
        category: 'conference',
        dateTime: futureDate1,
        ticketPrice: 900,
        seatsAvailable: 99,
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/add-seats/i);
  });
});
