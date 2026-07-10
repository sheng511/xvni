const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DB_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const DB_PATH = path.join(DB_DIR, 'dasheng.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ---------- Schema ----------
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  is_admin INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  nickname TEXT DEFAULT '',
  avatar TEXT DEFAULT '',
  system_prompt TEXT DEFAULT '',
  activated INTEGER DEFAULT 0,
  activation_code TEXT DEFAULT NULL,
  activated_at TEXT DEFAULT NULL,
  expires_at TEXT DEFAULT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS models (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  display_name TEXT NOT NULL,
  provider TEXT DEFAULT '',
  api_base TEXT NOT NULL,
  api_key TEXT NOT NULL,
  model_id TEXT NOT NULL,
  supports_vision INTEGER DEFAULT 0,
  max_tokens INTEGER DEFAULT 4096,
  temperature REAL DEFAULT 0.7,
  description TEXT DEFAULT '',
  is_active INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  title TEXT DEFAULT '新对话',
  model_id INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  attachments TEXT DEFAULT '[]',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS activation_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  duration_days INTEGER NOT NULL,
  status TEXT DEFAULT 'unused',
  created_at TEXT DEFAULT (datetime('now')),
  activated_at TEXT DEFAULT NULL,
  expires_at TEXT DEFAULT NULL,
  used_by_user_id INTEGER DEFAULT NULL,
  FOREIGN KEY (used_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);
`);

// ---------- Init admin ----------
const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get('dasheng');
if (!adminExists) {
  const hash = bcrypt.hashSync('511417', 10);
  db.prepare(`INSERT INTO users (username, password_hash, is_admin, is_active, activated, nickname)
              VALUES (?, ?, 1, 1, 1, '管理员')`).run('dasheng', hash);
  console.log('[DB] Admin account created: dasheng');
}

// ---------- Helpers ----------
function generateActivationCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function seg() {
    let s = '';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  return `DASHENG-${seg()}-${seg()}-${seg()}`;
}

function generateSessionId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

module.exports = { db, generateActivationCode, generateSessionId };
