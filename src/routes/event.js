const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event');

// a. Create Event
router.post('/events', eventController.createEvent);

// b. Get Event Details
router.get('/events/:id', eventController.getEventDetails);

// c. Register for Event
router.post('/events/:id/register', eventController.registerForEvent);

// d. Cancel Registration
router.delete('/events/:eventId/registrations/:userId', eventController.cancelRegistration);

// e. List Upcoming Events
router.get('/events', eventController.listUpcomingEvents);

// f. Event Stats
router.get('/events/:id/stats', eventController.getEventStats);


module.exports = router;
