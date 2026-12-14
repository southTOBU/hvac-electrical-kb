import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5188,
    fs: {
      allow: ['..'],
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 5188,
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'assembly';
          if (id.includes('node_modules')) return 'vendor';
          if (id.includes('/content/kb/')) return 'kb-articles';
          if (id.includes('/content/questions/') || id.includes('/content/troubleshooting/')) {
            return 'kb-data';
          }
        },
      },
    },
  },
});
