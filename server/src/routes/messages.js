import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

// 留言列表（分页，公开可读）
router.get('/', (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize, 10) || 10));
  const { c: total } = db.prepare('SELECT COUNT(*) AS c FROM messages').get();
  const items = db
    .prepare(
      `SELECT m.id, m.content, m.created_at, m.user_id,
              u.username, u.nickname
       FROM messages m
       JOIN users u ON u.id = m.user_id
       ORDER BY m.id DESC
       LIMIT ? OFFSET ?`
    )
    .all(pageSize, (page - 1) * pageSize);
  res.json({ total, page, pageSize, items });
});

// 发表留言（需登录）
router.post('/', requireAuth, (req, res) => {
  const content = (req.body?.content || '').trim();
  if (!content) {
    return res.status(400).json({ message: '留言内容不能为空' });
  }
  if (content.length > 500) {
    return res.status(400).json({ message: '留言最多 500 字' });
  }
  const info = db
    .prepare('INSERT INTO messages (user_id, content) VALUES (?, ?)')
    .run(req.user.id, content);
  const item = db
    .prepare(
      `SELECT m.id, m.content, m.created_at, m.user_id,
              u.username, u.nickname
       FROM messages m JOIN users u ON u.id = m.user_id
       WHERE m.id = ?`
    )
    .get(info.lastInsertRowid);
  res.status(201).json({ item });
});

// 删除留言（本人或管理员）
router.delete('/:id', requireAuth, (req, res) => {
  const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(req.params.id);
  if (!msg) {
    return res.status(404).json({ message: '留言不存在' });
  }
  if (msg.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: '只能删除自己的留言' });
  }
  db.prepare('DELETE FROM messages WHERE id = ?').run(msg.id);
  res.json({ ok: true });
});

export default router;
