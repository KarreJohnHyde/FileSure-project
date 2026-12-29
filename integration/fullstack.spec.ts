import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { rows } from '../tests/register'

test('browses through the API, loads details and filters after search', async ({ page }) => {
  const calls: string[] = []
  const errors: string[] = []
  page.on('request', (req) => calls.push(new URL(req.url()).pathname))
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  await expect(page.locator('.summary')).toHaveText('All 600 companies')
  await page.getByRole('button', { name: 'Show 25 more' }).click()
  await expect(page.locator('.company')).toHaveCount(50)
  await expect(page.locator('[data-row]').nth(25)).toBeFocused()
  const row = rows[0]!
  await page.locator('#search').fill(row.company_number)
  await expect(page.locator('.company')).toHaveCount(1)
  await page.locator('[data-row]').first().click()
  await expect(page.locator('.anatomy')).toBeVisible()
  expect(calls).toContain('/api/companies/' + row.company_number)
  expect(calls).not.toContain('/data/companies.csv')
  await page.locator('#search').fill('')
  await page.locator('#state').selectOption(row.state)
  await page.locator('#status').selectOption(row.status)
  await page.locator('#sort').selectOption('oldest')
  const expected = rows.filter((r) => r.state === row.state && r.status === row.status)
  await expect(page.locator('.company')).toHaveCount(Math.min(25, expected.length))
  await expect(page.locator('.company').first()).toContainText(
    expected.sort((a, b) => a.incorporated.localeCompare(b.incorporated))[0]!.name,
  )
  await page.reload()
  await expect(page.locator('#state')).toHaveValue(row.state)
  expect(errors).toEqual([])
})

test('recovers after a failed search and ignores stale requests', async ({ page }) => {
  let fail = true
  await page.route('**/api/companies/search**', async (route) => {
    if (fail) return route.fulfill({ status: 503, json: { error: { code: 'directory_unavailable' } } })
    if (route.request().url().includes('q=Manthan')) await new Promise((resolve) => setTimeout(resolve, 550))
    await route.continue()
  })
  await page.goto('/')
  await expect(page.getByText('The company list did not load')).toBeVisible()
  fail = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('.company')).toHaveCount(25)
  const started = page.waitForRequest(/search\?q=Manthan/)
  await page.locator('#search').fill('Manthan')
  await started
  await page.locator('#search').fill(rows[0]!.company_number)
  await expect(page.locator('.company')).toHaveCount(1)
  await page.waitForTimeout(600)
  await expect(page.locator('.company')).toHaveText(new RegExp(rows[0]!.name))
})

test('former names, fuzzy spelling, near CIN and length guidance', async ({ page }) => {
  const old = rows.find((r) => r.old_name)!
  await page.goto('/?q=' + encodeURIComponent(old.old_name))
  await expect(page.locator('.company').filter({ hasText: old.name }).first()).toBeVisible()
  const input = page.locator('#search')
  await input.fill('Manthn Logstics')
  await expect(page.locator('.company').first()).toContainText('Manthan Logistics')
  await input.fill(rows[0]!.company_number.slice(0, -1) + '9')
  await expect(page.locator('.summary')).toHaveText('No exact match')
  await input.fill('x'.repeat(201))
  await expect(page.getByRole('alert')).toContainText('200')
})

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
  [768, 1024],
  [390, 844],
  [320, 568],
] as const) {
  test('accessible register at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('.company')).toHaveCount(25)
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
    await page.screenshot({ path: 'docs/screenshots/api-' + width + '.png' })
  })
}

test('changing a filter preserves keyboard position while loading and after results arrive', async ({
  page,
}) => {
  await page.goto('/')
  const state = page.locator('#state')
  await state.focus()
  await page.keyboard.press('ArrowDown')
  await expect(state).toBeFocused()
  await expect(page.locator('.summary')).toContainText(await state.inputValue())
  await expect(page.locator('.company').first()).toBeVisible()
  await expect(state).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('#status')).toBeFocused()
})
