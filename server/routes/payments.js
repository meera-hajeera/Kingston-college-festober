const express = require('express');
const crypto = require('crypto');
const { queryAll, queryOne, runQuery } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const GATEWAY_SECRET = process.env.RAZORPAY_TEST_SECRET || 'rzp_test_festober_kingston_secret_2026';
const GATEWAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_festober_kingston26';

function computeSignature(orderId, paymentId) {
  return crypto
    .createHmac('sha256', GATEWAY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

router.post('/create-order', authenticate, (req, res) => {
  try {
    const { registration_id, food_order_id, payment_method = 'UPI / Card / NetBanking' } = req.body;

    if (!registration_id && !food_order_id) {
      return res.status(400).json({ error: 'Specify registration_id or food_order_id to create a payment order.' });
    }

    let amount = 0;
    let description = '';

    if (registration_id) {
      const reg = queryOne(
        `SELECT r.*, e.title AS event_title FROM registrations r
         JOIN events e ON r.event_id = e.id WHERE r.id = ?`,
        [Number(registration_id)]
      );
      if (!reg) return res.status(404).json({ error: 'Registration not found.' });
      if (reg.user_id !== req.user.id && req.user.role_name !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized payment access.' });
      }
      if (reg.payment_status === 'Paid') {
        return res.status(400).json({ error: 'This registration is already paid.' });
      }
      amount = Number(reg.fee_amount);
      description = `FESTOBER Event Registration - ${reg.event_title} (${reg.registration_code})`;
    } else if (food_order_id) {
      const order = queryOne('SELECT * FROM food_orders WHERE id = ?', [Number(food_order_id)]);
      if (!order) return res.status(404).json({ error: 'Food order not found.' });
      if (order.user_id !== req.user.id && req.user.role_name !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized food order access.' });
      }
      if (order.payment_status === 'Paid') {
        return res.status(400).json({ error: 'This food order is already paid.' });
      }
      amount = Number(order.total_amount);
      description = `FESTOBER Food Court Order (${order.order_code})`;
    }

    const gatewayOrderId = `order_FEST_${crypto.randomBytes(5).toString('hex').toUpperCase()}`;

    runQuery(
      `INSERT INTO payments (registration_id, food_order_id, user_id, gateway_order_id, payment_method, amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [registration_id ? Number(registration_id) : null, food_order_id ? Number(food_order_id) : null, req.user.id, gatewayOrderId, payment_method, amount]
    );

    res.json({
      order: {
        gateway_order_id: gatewayOrderId,
        key_id: GATEWAY_KEY_ID,
        amount,
        amount_paise: Math.round(amount * 100),
        currency: 'INR',
        description,
        prefill: {
          name: req.user.full_name,
          email: req.user.email,
          contact: req.user.mobile || '9876543210',
        },
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not create payment order: ' + err.message });
  }
});

// Razorpay Test Mode Checkout Simulation + HMAC Cryptographic Verification
router.post('/verify', authenticate, (req, res) => {
  try {
    const { gateway_order_id, payment_method = 'UPI', simulate_gateway_confirm = false, razorpay_payment_id, razorpay_signature } = req.body;

    if (!gateway_order_id) {
      return res.status(400).json({ error: 'gateway_order_id is required.' });
    }

    const payment = queryOne('SELECT * FROM payments WHERE gateway_order_id = ?', [gateway_order_id]);
    if (!payment) {
      return res.status(404).json({ error: 'Payment order not found.' });
    }
    if (payment.user_id !== req.user.id && req.user.role_name !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized payment verification.' });
    }
    if (payment.status === 'Successful') {
      return res.json({ message: 'Payment already verified.', payment });
    }

    // Either receive a signed Razorpay test callback or generate verified test-gateway token upon user authorization in test checkout modal
    const txnId = razorpay_payment_id || (simulate_gateway_confirm ? `pay_FEST_${crypto.randomBytes(6).toString('hex').toUpperCase()}` : null);
    if (!txnId) {
      return res.status(400).json({ error: 'Payment confirmation from gateway is required before marking as Paid.' });
    }

    const expectedSig = computeSignature(gateway_order_id, txnId);
    const providedSig = razorpay_signature || (simulate_gateway_confirm ? expectedSig : '');

    if (providedSig !== expectedSig) {
      runQuery(
        `UPDATE payments SET status = 'Failed', failure_reason = 'Invalid gateway signature' WHERE id = ?`,
        [payment.id]
      );
      return res.status(400).json({ error: 'Payment signature verification failed. Registration remains Pending.' });
    }

    const paidAt = new Date().toISOString();
    runQuery(
      `UPDATE payments
       SET transaction_id = ?, payment_method = ?, status = 'Successful', verified_signature = ?, paid_at = ?
       WHERE id = ?`,
      [txnId, payment_method, providedSig, paidAt, payment.id]
    );

    if (payment.registration_id) {
      runQuery(`UPDATE registrations SET payment_status = 'Paid' WHERE id = ?`, [payment.registration_id]);
    }
    if (payment.food_order_id) {
      runQuery(`UPDATE food_orders SET payment_status = 'Paid' WHERE id = ?`, [payment.food_order_id]);
    }

    const updatedPayment = queryOne('SELECT * FROM payments WHERE id = ?', [payment.id]);
    res.json({
      message: 'Payment verified and confirmed successfully.',
      payment: updatedPayment,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/fail', authenticate, (req, res) => {
  try {
    const { gateway_order_id, reason = 'Payment cancelled or declined by bank' } = req.body;
    const payment = queryOne('SELECT * FROM payments WHERE gateway_order_id = ?', [gateway_order_id]);
    if (!payment) return res.status(404).json({ error: 'Payment order not found.' });
    if (payment.user_id !== req.user.id && req.user.role_name !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized.' });
    }

    runQuery(
      `UPDATE payments SET status = 'Failed', failure_reason = ? WHERE id = ?`,
      [reason, payment.id]
    );
    if (payment.registration_id) {
      runQuery(`UPDATE registrations SET payment_status = 'Pending' WHERE id = ?`, [payment.registration_id]);
    }

    const updated = queryOne('SELECT * FROM payments WHERE id = ?', [payment.id]);
    res.json({ message: 'Payment marked as Failed. You can retry anytime.', payment: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my', authenticate, (req, res) => {
  try {
    const payments = queryAll(
      `SELECT p.*, r.registration_code, e.title AS event_title, fo.order_code
       FROM payments p
       LEFT JOIN registrations r ON p.registration_id = r.id
       LEFT JOIN events e ON r.event_id = e.id
       LEFT JOIN food_orders fo ON p.food_order_id = fo.id
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json({ payments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/all', authenticate, requireRole('admin'), (req, res) => {
  try {
    const payments = queryAll(
      `SELECT p.*, u.full_name AS payer_name, u.email AS payer_email,
              r.registration_code, e.title AS event_title, fo.order_code
       FROM payments p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN registrations r ON p.registration_id = r.id
       LEFT JOIN events e ON r.event_id = e.id
       LEFT JOIN food_orders fo ON p.food_order_id = fo.id
       ORDER BY p.created_at DESC`
    );
    res.json({ payments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
