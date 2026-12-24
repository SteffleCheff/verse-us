import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 4000, assetsInlineLimit: 0 },
  test: { include: ['src/**/*.test.ts'] },
});
