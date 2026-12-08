const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'festober.db');
const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      mobile TEXT,
      college_name TEXT DEFAULT 'Kingston College',
      department TEXT,
      year_of_study TEXT,
      role_name TEXT NOT NULL DEFAULT 'participant',
      avatar_url TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coordinators (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      designation TEXT DEFAULT 'Student Coordinator',
      department TEXT,
      contact_phone TEXT,
      bio TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      rules TEXT NOT NULL,
      participation_type TEXT NOT NULL DEFAULT 'Individual',
      max_team_members INTEGER NOT NULL DEFAULT 1,
      registration_fee REAL NOT NULL DEFAULT 0,
      prize_first TEXT NOT NULL,
      prize_second TEXT NOT NULL,
      prize_third TEXT NOT NULL,
      event_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      venue TEXT NOT NULL,
      coordinator_id INTEGER,
      total_slots INTEGER NOT NULL DEFAULT 60,
      image_url TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Upcoming',
      is_featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (coordinator_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_name TEXT NOT NULL,
      event_id INTEGER NOT NULL,
      leader_user_id INTEGER NOT NULL,
      members_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (leader_user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registration_code TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      team_id INTEGER,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile TEXT NOT NULL,
      college_name TEXT NOT NULL,
      department TEXT NOT NULL,
      year_of_study TEXT NOT NULL,
      participant_type TEXT NOT NULL,
      participation_mode TEXT NOT NULL,
      team_name TEXT,
      team_members_json TEXT DEFAULT '[]',
      fee_amount REAL NOT NULL DEFAULT 0,
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      check_in_status TEXT NOT NULL DEFAULT 'Not Checked In',
      checked_in_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registration_id INTEGER,
      food_order_id INTEGER,
      user_id INTEGER NOT NULL,
      gateway_order_id TEXT NOT NULL UNIQUE,
      transaction_id TEXT,
      gateway_name TEXT NOT NULL DEFAULT 'Razorpay Test Gateway',
      payment_method TEXT DEFAULT 'UPI / Card / NetBanking',
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'Pending',
      failure_reason TEXT,
      verified_signature TEXT,
      paid_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_label TEXT NOT NULL,
      event_date TEXT NOT NULL,
      session_slot TEXT NOT NULL,
      title TEXT NOT NULL,
      event_id INTEGER,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      duration_label TEXT NOT NULL,
      venue TEXT NOT NULL,
      coordinator_name TEXT,
      session_type TEXT NOT NULL DEFAULT 'Competition',
      status TEXT NOT NULL DEFAULT 'Upcoming',
      allow_overlap INTEGER NOT NULL DEFAULT 0,
      description TEXT,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS food_stalls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category_focus TEXT NOT NULL,
      location_zone TEXT NOT NULL,
      timings TEXT NOT NULL,
      owner_name TEXT,
      contact_phone TEXT,
      description TEXT,
      image_url TEXT NOT NULL,
      is_open INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS food_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stall_id INTEGER NOT NULL,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      diet_type TEXT NOT NULL DEFAULT 'Veg',
      image_url TEXT NOT NULL,
      availability_status TEXT NOT NULL DEFAULT 'Available',
      is_todays_special INTEGER NOT NULL DEFAULT 0,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_combo INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (stall_id) REFERENCES food_stalls(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS food_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      items_json TEXT NOT NULL,
      total_amount REAL NOT NULL,
      pickup_time TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      order_status TEXT NOT NULL DEFAULT 'Confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS food_arrangements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role_group TEXT NOT NULL UNIQUE,
      meal_type TEXT NOT NULL,
      is_complimentary INTEGER NOT NULL DEFAULT 0,
      pricing_note TEXT NOT NULL,
      serving_venue TEXT NOT NULL,
      timings TEXT NOT NULL,
      details TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      priority TEXT NOT NULL DEFAULT 'Normal',
      event_id INTEGER,
      created_by INTEGER,
      is_ticker INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL,
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL UNIQUE,
      first_prize_winner TEXT NOT NULL,
      first_team_name TEXT,
      first_college TEXT NOT NULL,
      second_prize_winner TEXT NOT NULL,
      second_team_name TEXT,
      second_college TEXT NOT NULL,
      third_prize_winner TEXT NOT NULL,
      third_team_name TEXT,
      third_college TEXT NOT NULL,
      submitted_by INTEGER,
      is_published INTEGER NOT NULL DEFAULT 0,
      published_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      certificate_code TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      registration_id INTEGER,
      recipient_name TEXT NOT NULL,
      achievement TEXT NOT NULL DEFAULT 'Participation',
      file_url TEXT,
      issued_by INTEGER,
      issued_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE SET NULL,
      FOREIGN KEY (issued_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS sponsors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      tier TEXT NOT NULL,
      tagline TEXT,
      logo_url TEXT NOT NULL,
      website_url TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      caption TEXT,
      image_url TEXT NOT NULL,
      year TEXT DEFAULT 'FESTOBER',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      reminder_enabled INTEGER NOT NULL DEFAULT 1,
      reminder_minutes INTEGER NOT NULL DEFAULT 30,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, event_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function queryAll(sql, params = []) {
  return db.prepare(sql).all(...params);
}

function queryOne(sql, params = []) {
  return db.prepare(sql).get(...params);
}

function runQuery(sql, params = []) {
  return db.prepare(sql).run(...params);
}

module.exports = {
  db,
  initDatabase,
  queryAll,
  queryOne,
  runQuery,
  uploadsDir
};
