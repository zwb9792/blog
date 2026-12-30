import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'blog.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  nickname TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
`);

// 初始化管理员账号：密码优先取环境变量 ADMIN_PASSWORD，否则随机生成并只打印一次
const admin = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
if (!admin) {
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
  db.prepare(
    'INSERT INTO users (username, nickname, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run('admin', '管理员', bcrypt.hashSync(password, 10), 'admin');
  console.log(`已创建管理员账号 admin，初始密码：${password}`);
  console.log('（可通过环境变量 ADMIN_PASSWORD 指定初始密码）');
}

// 初始化一条欢迎留言
const msgCount = db.prepare('SELECT COUNT(*) AS c FROM messages').get().c;
if (msgCount === 0) {
  const adminId = db.prepare('SELECT id FROM users WHERE username = ?').get('admin').id;
  db.prepare('INSERT INTO messages (user_id, content) VALUES (?, ?)').run(
    adminId,
    '欢迎来到会员留言中心，登录后即可发表留言。'
  );
}

export default db;
