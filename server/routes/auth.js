const express = require('express');
const bcrypt = require('bcryptjs');
const { queryOne, runQuery } = require('../db');
const { signToken, authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/register', (req, res) => {
  try {
    const {
      full_name,
      email,
      password,
      mobile,
      college_name = 'Kingston College',
      department = 'General',
      year_of_study = '2nd Year',
      role_name = 'participant',
    } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = queryOne('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // Security: public registration only allows participant or audience
    const safeRole = role_name === 'audience' ? 'audience' : 'participant';
    const passwordHash = bcrypt.hashSync(password, 10);

    const result = runQuery(
      `INSERT INTO users (full_name, email, password_hash, mobile, college_name, department, year_of_study, role_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(full_name).trim(),
        normalizedEmail,
        passwordHash,
        mobile ? String(mobile).trim() : '',
        String(college_name).trim(),
        String(department).trim(),
        String(year_of_study).trim(),
        safeRole,
      ]
    );

    const user = queryOne(
      'SELECT id, full_name, email, mobile, college_name, department, year_of_study, role_name, created_at FROM users WHERE id = ?',
      [result.lastInsertRowid]
    );

    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed: ' + err.message });
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const user = queryOne('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (!user.is_active) {
      return res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
    }
    const valid = bcrypt.compareSync(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    const { password_hash, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: 'Login failed: ' + err.message });
  }
});

router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

router.put('/profile', authenticate, (req, res) => {
  try {
    const { full_name, mobile, college_name, department, year_of_study } = req.body;
    runQuery(
      `UPDATE users SET full_name = ?, mobile = ?, college_name = ?, department = ?, year_of_study = ? WHERE id = ?`,
      [
        full_name || req.user.full_name,
        mobile ?? req.user.mobile,
        college_name || req.user.college_name,
        department || req.user.department,
        year_of_study || req.user.year_of_study,
        req.user.id,
      ]
    );
    const updated = queryOne(
      'SELECT id, full_name, email, mobile, college_name, department, year_of_study, role_name FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
