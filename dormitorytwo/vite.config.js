import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/backend': {
          target: 'http://localhost',
          changeOrigin: true,
          secure: false,
          // Remove rewrite entirely so /backend stays in the URL
        },
      },
    },
  };
});