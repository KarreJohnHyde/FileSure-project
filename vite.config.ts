import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative URLs, so the same build works on Vercel and under a GitHub Pages sub-path.
  base: './',
  plugins: [react()],
  test: { include: ['tests/**/*.test.ts'] },
})
