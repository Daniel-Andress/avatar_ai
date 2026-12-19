import { defineConfig } from 'vitest/config'

export default defineConfig({
  define: { __DOWNLOADS__: 'true' },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    environment: 'node',
    // Style sheets are skipped in tests, except the raw text the character download packs.
    css: { include: [/\.css\?raw$/] }
  }
})
