const db = require('../config/db');

const Event = {
  create: async ({ title, dateTime, location, capacity }) => {
    const result = await db.query(
      'INSERT INTO events (title, date_time, location, capacity) VALUES ($1, $2, $3, $4) RETURNING id',
      [title, dateTime, location, capacity]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const eventResult = await db.query('SELECT * FROM events WHERE id = $1', [id]);
    if (eventResult.rows.length === 0) return null;

    const event = eventResult.rows[0];
    const registeredUsersResult = await db.query(
      'SELECT u.id, u.name, u.email FROM users u JOIN registrations r ON u.id = r.user_id WHERE r.event_id = $1',
      [id]
    );
    event.registrations = registeredUsersResult.rows;
    return event;
  },

  findUpcoming: async () => {
    const result = await db.query(
      "SELECT * FROM events WHERE date_time > NOW() ORDER BY date_time ASC, location ASC"
    );
    return result.rows;
  },

  register: async (userId, eventId) => {
    await db.query('INSERT INTO registrations (user_id, event_id) VALUES ($1, $2)', [userId, eventId]);
  },

  cancelRegistration: async (userId, eventId) => {
    const result = await db.query('DELETE FROM registrations WHERE user_id = $1 AND event_id = $2', [userId, eventId]);
    return result.rowCount;
  },
  
  findRegistration: async (userId, eventId) => {
    const result = await db.query('SELECT * FROM registrations WHERE user_id = $1 AND event_id = $2', [userId, eventId]);
    return result.rows[0];
  }
};

module.exports = Event;
