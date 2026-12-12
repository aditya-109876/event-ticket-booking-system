require('dotenv').config({ quiet: true });
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const connectionString =
  process.env.NODE_ENV === 'test'
    ? process.env.TEST_DATABASE_URL
    : process.env.DATABASE_URL;

const isProduction = process.env.NODE_ENV === 'production';
const pool = new Pool({
  connectionString,
  ...(isProduction ? { ssl: { rejectUnauthorized: false } } : {}),
});

async function seedInitialData() {
  const adminEmail = process.env.DEMO_ADMIN_EMAIL;
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const normalizedEmail = adminEmail.trim().toLowerCase();
    const existingAdmin = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existingAdmin.rows.length === 0) {
      const hash = await bcrypt.hash(adminPassword, 10);
      await pool.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
        ['System Admin', normalizedEmail, hash, 'ADMIN']
      );
    }
  }

  const existingEvents = await pool.query('SELECT COUNT(*)::int AS count FROM events');
  if (existingEvents.rows[0].count === 0) {
    const sampleEvents = [
      ['CON-2026-01', 'Arijit Singh Live in Concert', 'NICE Grounds, Bengaluru', 'concert', 10, 2499, 120],
      ['CONF-2026-02', 'India Cloud & AI Summit', 'BIEC Exhibition Centre, Bengaluru', 'conference', 15, 1499, 80],
      ['SPT-2026-03', 'Bengaluru T20 Night Clash', 'M. Chinnaswamy Stadium, Bengaluru', 'sports', 20, 1999, 0],
      ['THT-2026-04', 'Hamlet: Modern Stage Edition', 'Ranga Shankara, Bengaluru', 'theatre', 25, 799, 45],
    ];
    for (const [code, name, venue, category, daysAhead, price, seats] of sampleEvents) {
      const eventDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();
      await pool.query(
        `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [code, name, venue, category, eventDate, price, seats]
      );
    }
  }
}

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      event_code VARCHAR(50) UNIQUE NOT NULL,
      name VARCHAR(200) NOT NULL,
      venue VARCHAR(200) NOT NULL,
      category VARCHAR(50) NOT NULL,
      date_time TIMESTAMPTZ NOT NULL,
      ticket_price NUMERIC(10, 2) NOT NULL CHECK (ticket_price >= 0),
      seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      tickets INTEGER NOT NULL CHECK (tickets >= 1),
      total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
      booked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled'))
    );
  `);

  if (process.env.NODE_ENV !== 'test' && process.env.SEED_DEMO_DATA === 'true') {
    await seedInitialData();
  }
}

module.exports = { pool, initDb };