import { defineConfig } from 'vitest/config'
import { offline } from './scripts/offline.mjs'

export default defineConfig({
  // Relative paths: the same build works on GitHub Pages (/cooh-game/) and on any other host.
  base: './',
  plugins: [offline()],
  build: { target: 'es2022' },
  test: { include: ['tests/unit/**/*.test.ts'] },
})
