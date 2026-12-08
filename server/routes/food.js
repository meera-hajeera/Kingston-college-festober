const express = require('express');
const crypto = require('crypto');
const { queryAll, queryOne, runQuery } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/stalls', (req, res) => {
  try {
    const stalls = queryAll('SELECT * FROM food_stalls ORDER BY id ASC');
    res.json({ stalls });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stalls', authenticate, requireRole('admin'), (req, res) => {
  try {
    const { name, category_focus, location_zone, timings, owner_name, contact_phone, description, image_url } = req.body;
    if (!name || !category_focus || !location_zone || !timings) {
      return res.status(400).json({ error: 'Stall name, focus, location zone, and timings are required.' });
    }
    const result = runQuery(
      `INSERT INTO food_stalls (name, category_focus, location_zone, timings, owner_name, contact_phone, description, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        category_focus,
        location_zone,
        timings,
        owner_name || 'Campus Catering',
        contact_phone || '9876500111',
        description || '',
        image_url || '/images/stalls/stall-south.jpg',
      ]
    );
    res.status(201).json({ stall: queryOne('SELECT * FROM food_stalls WHERE id = ?', [result.lastInsertRowid]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/items', (req, res) => {
  try {
    const { category, diet_type, stall_id } = req.query;
    let sql = `
      SELECT fi.*, fs.name AS stall_name, fs.location_zone AS stall_location, fs.timings AS stall_timings
      FROM food_items fi
      JOIN food_stalls fs ON fi.stall_id = fs.id
      WHERE 1=1
    `;
    const params = [];
    if (category && category !== 'All') {
      sql += ' AND fi.category = ?';
      params.push(category);
    }
    if (diet_type && diet_type !== 'All') {
      sql += ' AND fi.diet_type = ?';
      params.push(diet_type);
    }
    if (stall_id) {
      sql += ' AND fi.stall_id = ?';
      params.push(Number(stall_id));
    }
    sql += ' ORDER BY fi.is_todays_special DESC, fi.is_best_seller DESC, fi.id ASC';
    const items = queryAll(sql, params);
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/items', authenticate, requireRole('admin'), (req, res) => {
  try {
    const {
      stall_id,
      category,
      name,
      description,
      price,
      diet_type = 'Veg',
      image_url,
      availability_status = 'Available',
      is_todays_special = 0,
      is_best_seller = 0,
      is_combo = 0,
    } = req.body;
    if (!stall_id || !category || !name || price === undefined) {
      return res.status(400).json({ error: 'Stall, category, name, and price are required.' });
    }
    const result = runQuery(
      `INSERT INTO food_items (stall_id, category, name, description, price, diet_type, image_url, availability_status, is_todays_special, is_best_seller, is_combo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(stall_id),
        category,
        name,
        description || 'Freshly prepared at Kingston College FESTOBER Food Court.',
        Number(price),
        diet_type,
        image_url || '/images/food/dosa.jpg',
        availability_status,
        is_todays_special ? 1 : 0,
        is_best_seller ? 1 : 0,
        is_combo ? 1 : 0,
      ]
    );
    res.status(201).json({ item: queryOne('SELECT * FROM food_items WHERE id = ?', [result.lastInsertRowid]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/items/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM food_items WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ error: 'Food item not found.' });
    const next = { ...existing, ...req.body };
    runQuery(
      `UPDATE food_items SET stall_id=?, category=?, name=?, description=?, price=?, diet_type=?, availability_status=?, is_todays_special=?, is_best_seller=?, is_combo=? WHERE id=?`,
      [
        Number(next.stall_id),
        next.category,
        next.name,
        next.description,
        Number(next.price),
        next.diet_type,
        next.availability_status,
        next.is_todays_special ? 1 : 0,
        next.is_best_seller ? 1 : 0,
        next.is_combo ? 1 : 0,
        existing.id,
      ]
    );
    res.json({ item: queryOne('SELECT * FROM food_items WHERE id = ?', [existing.id]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/items/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    runQuery('DELETE FROM food_items WHERE id = ?', [Number(req.params.id)]);
    res.json({ message: 'Food item deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/arrangements', (req, res) => {
  try {
    const arrangements = queryAll('SELECT * FROM food_arrangements ORDER BY id ASC');
    res.json({ arrangements });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/arrangements/:id', authenticate, requireRole('admin'), (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM food_arrangements WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ error: 'Arrangement not found.' });
    const next = { ...existing, ...req.body };
    runQuery(
      `UPDATE food_arrangements SET meal_type=?, is_complimentary=?, pricing_note=?, serving_venue=?, timings=?, details=? WHERE id=?`,
      [
        next.meal_type,
        next.is_complimentary ? 1 : 0,
        next.pricing_note,
        next.serving_venue,
        next.timings,
        next.details,
        existing.id,
      ]
    );
    res.json({ arrangement: queryOne('SELECT * FROM food_arrangements WHERE id = ?', [existing.id]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/orders', authenticate, (req, res) => {
  try {
    const { items, pickup_time, customer_name, customer_phone } = req.body;
    if (!Array.isArray(items) || items.length === 0 || !pickup_time) {
      return res.status(400).json({ error: 'Please select food items and a pickup time.' });
    }

    let totalAmount = 0;
    const verifiedItems = [];

    for (const entry of items) {
      const dbItem = queryOne('SELECT * FROM food_items WHERE id = ?', [Number(entry.item_id)]);
      if (!dbItem) {
        return res.status(404).json({ error: `Food item #${entry.item_id} not found.` });
      }
      if (dbItem.availability_status === 'Sold Out') {
        return res.status(400).json({ error: `${dbItem.name} is currently Sold Out.` });
      }
      const qty = Math.max(1, Number(entry.quantity) || 1);
      totalAmount += dbItem.price * qty;
      verifiedItems.push({
        item_id: dbItem.id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: qty,
      });
    }

    const orderCode = `FOOD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const resOrder = runQuery(
      `INSERT INTO food_orders (order_code, user_id, customer_name, customer_phone, items_json, total_amount, pickup_time, payment_status, order_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', 'Awaiting Payment')`,
      [
        orderCode,
        req.user.id,
        customer_name || req.user.full_name,
        customer_phone || req.user.mobile || '9876543210',
        JSON.stringify(verifiedItems),
        totalAmount,
        pickup_time,
      ]
    );

    const created = queryOne('SELECT * FROM food_orders WHERE id = ?', [resOrder.lastInsertRowid]);
    res.status(201).json({ order: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/orders/my', authenticate, (req, res) => {
  try {
    const orders = queryAll('SELECT * FROM food_orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
