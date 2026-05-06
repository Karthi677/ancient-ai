import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 5173,       // fixed port — avoids conflict with ancient-ai on 3000/3001
        strictPort: false,
        host: true,       // expose on network for phone testing
      },
      preview: {
        host: true,
        port: 4173,
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              vendor:  ['react', 'react-dom'],
              framer:  ['framer-motion'],
            },
          },
        },
        chunkSizeWarningLimit: 1000,
      },
    };
});
