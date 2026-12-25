import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative paths: the same build works on GitHub Pages (/cooh-game/) and on any other host.
  base: './',
  build: { target: 'es2022' },
  test: { include: ['tests/unit/**/*.test.ts'] },
})
