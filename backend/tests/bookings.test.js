const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { pool, initDb } = require('../src/config/database');

let adminToken;
let user1Token;
let user2Token;
let upcomingEventId;
let pastEventId;

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

beforeAll(async () => {
  await initDb();
});

beforeEach(async () => {
  await pool.query('TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE');

  const adminHash = await bcrypt.hash('Admin@123', 10);
  await pool.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', 'admin@test.com', $1, 'ADMIN')",
    [adminHash]
  );
  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.com', password: 'Admin@123' });
  adminToken = adminLogin.body.token;

  const u1 = await request(app).post('/api/auth/register').send({
    name: 'User One',
    email: 'user1@test.com',
    password: 'Password123',
  });
  user1Token = u1.body.token;

  const u2 = await request(app).post('/api/auth/register').send({
    name: 'User Two',
    email: 'user2@test.com',
    password: 'Password123',
  });
  user2Token = u2.body.token;

  const ev = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      eventCode: 'BOOK-01',
      name: 'Music Fest',
      venue: 'Bengaluru Grounds',
      category: 'concert',
      dateTime: futureDate,
      ticketPrice: 500,
      seatsAvailable: 10,
    });
  upcomingEventId = ev.body.id;

  const pastRes = await pool.query(
    `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available)
     VALUES ('PAST-BOOK', 'Past Concert', 'Old Hall', 'concert', $1, 300, 20)
     RETURNING id`,
    [pastDate]
  );
  pastEventId = pastRes.rows[0].id;
});

afterAll(async () => {
  await pool.end();
});

describe('Bookings & Seats API', () => {
  it('books tickets, stores total_price snapshot & status, and decreases available seats', async () => {
    const res = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 3 });

    expect(res.statusCode).toBe(201);
    expect(res.body.tickets).toBe(3);
    expect(Number(res.body.total_price)).toBe(1500);
    expect(res.body.status).toBe('confirmed');
    expect(res.body.booked_at).toBeDefined();

    const evCheck = await pool.query('SELECT seats_available FROM events WHERE id = $1', [upcomingEventId]);
    expect(evCheck.rows[0].seats_available).toBe(7);
  });

  it('preserves original total_price even if Admin later changes event ticket price', async () => {
    const bookingRes = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });
    expect(Number(bookingRes.body.total_price)).toBe(1000);

    await request(app)
      .put(`/api/events/${upcomingEventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-01',
        name: 'Music Fest',
        venue: 'Bengaluru Grounds',
        category: 'concert',
        dateTime: futureDate,
        ticketPrice: 900,
        seatsAvailable: 8,
      });

    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(Number(myBookings.body[0].total_price)).toBe(1000);
  });

  it('rejects invalid ticket counts (0, negative, decimal, exceeding seats) without changing seats', async () => {
    for (const invalid of [0, -2, 1.5, 'abc', 11]) {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: invalid });
      expect(res.statusCode).toBe(400);
    }

    const evCheck = await pool.query('SELECT seats_available FROM events WHERE id = $1', [upcomingEventId]);
    expect(evCheck.rows[0].seats_available).toBe(10);
  });

  it('rejects booking an event that has already passed with 400', async () => {
    const res = await request(app)
      .post(`/api/events/${pastEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 1 });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/already passed|started/i);
  });

  it('allows Admin to add seats and blocks non-admin or invalid seat counts', async () => {
    const forbidden = await request(app)
      .post(`/api/events/${upcomingEventId}/add-seats`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 25 });
    expect(forbidden.statusCode).toBe(403);

    const badCount = await request(app)
      .post(`/api/events/${upcomingEventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: -5 });
    expect(badCount.statusCode).toBe(400);

    const ok = await request(app)
      .post(`/api/events/${upcomingEventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });
    expect(ok.statusCode).toBe(200);
    expect(ok.body.seats_available).toBe(60);
  });

  it('returns only the logged-in user bookings on GET /api/bookings/me', async () => {
    await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ tickets: 1 });

    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].tickets).toBe(2);
    expect(res.body[0].event_name).toBe('Music Fest');
  });

  it('cancels a booking, restores seats, and rejects double cancellation', async () => {
    const booking = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 4 });

    const cancel1 = await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(cancel1.statusCode).toBe(200);
    expect(cancel1.body.status).toBe('cancelled');

    const evCheck = await pool.query('SELECT seats_available FROM events WHERE id = $1', [upcomingEventId]);
    expect(evCheck.rows[0].seats_available).toBe(10);

    const cancel2 = await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(cancel2.statusCode).toBe(400);
    expect(cancel2.body.error).toMatch(/already cancelled/i);
  });

  it('rejects cancelling another user booking with 403', async () => {
    const booking = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    const res = await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`);
    expect(res.statusCode).toBe(403);
  });

  it('rejects cancelling a booking after the event has started with 400', async () => {
    const booking = await request(app)
      .post(`/api/events/${upcomingEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    // Move event date into the past to simulate event having started
    await pool.query('UPDATE events SET date_time = $1 WHERE id = $2', [pastDate, upcomingEventId]);

    const res = await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/already started/i);
  });
});
