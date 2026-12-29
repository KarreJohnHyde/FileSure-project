import type { IncomingMessage, ServerResponse } from 'node:http'
import { directory, InvalidInput } from './directory.js'
import { readRegister, connect, type Database } from './database.js'

export function createHandler(getDatabase: () => Promise<Database>) {
  let cached: Promise<ReturnType<typeof directory>> | undefined
  let expires = 0
  async function load() {
    if (!cached || Date.now() >= expires) {
      expires = Date.now() + 60000
      cached = getDatabase()
        .then(readRegister)
        .then(directory)
        .catch((error) => {
          cached = undefined
          throw error
        })
    }
    return cached
  }

  return async (req: IncomingMessage, res: ServerResponse) => {
    function send(status: number, body: unknown) {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(body))
    }
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET')
      return send(405, { error: { code: 'method_not_allowed' } })
    }
    try {
      const { pathname, searchParams } = new URL(req.url ?? '/', 'http://localhost')
      const register = await load()
      if (pathname === '/api/companies/search') return send(200, register.search(searchParams))
      if (pathname === '/api/insights') return send(200, register.analyze(searchParams))
      // Vercel also forwards [cin] as a query field. Never let it override the URL path.
      const cin = searchParams.get('cin')
      if (cin && searchParams.size === 1 && pathname === '/api/companies/' + cin) {
        searchParams.delete('cin')
      }
      if (searchParams.size) throw new InvalidInput()
      if (pathname === '/api/health') return send(200, { ok: true })
      if (pathname === '/api/filters')
        return send(200, { states: register.states, statuses: register.statuses })
      if (pathname.startsWith('/api/companies/')) {
        const record = register.detail(pathname.slice('/api/companies/'.length))
        if (record) return send(200, record)
      }
      return send(404, { error: { code: 'not_found' } })
    } catch (error) {
      if (error instanceof InvalidInput) return send(400, { error: { code: 'invalid_request' } })
      return send(503, { error: { code: 'directory_unavailable' } })
    }
  }
}

let pool: ReturnType<typeof connect> | undefined

// The assessment is a fixed, read-only snapshot. Only opt into embedded PostgreSQL
// explicitly. A broken external connection must surface as an error.
let snapshot: Database | undefined
export default createHandler(async () => {
  if (process.env.DATABASE_URL) return (pool ??= connect(process.env.DATABASE_URL))
  if (process.env.FILESURE_EMBEDDED !== '1') throw new Error('Database unavailable')
  if (snapshot) return snapshot
  const { PGlite } = await import('@electric-sql/pglite')
  const { seed } = await import('../scripts/import.js')
  const db = new PGlite()
  try {
    await seed(db)
    snapshot = db
    return db
  } catch (error) {
    await db.close()
    throw error
  }
})
