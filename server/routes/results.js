const express = require('express');
const crypto = require('crypto');
const multer = require('multer');
const path = require('path');
const { queryAll, queryOne, runQuery, uploadsDir } = require('../db');
const { authenticate, optionalAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const certStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `cert-${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '')}`),
});
const uploadCert = multer({ storage: certStorage });

router.get('/', optionalAuth, (req, res) => {
  try {
    const showAll = req.user && ['admin', 'coordinator'].includes(req.user.role_name);
    const sql = showAll
      ? `SELECT res.*, e.title AS event_title, e.category AS event_category, e.image_url AS event_image, e.event_date
         FROM results res JOIN events e ON res.event_id = e.id ORDER BY res.created_at DESC`
      : `SELECT res.*, e.title AS event_title, e.category AS event_category, e.image_url AS event_image, e.event_date
         FROM results res JOIN events e ON res.event_id = e.id WHERE res.is_published = 1 ORDER BY res.published_at DESC`;
    const results = queryAll(sql);
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Coordinator submits winners OR Admin submits & publishes directly
router.post('/', authenticate, requireRole('coordinator', 'admin'), (req, res) => {
  try {
    const {
      event_id,
      first_prize_winner,
      first_team_name = '',
      first_college = 'Kingston College',
      second_prize_winner,
      second_team_name = '',
      second_college = 'Kingston College',
      third_prize_winner,
      third_team_name = '',
      third_college = 'Kingston College',
      is_published = false,
    } = req.body;

    if (!event_id || !first_prize_winner || !second_prize_winner || !third_prize_winner) {
      return res.status(400).json({ error: 'Event and all three prize winners are required.' });
    }

    const event = queryOne('SELECT * FROM events WHERE id = ?', [Number(event_id)]);
    if (!event) return res.status(404).json({ error: 'Event not found.' });

    if (req.user.role_name === 'coordinator' && event.coordinator_id !== req.user.id) {
      return res.status(403).json({ error: 'Coordinators can only submit results for their assigned events.' });
    }

    const canPublish = req.user.role_name === 'admin' && Boolean(is_published);
    const publishedAt = canPublish ? new Date().toISOString() : null;

    const existing = queryOne('SELECT id FROM results WHERE event_id = ?', [event.id]);
    if (existing) {
      runQuery(
        `UPDATE results SET first_prize_winner=?, first_team_name=?, first_college=?,
         second_prize_winner=?, second_team_name=?, second_college=?,
         third_prize_winner=?, third_team_name=?, third_college=?,
         submitted_by=?, is_published=?, published_at=? WHERE id=?`,
        [
          first_prize_winner,
          first_team_name,
          first_college,
          second_prize_winner,
          second_team_name,
          second_college,
          third_prize_winner,
          third_team_name,
          third_college,
          req.user.id,
          canPublish ? 1 : 0,
          publishedAt,
          existing.id,
        ]
      );
      return res.json({ result: queryOne('SELECT * FROM results WHERE id = ?', [existing.id]) });
    }

    const ins = runQuery(
      `INSERT INTO results (event_id, first_prize_winner, first_team_name, first_college,
       second_prize_winner, second_team_name, second_college,
       third_prize_winner, third_team_name, third_college, submitted_by, is_published, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        event.id,
        first_prize_winner,
        first_team_name,
        first_college,
        second_prize_winner,
        second_team_name,
        second_college,
        third_prize_winner,
        third_team_name,
        third_college,
        req.user.id,
        canPublish ? 1 : 0,
        publishedAt,
      ]
    );

    res.status(201).json({ result: queryOne('SELECT * FROM results WHERE id = ?', [ins.lastInsertRowid]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/publish', authenticate, requireRole('admin'), (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM results WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ error: 'Result not found.' });
    const nextState = req.body.is_published !== undefined ? (req.body.is_published ? 1 : 0) : 1;
    runQuery('UPDATE results SET is_published = ?, published_at = ? WHERE id = ?', [
      nextState,
      nextState ? new Date().toISOString() : null,
      existing.id,
    ]);
    res.json({ result: queryOne('SELECT * FROM results WHERE id = ?', [existing.id]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Certificates endpoints
router.get('/certificates/my', authenticate, (req, res) => {
  try {
    const certificates = queryAll(
      `SELECT c.*, e.title AS event_title, e.category AS event_category, e.event_date
       FROM certificates c
       JOIN events e ON c.event_id = e.id
       WHERE c.user_id = ?
       ORDER BY c.issued_at DESC`,
      [req.user.id]
    );
    res.json({ certificates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/certificates/all', authenticate, requireRole('admin'), (req, res) => {
  try {
    const certificates = queryAll(
      `SELECT c.*, e.title AS event_title, u.email AS user_email
       FROM certificates c
       JOIN events e ON c.event_id = e.id
       JOIN users u ON c.user_id = u.id
       ORDER BY c.issued_at DESC`
    );
    res.json({ certificates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/certificates/issue', authenticate, requireRole('admin'), uploadCert.single('file'), (req, res) => {
  try {
    const { registration_id, user_id, event_id, recipient_name, achievement = 'Merit / Participation' } = req.body;
    let targetUserId = user_id ? Number(user_id) : null;
    let targetEventId = event_id ? Number(event_id) : null;
    let targetName = recipient_name;

    if (registration_id) {
      const reg = queryOne('SELECT * FROM registrations WHERE id = ?', [Number(registration_id)]);
      if (!reg) return res.status(404).json({ error: 'Registration not found.' });
      targetUserId = reg.user_id;
      targetEventId = reg.event_id;
      targetName = targetName || reg.full_name;
    }

    if (!targetUserId || !targetEventId || !targetName) {
      return res.status(400).json({ error: 'Recipient user, event, and name are required.' });
    }

    const code = `CERT-KC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const ins = runQuery(
      `INSERT INTO certificates (certificate_code, user_id, event_id, registration_id, recipient_name, achievement, file_url, issued_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, targetUserId, targetEventId, registration_id ? Number(registration_id) : null, targetName, achievement, fileUrl, req.user.id]
    );
    res.status(201).json({ certificate: queryOne('SELECT * FROM certificates WHERE id = ?', [ins.lastInsertRowid]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
