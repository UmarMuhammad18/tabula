/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves the site from /tabula/; set VITE_BASE=/ for other hosts.
  base: process.env.VITE_BASE ?? (process.env.GITHUB_ACTIONS ? '/tabula/' : '/'),
  plugins: [react()],
  test: { environment: 'jsdom' },
});
