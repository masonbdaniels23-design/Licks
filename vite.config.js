import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // the game's runtime files (assets/house1/...) are served and shipped as they are, at the site's root
  publicDir: 'assets',
  optimizeDeps: { exclude: ['three'] },
  build: { target: 'es2022', chunkSizeWarningLimit: 1000 },
  server: { host: '127.0.0.1' },
});
