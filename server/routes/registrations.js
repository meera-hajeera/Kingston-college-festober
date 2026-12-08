const express = require('express');
const crypto = require('crypto');
const { queryAll, queryOne, runQuery } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

function generateRegistrationCode() {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FEST26-${rand}`;
}

router.post('/', authenticate, (req, res) => {
  try {
    const {
      event_id,
      full_name,
      email,
      mobile,
      college_name,
      department,
      year_of_study,
      participant_type,
      participation_mode,
      team_name,
      team_members = [],
    } = req.body;

    if (!event_id || !full_name || !email || !mobile || !college_name || !department || !year_of_study) {
      return res.status(400).json({ error: 'All participant registration fields are required.' });
    }

    const event = queryOne('SELECT * FROM events WHERE id = ?', [Number(event_id)]);
    if (!event) {
      return res.status(404).json({ error: 'Selected event does not exist.' });
    }

    const regCountRow = queryOne(
      "SELECT COUNT(*) AS cnt FROM registrations WHERE event_id = ? AND payment_status != 'Failed'",
      [event.id]
    );
    if ((regCountRow?.cnt || 0) >= event.total_slots) {
      return res.status(400).json({ error: 'Sorry, all registration slots for this event are full.' });
    }

    const existingReg = queryOne(
      "SELECT id, registration_code, payment_status FROM registrations WHERE user_id = ? AND event_id = ? AND payment_status != 'Failed'",
      [req.user.id, event.id]
    );
    if (existingReg) {
      return res.status(409).json({
        error: `You already have a registration (${existingReg.registration_code}, status: ${existingReg.payment_status}) for this event.`,
      });
    }

    const mode = participation_mode || (event.max_team_members > 1 ? 'Group' : 'Individual');
    const cleanMembers = Array.isArray(team_members)
      ? team_members.map((m) => String(m).trim()).filter(Boolean)
      : [];

    if (mode === 'Group') {
      if (!team_name || !String(team_name).trim()) {
        return res.status(400).json({ error: 'Team Name is required for group events.' });
      }
      if (cleanMembers.length + 1 > event.max_team_members) {
        return res.status(400).json({
          error: `Maximum team size for ${event.title} is ${event.max_team_members} members (including team leader).`,
        });
      }
    }

    let teamId = null;
    if (mode === 'Group') {
      const teamRes = runQuery(
        'INSERT INTO teams (team_name, event_id, leader_user_id, members_json) VALUES (?, ?, ?, ?)',
        [String(team_name).trim(), event.id, req.user.id, JSON.stringify(cleanMembers)]
      );
      teamId = teamRes.lastInsertRowid;
    }

    const regCode = generateRegistrationCode();
    // Strictly keep payment_status as 'Pending' for paid events until gateway confirms!
    // If registration_fee is 0 (free event), mark as 'Paid' immediately.
    const initialPaymentStatus = Number(event.registration_fee) === 0 ? 'Paid' : 'Pending';

    const regResult = runQuery(
      `INSERT INTO registrations (
        registration_code, user_id, event_id, team_id, full_name, email, mobile,
        college_name, department, year_of_study, participant_type, participation_mode,
        team_name, team_members_json, fee_amount, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        regCode,
        req.user.id,
        event.id,
        teamId,
        String(full_name).trim(),
        String(email).trim(),
        String(mobile).trim(),
        String(college_name).trim(),
        String(department).trim(),
        String(year_of_study).trim(),
        participant_type || 'College Student',
        mode,
        mode === 'Group' ? String(team_name).trim() : null,
        JSON.stringify(cleanMembers),
        Number(event.registration_fee),
        initialPaymentStatus,
      ]
    );

    const created = queryOne(
      `SELECT r.*, e.title AS event_title, e.category AS event_category, e.event_date, e.start_time, e.end_time, e.venue
       FROM registrations r JOIN events e ON r.event_id = e.id WHERE r.id = ?`,
      [regResult.lastInsertRowid]
    );

    res.status(201).json({ registration: created });
  } catch (err) {
    res.status(500).json({ error: 'Could not complete registration: ' + err.message });
  }
});

router.get('/my', authenticate, (req, res) => {
  try {
    const registrations = queryAll(
      `SELECT r.*, e.title AS event_title, e.category AS event_category, e.event_date,
              e.start_time, e.end_time, e.venue, e.image_url, e.status AS event_status,
              u.full_name AS coordinator_name, u.mobile AS coordinator_phone,
              p.transaction_id, p.gateway_order_id, p.paid_at
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       LEFT JOIN users u ON e.coordinator_id = u.id
       LEFT JOIN payments p ON p.registration_id = r.id AND p.status = 'Successful'
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    res.json({ registrations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/event/:eventId', authenticate, requireRole('coordinator', 'admin'), (req, res) => {
  try {
    const event = queryOne('SELECT * FROM events WHERE id = ?', [Number(req.params.eventId)]);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    if (req.user.role_name === 'coordinator' && event.coordinator_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only view participants for events assigned to you.' });
    }
    const registrations = queryAll(
      `SELECT r.*, p.transaction_id, p.gateway_order_id, p.paid_at
       FROM registrations r
       LEFT JOIN payments p ON p.registration_id = r.id AND p.id = (
         SELECT MAX(p2.id) FROM payments p2 WHERE p2.registration_id = r.id
       )
       WHERE r.event_id = ?
       ORDER BY r.created_at DESC`,
      [event.id]
    );
    res.json({ event, registrations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/checkin', authenticate, requireRole('coordinator', 'admin'), (req, res) => {
  try {
    const reg = queryOne(
      'SELECT r.*, e.coordinator_id FROM registrations r JOIN events e ON r.event_id = e.id WHERE r.id = ?',
      [Number(req.params.id)]
    );
    if (!reg) {
      return res.status(404).json({ error: 'Registration not found.' });
    }
    if (req.user.role_name === 'coordinator' && reg.coordinator_id !== req.user.id) {
      return res.status(403).json({ error: 'Coordinators can only check in participants for their assigned events.' });
    }
    const nextStatus = req.body.check_in_status === 'Checked In' ? 'Checked In' : 'Not Checked In';
    const checkedInAt = nextStatus === 'Checked In' ? new Date().toISOString() : null;

    runQuery('UPDATE registrations SET check_in_status = ?, checked_in_at = ? WHERE id = ?', [
      nextStatus,
      checkedInAt,
      reg.id,
    ]);
    const updated = queryOne('SELECT * FROM registrations WHERE id = ?', [reg.id]);
    res.json({ registration: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/export/csv', authenticate, requireRole('admin'), (req, res) => {
  try {
    const rows = queryAll(
      `SELECT r.registration_code, r.full_name, r.email, r.mobile, r.college_name, r.department,
              r.year_of_study, r.participant_type, e.title AS event_title, e.category AS event_category,
              r.participation_mode, r.team_name, r.fee_amount, r.payment_status, r.check_in_status,
              p.transaction_id, r.created_at
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       LEFT JOIN payments p ON p.registration_id = r.id AND p.status = 'Successful'
       ORDER BY e.title, r.created_at DESC`
    );

    const headers = [
      'Registration ID',
      'Full Name',
      'Email',
      'Mobile',
      'College',
      'Department',
      'Year',
      'Participant Type',
      'Event',
      'Category',
      'Mode',
      'Team Name',
      'Fee (INR)',
      'Payment Status',
      'Check-In Status',
      'Transaction ID',
      'Registered At',
    ];

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvLines = [
      headers.map(escapeCsv).join(','),
      ...rows.map((r) =>
        [
          r.registration_code,
          r.full_name,
          r.email,
          r.mobile,
          r.college_name,
          r.department,
          r.year_of_study,
          r.participant_type,
          r.event_title,
          r.event_category,
          r.participation_mode,
          r.team_name || '-',
          r.fee_amount,
          r.payment_status,
          r.check_in_status,
          r.transaction_id || '-',
          r.created_at,
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="festober-participants-report.csv"');
    res.send('\uFEFF' + csvLines.join('\r\n'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
