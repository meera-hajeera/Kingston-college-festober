const express = require('express');
const { queryAll, queryOne, runQuery } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

function toMinutes(timeStr) {
  const [h, m] = String(timeStr).split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

router.get('/', (req, res) => {
  try {
    const { day_label, session_slot } = req.query;
    let sql = `
      SELECT s.*, e.category AS event_category, e.image_url AS event_image, e.status AS live_event_status
      FROM schedules s
      LEFT JOIN events e ON s.event_id = e.id
      WHERE 1=1
    `;
    const params = [];
    if (day_label && day_label !== 'All') {
      sql += ' AND s.day_label = ?';
      params.push(day_label);
    }
    if (session_slot && session_slot !== 'All') {
      sql += ' AND s.session_slot = ?';
      params.push(session_slot);
    }
    sql += ' ORDER BY s.event_date ASC, s.start_time ASC';

    const schedules = queryAll(sql, params).map((item) => {
      let participants = [];
      if (item.event_id) {
        participants = queryAll(
          `SELECT COALESCE(team_name, full_name) AS display_name, college_name
           FROM registrations WHERE event_id = ? AND payment_status = 'Paid' LIMIT 8`,
          [item.event_id]
        );
      }
      return {
        ...item,
        effective_status: item.live_event_status || item.status,
        registered_participants: participants,
      };
    });

    res.json({ schedules });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, requireRole('admin'), (req, res) => {
  try {
    const {
      day_label,
      event_date,
      session_slot,
      title,
      event_id = null,
      start_time,
      end_time,
      duration_label,
      venue,
      coordinator_name = 'Festival Committee',
      session_type = 'Competition',
      status = 'Upcoming',
      allow_overlap = false,
      description = '',
    } = req.body;

    if (!day_label || !event_date || !session_slot || !title || !start_time || !end_time || !venue) {
      return res.status(400).json({ error: 'All schedule fields are required.' });
    }

    const startMin = toMinutes(start_time);
    const endMin = toMinutes(end_time);
    if (endMin <= startMin) {
      return res.status(400).json({ error: 'Ending time must be after starting time.' });
    }

    if (!allow_overlap) {
      const sameDayVenue = queryAll(
        'SELECT id, title, start_time, end_time FROM schedules WHERE event_date = ? AND LOWER(venue) = LOWER(?)',
        [event_date, venue]
      );
      const conflict = sameDayVenue.find((s) => {
        const sStart = toMinutes(s.start_time);
        const sEnd = toMinutes(s.end_time);
        return startMin < sEnd && endMin > sStart;
      });
      if (conflict) {
        return res.status(409).json({
          error: `Venue/time conflict with "${conflict.title}" (${conflict.start_time} - ${conflict.end_time}) at ${venue}. Enable "Allow Overlap" if intentional.`,
        });
      }
    }

    const diffMins = endMin - startMin;
    const computedDuration =
      duration_label || (diffMins >= 60 ? `${(diffMins / 60).toFixed(diffMins % 60 === 0 ? 0 : 1)} hrs` : `${diffMins} mins`);

    const result = runQuery(
      `INSERT INTO schedules (day_label, event_date, session_slot, title, event_id, start_time, end_time, duration_label, venue, coordinator_name, session_type, status, allow_overlap, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        day_label,
        event_date,
        session_slot,
        title,
        event_id ? Number(event_id) : null,
        start_time,
        end_time,
        computedDuration,
        venue,
        coordinator_name,
        session_type,
        status,
        allow_overlap ? 1 : 0,
        description,
      ]
    );

    const created = queryOne('SELECT * FROM schedules WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ schedule: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM schedules WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ error: 'Schedule item not found.' });

    const next = { ...existing, ...req.body };
    const startMin = toMinutes(next.start_time);
    const endMin = toMinutes(next.end_time);
    if (endMin <= startMin) {
      return res.status(400).json({ error: 'Ending time must be after starting time.' });
    }

    if (!req.body.allow_overlap) {
      const sameDayVenue = queryAll(
        'SELECT id, title, start_time, end_time FROM schedules WHERE event_date = ? AND LOWER(venue) = LOWER(?) AND id != ?',
        [next.event_date, next.venue, existing.id]
      );
      const conflict = sameDayVenue.find((s) => toMinutes(s.start_time) < endMin && toMinutes(s.end_time) > startMin);
      if (conflict) {
        return res.status(409).json({
          error: `Overlap conflict with "${conflict.title}" (${conflict.start_time} - ${conflict.end_time}).`,
        });
      }
    }

    runQuery(
      `UPDATE schedules SET day_label=?, event_date=?, session_slot=?, title=?, start_time=?, end_time=?, duration_label=?, venue=?, coordinator_name=?, session_type=?, status=?, allow_overlap=?, description=? WHERE id=?`,
      [
        next.day_label,
        next.event_date,
        next.session_slot,
        next.title,
        next.start_time,
        next.end_time,
        next.duration_label,
        next.venue,
        next.coordinator_name,
        next.session_type,
        next.status,
        next.allow_overlap ? 1 : 0,
        next.description,
        existing.id,
      ]
    );
    const updated = queryOne('SELECT * FROM schedules WHERE id = ?', [existing.id]);
    res.json({ schedule: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    runQuery('DELETE FROM schedules WHERE id = ?', [Number(req.params.id)]);
    res.json({ message: 'Schedule entry removed.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
