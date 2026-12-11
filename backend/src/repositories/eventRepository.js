const { pool } = require('../config/database');

async function findById(id) {
  const result = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function findByCode(eventCode) {
  const result = await pool.query('SELECT * FROM events WHERE event_code = $1', [eventCode]);
  return result.rows[0] || null;
}

async function findAllUpcoming() {
  const result = await pool.query(
    'SELECT * FROM events WHERE date_time > NOW() ORDER BY date_time ASC'
  );
  return result.rows;
}

async function searchEvents({ name, venue, category, startDate, endDate, minPrice, maxPrice }) {
  const conditions = ['date_time > NOW()'];
  const values = [];
  let idx = 1;

  if (startDate) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(startDate.trim())) {
      conditions.push(`(date_time AT TIME ZONE 'UTC') >= $${idx++}::date`);
      values.push(startDate.trim());
    } else {
      conditions.push(`date_time >= $${idx++}`);
      values.push(startDate);
    }
  }

  if (endDate) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(endDate.trim())) {
      conditions.push(`(date_time AT TIME ZONE 'UTC') < ($${idx++}::date + INTERVAL '1 day')`);
      values.push(endDate.trim());
    } else {
      conditions.push(`date_time <= $${idx++}`);
      values.push(endDate);
    }
  }

  if (name) {
    conditions.push(`name ILIKE $${idx++}`);
    values.push(`%${name.trim()}%`);
  }
  if (venue) {
    conditions.push(`venue ILIKE $${idx++}`);
    values.push(`%${venue.trim()}%`);
  }
  if (category) {
    conditions.push(`LOWER(category) = LOWER($${idx++})`);
    values.push(category.trim());
  }
  if (minPrice !== undefined && minPrice !== '') {
    conditions.push(`ticket_price >= $${idx++}`);
    values.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    conditions.push(`ticket_price <= $${idx++}`);
    values.push(Number(maxPrice));
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const query = `SELECT * FROM events ${whereClause} ORDER BY date_time ASC`;
  const result = await pool.query(query, values);
  return result.rows;
}

async function createEvent({ eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }) {
  const result = await pool.query(
    `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable]
  );
  return result.rows[0];
}

async function updateEvent(id, { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }) {
  if (seatsAvailable !== undefined) {
    const result = await pool.query(
      `UPDATE events
       SET event_code = $1, name = $2, venue = $3, category = $4,
           date_time = $5, ticket_price = $6, seats_available = $7
       WHERE id = $8
       RETURNING *`,
      [eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable, id]
    );
    return result.rows[0] || null;
  }

  const result = await pool.query(
    `UPDATE events
     SET event_code = $1, name = $2, venue = $3, category = $4,
         date_time = $5, ticket_price = $6
     WHERE id = $7
     RETURNING *`,
    [eventCode, name, venue, category, dateTime, ticketPrice, id]
  );
  return result.rows[0] || null;
}

async function deleteEvent(id) {
  const result = await pool.query('DELETE FROM events WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
}

module.exports = {
  findById,
  findByCode,
  findAllUpcoming,
  searchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
};