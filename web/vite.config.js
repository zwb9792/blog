import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  // VITE_BASE=/blog/ 时用于 GitHub Pages 项目站点（https://zwb9792.github.io/blog/）
  base: process.env.VITE_BASE || '/',
  plugins: [vue()],
  build: {
    outDir: process.env.VITE_OUT || 'dist'
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      '^/(css|js|images|img|fonts|font|muse|cattle|JD|mobile|music|myProject|resume|scroller|tuniu|game_plane|index)(/|$)':
        'http://localhost:3000'
    }
  }
});
