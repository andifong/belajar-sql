import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { pwa } from './pwa/plugin';

export default defineConfig({
  // Path relatif supaya hasil build bisa diunggah ke hosting statis mana saja.
  base: './',
  plugins: [react(), pwa()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
});
