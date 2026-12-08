const express = require('express');
const { queryAll, queryOne, runQuery } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', (req, res) => {
  try {
    const { name, email, phone = '', subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Name, email, subject, and message are required.' });
    }
    const ins = runQuery(
      'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [String(name).trim(), String(email).trim(), String(phone).trim(), String(subject).trim(), String(message).trim()]
    );
    res.status(201).json({
      message: 'Your message has been received by the Kingston College FESTOBER Organizing Committee.',
      inquiry: queryOne('SELECT * FROM contact_messages WHERE id = ?', [ins.lastInsertRowid]),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', authenticate, requireRole('admin'), (req, res) => {
  try {
    const messages = queryAll('SELECT * FROM contact_messages ORDER BY created_at DESC');
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
