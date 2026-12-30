import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  base: '/',
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      '^/(css|js|images|img|fonts|font|muse|cattle|JD|mobile|music|myProject|resume|scroller|tuniu|game_plane|index)(/|$)':
        'http://localhost:3000'
    }
  }
});
