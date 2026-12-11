const express = require('express');
const eventController = require('../controllers/eventController');
const bookingController = require('../controllers/bookingController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/search', eventController.searchEvents);
router.get('/', eventController.getUpcomingEvents);
router.post('/', requireAdmin, eventController.createEvent);
router.put('/:id', requireAdmin, eventController.updateEvent);
router.delete('/:id', requireAdmin, eventController.deleteEvent);
router.post('/:id/book', bookingController.bookTickets);
router.post('/:id/add-seats', requireAdmin, bookingController.addSeats);

module.exports = router;
