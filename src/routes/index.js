const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event');

// Differentiate between listing all upcoming events and creating a new one
router.get('/events', eventController.listUpcomingEvents); 
router.post('/events', eventController.createEvent);

router.get('/events/:id', eventController.getEventDetails);
router.post('/events/:id/register', eventController.registerForEvent);
router.delete('/events/:eventId/registrations/:userId', eventController.cancelRegistration);
router.get('/events/:id/stats', eventController.getEventStats);

module.exports = router;

