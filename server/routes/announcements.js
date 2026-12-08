const express = require('express');
const { queryAll, queryOne, runQuery } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const { category } = req.query;
    let sql = `
      SELECT a.*, u.full_name AS author_name, e.title AS event_title
      FROM announcements a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN events e ON a.event_id = e.id
      WHERE 1=1
    `;
    const params = [];
    if (category && category !== 'All') {
      sql += ' AND a.category = ?';
      params.push(category);
    }
    sql += ' ORDER BY CASE WHEN a.priority = "Urgent" THEN 0 ELSE 1 END, a.created_at DESC, a.id DESC';
    const announcements = queryAll(sql, params);
    res.json({ announcements });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, requireRole('admin', 'coordinator'), (req, res) => {
  try {
    const { title, message, category = 'General', priority = 'Normal', event_id = null, is_ticker = 1 } = req.body;
    if (!title || !message) {
      return res.status(400).json({ error: 'Announcement title and message are required.' });
    }

    if (req.user.role_name === 'coordinator') {
      if (!event_id) {
        return res.status(403).json({ error: 'Coordinators must link announcements to an assigned event.' });
      }
      const ev = queryOne('SELECT coordinator_id FROM events WHERE id = ?', [Number(event_id)]);
      if (!ev || ev.coordinator_id !== req.user.id) {
        return res.status(403).json({ error: 'Coordinators can only post announcements for their assigned events.' });
      }
    }

    const result = runQuery(
      `INSERT INTO announcements (title, message, category, priority, event_id, created_by, is_ticker)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, message, category, priority, event_id ? Number(event_id) : null, req.user.id, is_ticker ? 1 : 0]
    );
    const created = queryOne('SELECT * FROM announcements WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ announcement: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    runQuery('DELETE FROM announcements WHERE id = ?', [Number(req.params.id)]);
    res.json({ message: 'Announcement removed.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
