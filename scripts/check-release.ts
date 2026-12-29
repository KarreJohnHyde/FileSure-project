import { createServer } from 'node:http'
import handler from '../server/http'
import { spawn } from 'node:child_process'
import { preview } from 'vite'

delete process.env.DATABASE_URL
process.env.FILESURE_EMBEDDED = '1'
const server = createServer(handler)
await new Promise<void>((resolve, reject) => {
  server.on('error', reject)
  server.listen(4188, '127.0.0.1', resolve)
})
try {
  const site = await preview({
    preview: {
      port: 4187,
      strictPort: true,
      host: '127.0.0.1',
      proxy: { '/api': 'http://127.0.0.1:4188' },
    },
  })
  try {
    const run = spawn(process.execPath, ['--import', 'tsx', 'scripts/smoke.ts', 'http://127.0.0.1:4187'], {
      stdio: 'inherit',
    })
    process.exitCode = await new Promise<number>((resolve, reject) => {
      run.on('error', reject)
      run.on('exit', (code) => resolve(code ?? 1))
    })
  } finally {
    await site.close()
  }
} finally {
  server.close()
}
