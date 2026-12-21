import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Config-time env is not populated from .env.local automatically, so load it
  // explicitly. Real process environment variables still take precedence.
  const env = loadEnv(mode, process.cwd(), '');
  const base = process.env.VITE_BASE || env.VITE_BASE || '/';

  return {
    base,
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: '127.0.0.1',
      port: 5173,
      watch: {
        // Some editors and agent tools stage files in temp directories inside
        // source folders. They can vanish mid-scan and crash chokidar on Windows.
        ignored: ['**/*.tmpdir/**', '**/*.tmp'],
      },
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
    },
    build: {
      target: 'es2022',
      sourcemap: false,
      chunkSizeWarningLimit: 1200,
    },
  };
});
