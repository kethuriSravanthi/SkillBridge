import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5175,
    // Fail visibly instead of silently switching to another port if 5175 is taken.
    strictPort: true,
    // In development, any request starting with /api is forwarded to Express.
    // This is called a proxy and avoids browser CORS errors.
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
