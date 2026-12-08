const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const { queryAll, queryOne, runQuery, uploadsDir } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '');
    cb(null, `upload-${Date.now()}-${safeName}`);
  },
});
const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Public read endpoints for Sponsors, Gallery, and Home Hero Stats
router.get('/public/overview', (req, res) => {
  try {
    const totalEvents = queryOne('SELECT COUNT(*) AS cnt FROM events')?.cnt || 0;
    const totalParticipants = queryOne("SELECT COUNT(*) AS cnt FROM registrations WHERE payment_status != 'Failed'")?.cnt || 0;
    const totalStalls = queryOne('SELECT COUNT(*) AS cnt FROM food_stalls')?.cnt || 0;
    const totalSponsors = queryOne('SELECT COUNT(*) AS cnt FROM sponsors')?.cnt || 0;
    res.json({
      total_events: totalEvents,
      total_participants: totalParticipants,
      total_food_stalls: totalStalls,
      total_sponsors: totalSponsors,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/public/sponsors', (req, res) => {
  try {
    const sponsors = queryAll('SELECT * FROM sponsors ORDER BY display_order ASC, id ASC');
    res.json({ sponsors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/public/gallery', (req, res) => {
  try {
    const { category } = req.query;
    let sql = 'SELECT * FROM gallery_items';
    const params = [];
    if (category && category !== 'All') {
      sql += ' WHERE category = ?';
      params.push(category);
    }
    sql += ' ORDER BY id ASC';
    const items = queryAll(sql, params);
    res.json({ gallery: items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin protected routes
router.get('/stats', authenticate, requireRole('admin'), (req, res) => {
  try {
    const totalUsers = queryOne('SELECT COUNT(*) AS cnt FROM users')?.cnt || 0;
    const participants = queryOne("SELECT COUNT(*) AS cnt FROM users WHERE role_name = 'participant'")?.cnt || 0;
    const audience = queryOne("SELECT COUNT(*) AS cnt FROM users WHERE role_name = 'audience'")?.cnt || 0;
    const coordinators = queryOne("SELECT COUNT(*) AS cnt FROM users WHERE role_name = 'coordinator'")?.cnt || 0;
    const totalRegistrations = queryOne('SELECT COUNT(*) AS cnt FROM registrations')?.cnt || 0;
    const paidRegistrations = queryOne("SELECT COUNT(*) AS cnt FROM registrations WHERE payment_status = 'Paid'")?.cnt || 0;
    const totalRevenue = queryOne("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'Successful'")?.total || 0;
    const totalEvents = queryOne('SELECT COUNT(*) AS cnt FROM events')?.cnt || 0;
    const totalFoodOrders = queryOne('SELECT COUNT(*) AS cnt FROM food_orders')?.cnt || 0;

    const eventStats = queryAll(`
      SELECT e.id, e.title, e.category, e.registration_fee, e.total_slots, e.status,
             u.full_name AS coordinator_name,
             COUNT(r.id) AS registration_count,
             SUM(CASE WHEN r.payment_status = 'Paid' THEN 1 ELSE 0 END) AS paid_count,
             COALESCE(SUM(CASE WHEN r.payment_status = 'Paid' THEN r.fee_amount ELSE 0 END), 0) AS revenue
      FROM events e
      LEFT JOIN registrations r ON r.event_id = e.id
      LEFT JOIN users u ON e.coordinator_id = u.id
      GROUP BY e.id
      ORDER BY registration_count DESC, e.title ASC
    `);

    res.json({
      stats: {
        totalUsers,
        participants,
        audience,
        coordinators,
        totalRegistrations,
        paidRegistrations,
        totalRevenue,
        totalEvents,
        totalFoodOrders,
      },
      eventStats,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/users', authenticate, requireRole('admin'), (req, res) => {
  try {
    const { role_name } = req.query;
    let sql = `
      SELECT u.id, u.full_name, u.email, u.mobile, u.college_name, u.department, u.year_of_study,
             u.role_name, u.is_active, u.created_at, c.designation, c.contact_phone
      FROM users u
      LEFT JOIN coordinators c ON c.user_id = u.id
    `;
    const params = [];
    if (role_name && role_name !== 'All') {
      sql += ' WHERE u.role_name = ?';
      params.push(role_name);
    }
    sql += ' ORDER BY u.created_at DESC';
    res.json({ users: queryAll(sql, params) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/coordinators', authenticate, requireRole('admin'), (req, res) => {
  try {
    const { full_name, email, password, mobile, department = 'Events', designation = 'Event Coordinator' } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const normEmail = String(email).trim().toLowerCase();
    const existing = queryOne('SELECT id FROM users WHERE email = ?', [normEmail]);
    if (existing) return res.status(409).json({ error: 'Email already in use.' });

    const hash = bcrypt.hashSync(password, 10);
    const ins = runQuery(
      `INSERT INTO users (full_name, email, password_hash, mobile, college_name, department, year_of_study, role_name)
       VALUES (?, ?, ?, ?, 'Kingston College', ?, 'Faculty / Lead', 'coordinator')`,
      [full_name, normEmail, hash, mobile || '', department]
    );
    runQuery(
      'INSERT INTO coordinators (user_id, designation, department, contact_phone) VALUES (?, ?, ?, ?)',
      [ins.lastInsertRowid, designation, department, mobile || '']
    );

    const created = queryOne(
      'SELECT id, full_name, email, mobile, department, role_name, is_active FROM users WHERE id = ?',
      [ins.lastInsertRowid]
    );
    res.status(201).json({ coordinator: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/users/:id/toggle', authenticate, requireRole('admin'), (req, res) => {
  try {
    const user = queryOne('SELECT id, is_active, role_name FROM users WHERE id = ?', [Number(req.params.id)]);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    if (user.id === req.user.id) return res.status(400).json({ error: 'You cannot deactivate your own admin account.' });
    const nextState = user.is_active ? 0 : 1;
    runQuery('UPDATE users SET is_active = ? WHERE id = ?', [nextState, user.id]);
    res.json({ is_active: nextState });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/registrations', authenticate, requireRole('admin'), (req, res) => {
  try {
    const registrations = queryAll(
      `SELECT r.*, e.title AS event_title, e.category AS event_category, p.transaction_id
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       LEFT JOIN payments p ON p.registration_id = r.id AND p.status = 'Successful'
       ORDER BY r.created_at DESC`
    );
    res.json({ registrations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sponsors', authenticate, requireRole('admin'), (req, res) => {
  try {
    const { name, tier, tagline = '', logo_url, website_url, display_order = 1 } = req.body;
    if (!name || !tier || !website_url) {
      return res.status(400).json({ error: 'Sponsor name, tier, and website link are required.' });
    }
    const ins = runQuery(
      'INSERT INTO sponsors (name, tier, tagline, logo_url, website_url, display_order) VALUES (?, ?, ?, ?, ?, ?)',
      [name, tier, tagline, logo_url || '/images/banners/banner-tech.jpg', website_url, Number(display_order) || 1]
    );
    res.status(201).json({ sponsor: queryOne('SELECT * FROM sponsors WHERE id = ?', [ins.lastInsertRowid]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/sponsors/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    runQuery('DELETE FROM sponsors WHERE id = ?', [Number(req.params.id)]);
    res.json({ message: 'Sponsor deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/gallery', authenticate, requireRole('admin'), (req, res) => {
  try {
    const { title, category, caption = '', image_url, year = 'FESTOBER' } = req.body;
    if (!title || !category || !image_url) {
      return res.status(400).json({ error: 'Title, category, and image URL are required.' });
    }
    const ins = runQuery(
      'INSERT INTO gallery_items (title, category, caption, image_url, year) VALUES (?, ?, ?, ?, ?)',
      [title, category, caption, image_url, year]
    );
    res.status(201).json({ item: queryOne('SELECT * FROM gallery_items WHERE id = ?', [ins.lastInsertRowid]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/gallery/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    runQuery('DELETE FROM gallery_items WHERE id = ?', [Number(req.params.id)]);
    res.json({ message: 'Gallery item removed.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/upload', authenticate, requireRole('admin'), uploadImage.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded.' });
  }
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
});

module.exports = router;
