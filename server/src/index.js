import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './db.js';
import authRoutes from './routes/auth.js';
import messageRoutes from './routes/messages.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
const webDist = path.resolve(__dirname, '../../web/dist');
const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());

// API
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api', (req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

// Vue 3 单页应用（门户首页 + 会员中心）
const spa = (req, res) => {
  const index = path.join(webDist, 'index.html');
  if (fs.existsSync(index)) {
    return res.sendFile(index);
  }
  res
    .status(503)
    .send('前端尚未构建：请进入 web/ 目录执行 npm install && npm run build');
};
app.use(express.static(webDist));

// 不暴露后端与前端源码目录
app.use((req, res, next) => {
  if (/^\/(server|web)(\/|$)/.test(req.path)) {
    return res.status(404).end();
  }
  next();
});

// 子项目与门户静态资源（css / js / images 等）
app.use(express.static(root));

// SPA 兜底：所有未命中静态文件的 GET 路由交给 Vue Router
app.get('*', spa);

// 统一错误处理
app.use((err, req, res, next) => {
  const status = err.statusCode || err.status || 500;
  if (status >= 500) {
    console.error(err);
  }
  res
    .status(status)
    .json({ message: status >= 500 ? '服务器内部错误' : err.message || '请求失败' });
});

app.listen(PORT, () => {
  console.log(`Blog server: http://localhost:${PORT}   （Vue 3 门户）`);
  console.log(`会员中心:     http://localhost:${PORT}/member`);
});
