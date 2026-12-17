import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/*
 * No proxy: the browser calls the API directly. In development that is
 * http://localhost:9000 (set VITE_API_URL to change it). See src/services/api/http.js.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 4444,
  },
  build: {
    outDir: 'dist',
  },
});
