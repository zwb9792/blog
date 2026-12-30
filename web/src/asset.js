/* 资源路径前缀：本地/Express 根路径部署时 BASE_URL='/'，GitHub Pages 项目站点为 '/blog/' */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function asset(path) {
  return base + path;
}
