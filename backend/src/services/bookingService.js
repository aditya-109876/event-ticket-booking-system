const bookingRepository = require('../repositories/bookingRepository');
const AppError = require('../utils/AppError');

async function bookTickets(userId, eventId, { tickets }) {
  if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets < 1) {
    throw new AppError('Number of tickets must be a whole number of at least 1', 400);
  }
  return bookingRepository.bookTicketsTransaction({ userId, eventId, tickets });
}

async function addSeats(eventId, { seats }) {
  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1) {
    throw new AppError('Seats to add must be a whole number of at least 1', 400);
  }
  const updated = await bookingRepository.addSeats(eventId, seats);
  if (!updated) {
    throw new AppError('Event not found', 404);
  }
  return updated;
}

async function getMyBookings(userId) {
  return bookingRepository.findByUserId(userId);
}

async function cancelBooking(userId, bookingId) {
  return bookingRepository.cancelBookingTransaction({ bookingId, userId });
}

module.exports = {
  bookTickets,
  addSeats,
  getMyBookings,
  cancelBooking,
};
