import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { requireAuth, signToken } from '../auth.js';

const router = Router();

function publicUser(row) {
  return {
    id: row.id,
    username: row.username,
    nickname: row.nickname,
    role: row.role,
    created_at: row.created_at
  };
}

// 注册
router.post('/register', (req, res) => {
  const { username, password, nickname } = req.body || {};
  if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]{3,20}$/.test(username || '')) {
    return res.status(400).json({ message: '用户名需为 3-20 位字母、数字、下划线或中文' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ message: '密码至少 6 位' });
  }
  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exists) {
    return res.status(409).json({ message: '用户名已被注册' });
  }
  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO users (username, nickname, password_hash) VALUES (?, ?, ?)')
    .run(username, (nickname || '').trim() || username, hash);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

// 登录
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username || '');
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ message: '用户名或密码错误' });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

// 当前登录用户
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(401).json({ message: '用户不存在' });
  }
  res.json({ user: publicUser(user) });
});

export default router;
