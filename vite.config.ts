import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), {
    name: 'chapter-outline',
    enforce: 'pre',
    load(id) {
      const [file,query]=id.split('?');
      if (!file.endsWith('.md') || !file.includes('/content/kb/') || !new URLSearchParams(query).has('outline')) return;
      this.addWatchFile(file);
      const full=readFileSync(file, 'utf8').replace(/\r\n/g,'\n');
      const front=full.match(/^---\n[\s\S]*?\n---\n/);
      if (!front || !full.slice(front[0].length).trim()) this.error('Missing header or article body in '+file);
      return 'export default '+JSON.stringify(front[0]);
    },
  }],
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
          if (id.includes('/content/kb/')) {
            if (id.includes('outline')) return 'kb-outline';
            return id.includes('.en.md') ? 'kb-english' : 'kb-chinese';
          }
          if (id.includes('/src/data/caseStudies/')) return 'case-data';
          if (id.endsWith('/content/en-NZ.json')) return 'translations';
          if (id.includes('/content/questions/') || id.includes('/content/troubleshooting/')) {
            return 'kb-data';
          }
        },
      },
    },
  },
});
