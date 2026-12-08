const express = require('express');
const { queryAll, queryOne, runQuery } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/favorites', authenticate, (req, res) => {
  try {
    const favorites = queryAll(
      `SELECT f.*, e.title, e.category, e.event_date, e.start_time, e.end_time, e.venue, e.image_url, e.status
       FROM favorites f
       JOIN events e ON f.event_id = e.id
       WHERE f.user_id = ?
       ORDER BY e.event_date ASC, e.start_time ASC`,
      [req.user.id]
    );
    res.json({ favorites });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/favorites', authenticate, (req, res) => {
  try {
    const { event_id, reminder_enabled = 1, reminder_minutes = 30 } = req.body;
    if (!event_id) return res.status(400).json({ error: 'event_id is required.' });
    const existing = queryOne('SELECT id FROM favorites WHERE user_id = ? AND event_id = ?', [
      req.user.id,
      Number(event_id),
    ]);
    if (existing) {
      runQuery('UPDATE favorites SET reminder_enabled = ?, reminder_minutes = ? WHERE id = ?', [
        reminder_enabled ? 1 : 0,
        Number(reminder_minutes) || 30,
        existing.id,
      ]);
      return res.json({ saved: true, message: 'Reminder updated for favourite event.' });
    }
    runQuery(
      'INSERT INTO favorites (user_id, event_id, reminder_enabled, reminder_minutes) VALUES (?, ?, ?, ?)',
      [req.user.id, Number(event_id), reminder_enabled ? 1 : 0, Number(reminder_minutes) || 30]
    );
    res.status(201).json({ saved: true, message: 'Event saved to favourites with reminder enabled.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/favorites/:eventId', authenticate, (req, res) => {
  try {
    runQuery('DELETE FROM favorites WHERE user_id = ? AND event_id = ?', [
      req.user.id,
      Number(req.params.eventId),
    ]);
    res.json({ saved: false, message: 'Removed from favourites.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
