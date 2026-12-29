import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'integration',
  workers: 1,
  outputDir: 'api-test-results',
  use: { baseURL: 'http://127.0.0.1:4186', browserName: 'chromium' },
  webServer: {
    command: 'npm run dev:api -- --host 127.0.0.1 --port 4186 --strictPort',
    url: 'http://127.0.0.1:4186/api/health',
    timeout: 60000,
  },
})
