const eventRepository = require('../repositories/eventRepository');
const AppError = require('../utils/AppError');

function validateEventPayload(data, { requireSeats = true } = {}) {
  const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = data;
  if (!eventCode || !eventCode.trim()) throw new AppError('Event code is required', 400);
  if (!name || !name.trim()) throw new AppError('Event name is required', 400);
  if (!venue || !venue.trim()) throw new AppError('Venue is required', 400);
  if (!category || !category.trim()) throw new AppError('Category is required', 400);
  if (!dateTime || Number.isNaN(Date.parse(dateTime))) {
    throw new AppError('Valid event date and time are required', 400);
  }
  if (ticketPrice === undefined || Number(ticketPrice) < 0 || Number.isNaN(Number(ticketPrice))) {
    throw new AppError('Ticket price must be a non-negative number', 400);
  }
  if (requireSeats || (seatsAvailable !== undefined && seatsAvailable !== '')) {
    if (!Number.isInteger(Number(seatsAvailable)) || Number(seatsAvailable) < 0) {
      throw new AppError('Seats available must be a non-negative whole number', 400);
    }
  }
}

async function createEvent(data) {
  validateEventPayload(data, { requireSeats: true });
  const code = data.eventCode.trim();
  const existing = await eventRepository.findByCode(code);
  if (existing) {
    throw new AppError('Event code already exists', 409);
  }

  return eventRepository.createEvent({
    eventCode: code,
    name: data.name.trim(),
    venue: data.venue.trim(),
    category: data.category.trim().toLowerCase(),
    dateTime: data.dateTime,
    ticketPrice: Number(data.ticketPrice),
    seatsAvailable: Number(data.seatsAvailable),
  });
}

async function getUpcomingEvents() {
  return eventRepository.findAllUpcoming();
}

async function searchEvents(filters) {
  return eventRepository.searchEvents(filters);
}

async function updateEvent(id, data) {
  const event = await eventRepository.findById(id);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  validateEventPayload(data, { requireSeats: false });
  const code = data.eventCode.trim();
  const existingWithCode = await eventRepository.findByCode(code);
  if (existingWithCode && existingWithCode.id !== Number(id)) {
    throw new AppError('Event code already exists', 409);
  }

  const hasSeats = data.seatsAvailable !== undefined && data.seatsAvailable !== '';
  return eventRepository.updateEvent(id, {
    eventCode: code,
    name: data.name.trim(),
    venue: data.venue.trim(),
    category: data.category.trim().toLowerCase(),
    dateTime: data.dateTime,
    ticketPrice: Number(data.ticketPrice),
    seatsAvailable: hasSeats ? Number(data.seatsAvailable) : undefined,
  });
}

async function deleteEvent(id) {
  const deleted = await eventRepository.deleteEvent(id);
  if (!deleted) {
    throw new AppError('Event not found', 404);
  }
  return { message: 'Event deleted successfully' };
}

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
};