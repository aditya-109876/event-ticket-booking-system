const bookingService = require('../services/bookingService');

async function bookTickets(req, res, next) {
  try {
    const booking = await bookingService.bookTickets(req.user.id, req.params.id, req.body);
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
}

async function addSeats(req, res, next) {
  try {
    const event = await bookingService.addSeats(req.params.id, req.body);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await bookingService.getMyBookings(req.user.id);
    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const booking = await bookingService.cancelBooking(req.user.id, req.params.id);
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  bookTickets,
  addSeats,
  getMyBookings,
  cancelBooking,
};
