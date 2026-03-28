import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 3000,
    proxy: {
      '/v1': {
        target: 'http://localhost:8089/api',   // 👈 context path added
        changeOrigin: true,
        // no rewrite needed – target already includes /api
        // the proxy appends /v1/... → http://localhost:8089/api/v1/...
      },
    },
  },
});