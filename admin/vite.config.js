/* global process */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/*
 * The admin panel is its own app. In development it runs on port 5174 and
 * is served under /admin/. The website (port 5173) forwards /admin to here,
 * so people open http://localhost:5173/admin. The admin talks to the API
 * (port 9000) through the same proxy idea as the website.
 */
const API_TARGET = process.env.API_URL || 'http://localhost:9000';

export default defineConfig({
  base: '',
  plugins: [react()],
  server: {
    port: 5555,
    proxy: {
      '/api': API_TARGET,
      '/uploads': API_TARGET,
    },
  },
  build: {
    outDir: 'dist',
  },
});
