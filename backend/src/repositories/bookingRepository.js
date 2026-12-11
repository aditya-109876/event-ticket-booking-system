const { pool } = require('../config/database');
const AppError = require('../utils/AppError');

async function findByUserId(userId) {
  const result = await pool.query(
    `SELECT b.id, b.user_id, b.event_id, b.tickets, b.total_price, b.booked_at, b.status,
            e.event_code, e.name AS event_name, e.venue, e.category, e.date_time, e.ticket_price
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.user_id = $1
     ORDER BY b.booked_at DESC`,
    [userId]
  );
  return result.rows;
}

async function bookTicketsTransaction({ userId, eventId, tickets }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const eventRes = await client.query(
      'SELECT * FROM events WHERE id = $1 FOR UPDATE',
      [eventId]
    );
    const event = eventRes.rows[0];
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (new Date(event.date_time) <= new Date()) {
      throw new AppError('Cannot book an event that has already passed', 400);
    }

    if (tickets > event.seats_available) {
      throw new AppError('Requested tickets exceed available seats', 400);
    }

    await client.query(
      'UPDATE events SET seats_available = seats_available - $1 WHERE id = $2',
      [tickets, eventId]
    );

    const totalPrice = Number((Number(event.ticket_price) * tickets).toFixed(2));
    const bookingRes = await client.query(
      `INSERT INTO bookings (user_id, event_id, tickets, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [userId, eventId, tickets, totalPrice]
    );

    await client.query('COMMIT');
    return bookingRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function addSeats(eventId, seats) {
  const result = await pool.query(
    `UPDATE events
     SET seats_available = seats_available + $1
     WHERE id = $2
     RETURNING *`,
    [seats, eventId]
  );
  return result.rows[0] || null;
}

async function cancelBookingTransaction({ bookingId, userId }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const bookingRes = await client.query(
      `SELECT b.*, e.date_time AS event_date_time
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [bookingId]
    );
    const booking = bookingRes.rows[0];
    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.user_id !== userId) {
      throw new AppError('You can only cancel your own bookings', 403);
    }

    if (booking.status === 'cancelled') {
      throw new AppError('Booking is already cancelled', 400);
    }

    if (new Date(booking.event_date_time) <= new Date()) {
      throw new AppError('Cannot cancel a booking after the event has already started', 400);
    }

    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query(
      'UPDATE events SET seats_available = seats_available + $1 WHERE id = $2',
      [booking.tickets, booking.event_id]
    );

    await client.query('COMMIT');
    return updatedBooking.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  findByUserId,
  bookTicketsTransaction,
  addSeats,
  cancelBookingTransaction,
};
