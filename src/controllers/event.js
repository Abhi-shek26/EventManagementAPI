const Event = require('../models/event');

// a. Create Event
exports.createEvent = async (req, res, next) => {
  try {
    const { title, date_time, location, capacity } = req.body;

    // Validate capacity
    if (!Number.isInteger(capacity) || capacity <= 0 || capacity > 1000) {
      return res.status(400).json({ message: 'Capacity must be a positive integer up to 1000.' });
    }

    const event = await Event.create({ title, dateTime: date_time, location, capacity });
    res.status(201).json({ message: 'Event created successfully', eventId: event.id });
  } catch (error) {
    next(error);
  }
};

// b. Get Event Details
exports.getEventDetails = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
};

// c. Register for Event
exports.registerForEvent = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const eventId = req.params.id;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    // Constraint: Cannot register for past events
    if (new Date(event.date_time) < new Date()) {
      return res.status(400).json({ message: 'Cannot register for a past event.' });
    }
    
    // Constraint: Cannot register if event is full
    if (event.registrations.length >= event.capacity) {
      return res.status(409).json({ message: 'Event is full.' });
    }

    // Constraint: No duplicate registrations
    const existingRegistration = await Event.findRegistration(userId, eventId);
    if (existingRegistration) {
      return res.status(409).json({ message: 'User is already registered for this event.' });
    }

    await Event.register(userId, eventId);
    res.status(201).json({ message: 'Successfully registered for the event.' });
  } catch (error) {
    next(error);
  }
};

// d. Cancel Registration
exports.cancelRegistration = async (req, res, next) => {
  try {
    const { eventId, userId } = req.params;
    
    const rowCount = await Event.cancelRegistration(userId, eventId);

    if (rowCount === 0) {
      return res.status(404).json({ message: "Registration not found. User wasn't registered for this event." });
    }

    res.status(200).json({ message: 'Registration successfully cancelled.' });
  } catch (error) {
    next(error);
  }
};

// e. List Upcoming Events
exports.listUpcomingEvents = async (req, res, next) => {
  try {
    const events = await Event.findUpcoming();
    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
};

// f. Event Stats
exports.getEventStats = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const totalRegistrations = event.registrations.length;
    const remainingCapacity = event.capacity - totalRegistrations;
    const percentageUsed = totalRegistrations > 0 ? (totalRegistrations / event.capacity) * 100 : 0;

    res.status(200).json({
      totalRegistrations,
      remainingCapacity,
      percentageCapacityUsed: `${percentageUsed.toFixed(2)}%`,
    });
  } catch (error) {
    next(error);
  }
};
