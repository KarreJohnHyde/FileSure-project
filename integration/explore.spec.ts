import { test, expect } from '@playwright/test'
import { rows } from '../tests/register'
import AxeBuilder from '@axe-core/playwright'

test('coordinated slices, heatmap, range filters and register share identifiers', async ({ page }) => {
  const sample = rows[0]!
  const byState = rows.filter((r) => r.state === sample.state)
  const pair = byState.filter((r) => r.status === sample.status)
  await page.goto('/#insights')
  const state = page.locator('[data-region]').filter({ hasText: sample.state })
  await state.focus()
  await expect(page.locator('.viz-tip:visible').first()).toContainText(String(byState.length))
  await state.press('Enter')
  await expect(page.locator('.scope-count')).toContainText(byState.length + ' companies')
  await page.locator('.ring-key').filter({ hasText: sample.status }).click()
  await expect(page.locator('.scope-count')).toContainText(pair.length + ' companies')
  await expect(page.locator('.heat td button[aria-pressed=true]')).toHaveCount(1)
  await page.getByRole('button', { name: 'View matching companies' }).first().click()
  await expect(page.locator('#status')).toHaveValue(sample.status)
  await expect(page.locator('#state')).toHaveValue(sample.state)
  await expect(page.locator('.company')).toHaveCount(Math.min(25, pair.length))
  await page.goBack()
  await expect(page.locator('.scope-count')).toContainText(pair.length + ' companies')
  await page.getByRole('button', { name: 'Reset all', exact: true }).click()
  await expect(page.locator('.scope-count')).toContainText('600 companies')
  await page.locator('[data-slice]').first().click()
  await expect(page.locator('[data-slice]').first()).toHaveAttribute('aria-pressed', 'true')
  await page.locator('[data-slice]').first().click()
  await expect(page.locator('.scope-count')).toContainText('600 companies')
})
test('range filters, empty state and undo in the directory', async ({ page }) => {
  await page.goto('/?yearFrom=2020&yearTo=2024&capitalMin=10000000&capitalMax=19999999')
  const r = rows.filter(
    (c) =>
      c.incorporated >= '2020' && Number(c.paid_up_capital_inr) >= 1e7 && Number(c.paid_up_capital_inr) < 2e7,
  )
  await expect(page.locator('.summary')).toContainText(String(r.length))
  await page.getByRole('button', { name: 'Remove year range' }).click()
  await expect(page).not.toHaveURL(/yearFrom=/)
  await page.getByRole('button', { name: 'Remove capital range' }).click()
  await expect(page.locator('.summary')).toHaveText('All 600 companies')
  await page.goto('/?yearFrom=2023&yearTo=1985#insights')
  await expect(page.getByRole('alert')).toContainText(/range|year/i)
  await page.getByRole('button', { name: 'Reset all', exact: true }).click()
  await expect(page.locator('.scope-count')).toContainText('600 companies')
  await page.locator('#yearFrom').fill('2025')
  await page.locator('#yearTo').fill('2028')
  await page.getByRole('button', { name: 'Apply ranges' }).click()
  await expect(page.getByRole('heading', { name: 'No matching companies' })).toBeVisible()
  await expect(page.locator('main')).not.toContainText(/Infinity|NaN/)
})
test('small viewport, comparison, keyboard, dark theme, table and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await page.goto('/#insights')
  await page.getByRole('button', { name: 'Compare companies', exact: true }).click()
  const same = rows.filter((r) => rows.filter((c) => c.name === r.name).length > 1)
  const pair = same.filter((r) => r.name === same[0]!.name).slice(0, 2)
  for (const row of pair) await page.locator('#compare-cin').selectOption(row.company_number)
  for (const row of pair) await expect(page.locator('.comparison')).toContainText(row.company_number)
  await expect(page.locator('.comparison')).toContainText('₹')
  await expect(page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).resolves.toBe(true)
  await page.locator('.comparison button[aria-label^="Remove"]').first().click()
  await expect(page.locator('.comparison tr')).toHaveCount(0)
  await page.getByRole('button', { name: 'Compare companies', exact: true }).click()
  await expect(page.locator('.heat')).toBeVisible()
  await page.locator('.heat td button:not([disabled])').first().press('Enter')
  await expect(page.locator('.heat td button[aria-pressed=true]')).toHaveCount(1)
  await expect(page.locator('.scope-count')).toBeVisible()
  expect(
    await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length),
  ).toBe(0)
  await expect(page.locator('.chart-tabs')).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
})

test('a slow response cannot replace a newer selection and a single CIN can be cleared', async ({ page }) => {
  const sample = rows[0]!
  await page.goto('/#insights')
  await expect(page.locator('.scope-count')).toContainText(rows.length + ' companies')
  let started = false
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/insights?*', async (route) => {
    const request = new URL(route.request().url())
    if (request.searchParams.has('state') && !request.searchParams.has('status')) {
      const response = await route.fetch()
      started = true
      await gate
      await route.fulfill({ response })
    } else await route.continue()
  })
  try {
    await page.locator('#state').selectOption(sample.state)
    await expect.poll(() => started).toBe(true)
    await page.locator('#status').selectOption(sample.status)
    const count = rows.filter((c) => c.state === sample.state && c.status === sample.status).length
    await expect(page.locator('.scope-count')).toContainText(count + ' companies')
  } finally {
    release()
  }
  await page.waitForLoadState('networkidle')
  await expect(page.locator('#state')).toHaveValue(sample.state)
  await expect(page.locator('#status')).toHaveValue(sample.status)
  await page.goto('/?q=' + sample.company_number + '#insights')
  await expect(page.locator('.scope-count')).toHaveText('1 company')
  await expect(page.locator('.wheel b')).toHaveText('1')
  await page.getByRole('button', { name: 'Reset all', exact: true }).click()
  await expect(page.locator('.scope-count')).toContainText(rows.length + ' companies')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.setViewportSize({ width: 320, height: 568 })
  await page.locator('.coordinated summary').click()
  await expect(page.getByRole('region', { name: 'Distribution tables' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('moving between status keys leaves only the current tooltip and the arc clears the selection', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#insights')
  const keys = page.locator('.ring-key')
  await keys.first().click()
  await expect(keys.first()).toHaveAttribute('aria-pressed', 'true')
  await keys.nth(1).hover()
  await expect(page.locator('.viz-tip:visible')).toHaveCount(1)
  const segment = page.locator('.wheel path.recharts-sector').first()
  await segment.scrollIntoViewIfNeeded()
  const point = await segment.evaluate((raw) => {
    const path = raw as SVGPathElement
    const cursor = path.getPointAtLength(40).matrixTransform(path.getScreenCTM()!)
    return { x: cursor.x, y: cursor.y }
  })
  await page.mouse.click(point.x, point.y)
  await expect(page.locator('.scope-count')).toHaveText(rows.length + ' companies')
  await expect(keys.first()).toHaveAttribute('aria-pressed', 'false')
})
