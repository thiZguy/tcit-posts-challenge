import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // El navegador ve un solo origen, así que la API no necesita CORS.
    proxy: { '/api': 'http://localhost:3001' },
  },
});
