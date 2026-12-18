import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  // GitHub Pages sirve esta carpeta (Settings → Pages → Deploy from a branch → /docs).
  build: { outDir: 'docs', emptyOutDir: true },
});
