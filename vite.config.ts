import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'

export default defineConfig(({ mode }) => ({
  // Relative URLs, so the same build works on Vercel and under a GitHub Pages sub-path.
  base: './',
  plugins: [
    react(),
    {
      name: 'filesure-local-api',
      async configureServer(server) {
        if (mode !== 'api') return
        const { localHandler } = await import('./server/local.js')
        const handle = localHandler(loadEnv(mode, process.cwd(), 'DATABASE_URL').DATABASE_URL)
        server.middlewares.use((req, res, next) => {
          if (req.url?.startsWith('/api/')) return handle(req, res)
          next()
        })
      },
    },
  ],
  test: { include: ['tests/**/*.test.ts'] },
}))
