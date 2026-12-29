import { strict as assert } from 'node:assert'
import { chromium } from '@playwright/test'
import { rows } from '../tests/register'

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4186')
const api = !process.argv.includes('--static')
async function request(path: string) {
  const start = performance.now()
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(35000) })
  assert.equal(response.status, 200, path + ' failed with ' + response.status)
  assert.match(response.headers.get('content-type') ?? '', /application\/json/)
  const data = await response.json()
  return { data, time: performance.now() - start }
}

const first = rows[0]!
const previous = rows.find((row) => row.old_name)!
if (api) {
  const initial = await request('/api/companies/search')
  assert.equal(initial.data.total, 600)
  console.log('First HTTP search ms', initial.time.toFixed(2))
  const seen = new Set<string>()
  const times: number[] = []
  for (let page = 1; page <= 24; page++) {
    const { data, time } = await request('/api/companies/search?page=' + page)
    times.push(time)
    for (const hit of data.hits) seen.add(hit.company.companyNumber)
  }
  assert.deepEqual(seen, new Set(rows.map((r) => r.company_number)))
  console.log('24 page HTTP p95 ms', times.sort((a, b) => a - b)[22]!.toFixed(2))
  assert.equal((await request('/api/health')).data.ok, true)
  assert.equal((await request('/api/filters')).data.states.length, 10)
  assert.equal((await request('/api/companies/' + first.company_number)).data.company.name, first.name)
}

const browser = await chromium.launch()
try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } })
    const problems: string[] = []
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') problems.push(m.text())
    })
    const requests = new Set<string>()
    page.on('request', (req) => requests.add(new URL(req.url()).pathname))
    await page.goto(base.href)
    await page.locator('.company').first().waitFor({ timeout: 35000 })
    assert.equal(await page.locator('.summary').innerText(), 'All 600 companies')
    assert.equal(requests.has('/api/companies/search'), api)
    const query = page.locator('#search')
    for (const [q, name] of [
      [first.name, first.name],
      [previous.old_name, previous.name],
      ['Manthn Logstics', 'Manthan Logistics'],
      [first.company_number, first.name],
    ] as const) {
      await query.fill(q)
      await page.locator('.company').filter({ hasText: name }).first().waitFor()
    }
    await page.locator('[data-row]').first().click()
    await page.locator('.anatomy').waitFor()
    // On a phone the filters are in a drawer and take effect on Apply.
    const drawer = page.getByRole('button', { name: /^Filters/ })
    const phone = await drawer.isVisible()
    if (phone) await drawer.click()
    await page.locator('#state').selectOption(first.state)
    await page.locator('#status').selectOption(first.status)
    if (phone) await page.getByRole('button', { name: 'Apply filters' }).click()
    await page.reload()
    await page.locator('.company').filter({ hasText: first.name }).first().waitFor()
    assert.equal(await page.locator('#state').inputValue(), first.state)
    assert.equal(await page.locator('#status').inputValue(), first.status)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(problems, [])
    console.log('Public-style browser check passed', width, api ? 'api' : 'static')
  }
} finally {
  await browser.close()
}
