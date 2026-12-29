import { afterAll, beforeAll, expect, it } from 'vitest'
import { createServer } from 'node:http'
import { PGlite } from '@electric-sql/pglite'
import { seed, source } from '../scripts/import'
import { readRegister } from '../server/database'
import { createHandler } from '../server/http'
import { directory } from '../server/directory'
import { rows } from './register'

const db = new PGlite()
const server = createServer(createHandler(async () => db))
let base: string
beforeAll(async () => {
  await seed(db)
  await seed(db)
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing port')
  base = 'http://127.0.0.1:' + address.port + '/api/'
}, 30000)

afterAll(async () => {
  server.close()
  await db.close()
})

it('keeps every company and rejects incomplete or invalid imports', async () => {
  await expect(seed(db, source.replace(rows[0]!.company_number, 'broken'))).rejects.toThrow()
  const companies = await readRegister(db)
  const counts = new Map<string, number>()
  for (const c of companies) counts.set(c.name, (counts.get(c.name) ?? 0) + 1)
  const shared = [...counts.values()].filter((n) => n > 1)
  expect([
    companies.length,
    new Set(companies.map((c) => c.companyNumber)).size,
    counts.size,
    companies.filter((c) => c.formerName).length,
    shared.length,
    shared.reduce((a, b) => a + b, 0),
    new Set(companies.map((c) => c.state)).size,
    new Set(companies.map((c) => c.status)).size,
  ]).toEqual([600, 600, 424, 90, 132, 308, 10, 4])
  await expect(db.query('UPDATE filesure_companies SET paid_up_capital_inr=-1')).rejects.toThrow()
})

it('checks all identities and name groups against the independent register', async () => {
  const service = directory(await readRegister(db))
  for (const r of rows) {
    expect(service.detail(r.company_number)?.company.name).toBe(r.name)
    for (const q of [r.company_number, r.name, r.old_name].filter(Boolean)) {
      const response = service.search(new URLSearchParams({ q, pageSize: '100' }))
      expect(response.hits.some((h) => h.company.companyNumber === r.company_number)).toBe(true)
    }
  }
}, 30000)

it('paginates after combining every state and status', async () => {
  const service = directory(await readRegister(db))
  for (const state of new Set(rows.map((r) => r.state))) {
    for (const status of new Set(rows.map((r) => r.status))) {
      const expected = rows
        .filter((r) => r.state === state && r.status === status)
        .map((r) => r.company_number)
      const params = new URLSearchParams({ state, status, pageSize: '7' })
      const found: string[] = []
      for (let i = 1; i <= Math.max(1, Math.ceil(expected.length / 7)); i++) {
        params.set('page', String(i))
        const result = service.search(params)
        expect(result.total).toBe(expected.length)
        found.push(...result.hits.map((h) => h.company.companyNumber))
      }
      expect(found.sort()).toEqual(expected.sort())
    }
  }
})

it('serves health, filters, search and exact details over HTTP', async () => {
  expect(await (await fetch(base + 'health')).json()).toEqual({ ok: true })
  const filters = await (await fetch(base + 'filters')).json()
  expect(filters.states).toHaveLength(10)
  expect(filters.statuses).toHaveLength(4)
  const first = rows[0]!
  const record = await (await fetch(base + 'companies/' + first.company_number)).json()
  expect(record.company.name).toBe(first.name)
  const result = await (await fetch(base + 'companies/search?q=' + first.company_number)).json()
  expect(result.total).toBe(1)
  expect(result.hits[0].group).toBe('number')
  expect((await fetch(base + 'companies/U00000UP2000PTC999999')).status).toBe(404)
  expect((await fetch(base + 'health', { method: 'POST' })).status).toBe(405)
})

it('rejects invalid parameters without exposing internals', async () => {
  for (const query of [
    'page=0',
    'pageSize=101',
    'q=a&q=b',
    'q=' + 'z'.repeat(201),
    'state=Invalid',
    'status=unknown',
    'sort=date',
    'x=1',
    'page=1.5',
  ]) {
    const result = await fetch(base + 'companies/search?' + query)
    expect(result.status).toBe(400)
    expect(await result.json()).toEqual({ error: { code: 'invalid_request' } })
  }
  expect((await fetch(base + 'companies/invalid')).status).toBe(400)
})

it('redacts failed connections and retries the next request', async () => {
  let attempts = 0
  const unavailable = createServer(
    createHandler(async () => {
      if (++attempts === 1) throw new Error('private connection details')
      return db
    }),
  )
  await new Promise<void>((resolve) => unavailable.listen(0, '127.0.0.1', resolve))
  try {
    const address = unavailable.address()
    if (!address || typeof address === 'string') throw new Error('Missing port')
    const url = 'http://127.0.0.1:' + address.port + '/api/health'
    const failed = await fetch(url)
    expect(failed.status).toBe(503)
    expect(await failed.json()).toEqual({ error: { code: 'directory_unavailable' } })
    expect((await fetch(url)).status).toBe(200)
  } finally {
    unavailable.close()
  }
})

it('accepts only the matching dynamic path parameter added by the hosting router', async () => {
  const cin = rows[0]!.company_number
  const path = base + 'companies/' + cin
  const response = await fetch(path + '?cin=' + cin)
  expect(response.status).toBe(200)
  expect((await response.json()).company.companyNumber).toBe(cin)
  expect((await fetch(path + '?cin=' + rows[1]!.company_number)).status).toBe(400)
  expect((await fetch(path + '?cin=' + cin + '&cin=' + cin)).status).toBe(400)
})
