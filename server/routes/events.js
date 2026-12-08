const express = require('express');
const { queryAll, queryOne, runQuery } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

router.get('/', (req, res) => {
  try {
    const { category, status, search, featured } = req.query;
    let sql = `
      SELECT e.*,
        u.full_name AS coordinator_name,
        u.email AS coordinator_email,
        COALESCE(c.contact_phone, u.mobile) AS coordinator_phone,
        c.designation AS coordinator_designation,
        (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.payment_status != 'Failed') AS registered_count,
        (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.payment_status = 'Paid') AS paid_count
      FROM events e
      LEFT JOIN users u ON e.coordinator_id = u.id
      LEFT JOIN coordinators c ON c.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    if (category && category !== 'All') {
      sql += ' AND e.category = ?';
      params.push(category);
    }
    if (status && status !== 'All') {
      sql += ' AND e.status = ?';
      params.push(status);
    }
    if (featured === '1' || featured === 'true') {
      sql += ' AND e.is_featured = 1';
    }
    if (search) {
      sql += ' AND (e.title LIKE ? OR e.description LIKE ? OR e.venue LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    sql += ' ORDER BY e.event_date ASC, e.start_time ASC, e.id ASC';

    const events = queryAll(sql, params).map((ev) => ({
      ...ev,
      available_slots: Math.max(0, (ev.total_slots || 0) - (ev.registered_count || 0)),
    }));
    res.json({ events });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/coordinator/assigned', authenticate, requireRole('coordinator', 'admin'), (req, res) => {
  try {
    const sql =
      req.user.role_name === 'admin'
        ? `SELECT e.*, u.full_name AS coordinator_name,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered_count,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.payment_status = 'Paid') AS paid_count,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.check_in_status = 'Checked In') AS checked_in_count
           FROM events e LEFT JOIN users u ON e.coordinator_id = u.id ORDER BY e.event_date, e.start_time`
        : `SELECT e.*, u.full_name AS coordinator_name,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered_count,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.payment_status = 'Paid') AS paid_count,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.check_in_status = 'Checked In') AS checked_in_count
           FROM events e LEFT JOIN users u ON e.coordinator_id = u.id WHERE e.coordinator_id = ? ORDER BY e.event_date, e.start_time`;

    const events = req.user.role_name === 'admin' ? queryAll(sql) : queryAll(sql, [req.user.id]);
    res.json({ events });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const event = queryOne(
      `SELECT e.*,
        u.full_name AS coordinator_name,
        u.email AS coordinator_email,
        COALESCE(c.contact_phone, u.mobile) AS coordinator_phone,
        c.designation AS coordinator_designation,
        (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.payment_status != 'Failed') AS registered_count
       FROM events e
       LEFT JOIN users u ON e.coordinator_id = u.id
       LEFT JOIN coordinators c ON c.user_id = u.id
       WHERE e.id = ? OR e.slug = ?`,
      [req.params.id, req.params.id]
    );
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    const performers = queryAll(
      `SELECT id, full_name, college_name, team_name, participation_mode, payment_status
       FROM registrations WHERE event_id = ? AND payment_status = 'Paid' ORDER BY created_at DESC LIMIT 30`,
      [event.id]
    );
    res.json({
      event: {
        ...event,
        available_slots: Math.max(0, (event.total_slots || 0) - (event.registered_count || 0)),
      },
      performers,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, requireRole('admin'), (req, res) => {
  try {
    const {
      title,
      category,
      description,
      rules,
      participation_type = 'Individual',
      max_team_members = 1,
      registration_fee = 0,
      prize_first = '₹5,000 + Trophy',
      prize_second = '₹3,000 + Certificate',
      prize_third = '₹1,500 + Certificate',
      event_date,
      start_time,
      end_time,
      venue,
      coordinator_id,
      total_slots = 60,
      image_url,
      status = 'Upcoming',
      is_featured = 0,
    } = req.body;

    if (!title || !category || !description || !rules || !event_date || !start_time || !end_time || !venue) {
      return res.status(400).json({ error: 'Please fill all required event fields.' });
    }

    const baseSlug = slugify(title);
    const existingSlug = queryOne('SELECT id FROM events WHERE slug = ?', [baseSlug]);
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const result = runQuery(
      `INSERT INTO events (
        title, slug, category, description, rules, participation_type, max_team_members,
        registration_fee, prize_first, prize_second, prize_third, event_date, start_time, end_time,
        venue, coordinator_id, total_slots, image_url, status, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        finalSlug,
        category,
        description,
        rules,
        participation_type,
        Number(max_team_members) || 1,
        Number(registration_fee) || 0,
        prize_first,
        prize_second,
        prize_third,
        event_date,
        start_time,
        end_time,
        venue,
        coordinator_id ? Number(coordinator_id) : null,
        Number(total_slots) || 60,
        image_url || '/images/banners/banner-cultural.jpg',
        status,
        is_featured ? 1 : 0,
      ]
    );

    const created = queryOne('SELECT * FROM events WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ event: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authenticate, requireRole('admin', 'coordinator'), (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    if (req.user.role_name === 'coordinator' && existing.coordinator_id !== req.user.id) {
      return res.status(403).json({ error: 'Coordinators can only update events assigned to them.' });
    }

    if (req.user.role_name === 'coordinator') {
      const { status } = req.body;
      if (!['Upcoming', 'Ongoing', 'Completed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status. Use Upcoming, Ongoing, or Completed.' });
      }
      runQuery('UPDATE events SET status = ? WHERE id = ?', [status, existing.id]);
      const updated = queryOne('SELECT * FROM events WHERE id = ?', [existing.id]);
      return res.json({ event: updated });
    }

    const fields = {
      title: req.body.title ?? existing.title,
      category: req.body.category ?? existing.category,
      description: req.body.description ?? existing.description,
      rules: req.body.rules ?? existing.rules,
      participation_type: req.body.participation_type ?? existing.participation_type,
      max_team_members: req.body.max_team_members ?? existing.max_team_members,
      registration_fee: req.body.registration_fee ?? existing.registration_fee,
      prize_first: req.body.prize_first ?? existing.prize_first,
      prize_second: req.body.prize_second ?? existing.prize_second,
      prize_third: req.body.prize_third ?? existing.prize_third,
      event_date: req.body.event_date ?? existing.event_date,
      start_time: req.body.start_time ?? existing.start_time,
      end_time: req.body.end_time ?? existing.end_time,
      venue: req.body.venue ?? existing.venue,
      coordinator_id: req.body.coordinator_id !== undefined ? req.body.coordinator_id : existing.coordinator_id,
      total_slots: req.body.total_slots ?? existing.total_slots,
      image_url: req.body.image_url ?? existing.image_url,
      status: req.body.status ?? existing.status,
      is_featured: req.body.is_featured !== undefined ? (req.body.is_featured ? 1 : 0) : existing.is_featured,
    };

    runQuery(
      `UPDATE events SET
        title=?, category=?, description=?, rules=?, participation_type=?, max_team_members=?,
        registration_fee=?, prize_first=?, prize_second=?, prize_third=?, event_date=?, start_time=?, end_time=?,
        venue=?, coordinator_id=?, total_slots=?, image_url=?, status=?, is_featured=?
       WHERE id=?`,
      [
        fields.title,
        fields.category,
        fields.description,
        fields.rules,
        fields.participation_type,
        Number(fields.max_team_members),
        Number(fields.registration_fee),
        fields.prize_first,
        fields.prize_second,
        fields.prize_third,
        fields.event_date,
        fields.start_time,
        fields.end_time,
        fields.venue,
        fields.coordinator_id ? Number(fields.coordinator_id) : null,
        Number(fields.total_slots),
        fields.image_url,
        fields.status,
        fields.is_featured,
        existing.id,
      ]
    );
    const updated = queryOne('SELECT * FROM events WHERE id = ?', [existing.id]);
    res.json({ event: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    const existing = queryOne('SELECT id FROM events WHERE id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    runQuery('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
