import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/backend': {
          // እዚህ ጋር /backend የሚለውን አጥፋው፣ target ዋናው አድራሻ ብቻ ይሁን
          target: 'http://localhost', 
          changeOrigin: true,
          secure: false,
          // ይህ መስመር /backend/login.php የሚለውን በትክክል htdocs/backend ውስጥ እንዲፈልግ ያደርጋል
          rewrite: (path) => path.replace(/^\/backend/, '/backend'),
        },
      },
    },
  };
});