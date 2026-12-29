import { expect, test } from '@playwright/test'
import { rows } from '../tests/register'

test.beforeEach(async ({ page }) => {
  await page.goto('/#insights')
  await expect(page.getByRole('heading', { name: 'Dataset insights' })).toBeVisible()
})

test('chart tabs work with the arrow keys and show one panel at a time', async ({ page }) => {
  const tab = (name: string) => page.getByRole('tab', { name })
  await expect(tab('Status')).toHaveAttribute('aria-selected', 'true')
  await tab('Status').press('ArrowRight')
  await expect(tab('States')).toBeFocused()
  await expect(page.getByRole('tabpanel')).toContainText('Companies by registered state')
  await tab('States').press('End')
  await expect(tab('Names')).toHaveAttribute('aria-selected', 'true')
  await tab('Names').press('ArrowRight')
  await expect(tab('Status')).toBeFocused()
  await tab('Status').press('ArrowLeft')
  await expect(tab('Names')).toBeFocused()
  await expect(page.getByRole('tabpanel')).toHaveCount(1)
})

test('a column chart shows its numbers on hover and in a table', async ({ page }) => {
  await page.getByRole('tab', { name: 'Years' }).click()
  const from2020 = rows.filter((r) => r.incorporated >= '2020').length
  const last = page.locator('.bar').last()
  await last.hover()
  await expect(last.locator('.bar__tip')).toHaveCSS('opacity', '1')
  await expect(last.locator('.bar__tip')).toContainText(`${from2020} companies, ${((100 * from2020) / 600).toFixed(1)}%`)
  await page.getByText('Show as a table').press('Enter')
  await expect(page.getByRole('row', { name: '2020–24' })).toContainText(String(from2020))
})

test('a state and status number opens exactly those companies', async ({ page }) => {
  const { state, status } = rows[0]!
  const matching = rows.filter((r) => r.state === state && r.status === status).length
  await page.getByRole('button', { name: `${matching} companies in ${state}, ${status}` }).click()
  await expect(page.locator('#state')).toHaveValue(state)
  await expect(page.locator('#status')).toHaveValue(status)
  await expect(page.locator('.summary')).toHaveText(`${matching} ${status.toLowerCase()} companies in ${state}`)
  await page.goBack()
  await expect(page.locator('.cross')).toBeVisible()
})

test('capital is never called a market value', async ({ page }) => {
  await page.getByRole('tab', { name: 'Capital' }).click()
  await expect(page.getByRole('tabpanel')).toContainText('It is not a market value')
})

for (const width of [390, 1440])
  test(`opening Insights directly does not make the page jump at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => {
      Object.assign(window, { shift: 0 })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[])
          Object.assign(window, { shift: (window as unknown as { shift: number }).shift + entry.value })
      }).observe({ type: 'layout-shift', buffered: true })
    })
    // Slow the list down, so the loading state is what the reader sees first.
    await page.route('**/companies.csv', async (route) => {
      await new Promise((done) => setTimeout(done, 400))
      await route.continue()
    })
    await page.goto('about:blank')
    await page.goto('/#insights')
    await expect(page.getByRole('tablist')).toBeVisible()
    await page.waitForTimeout(500)
    // 0.1 is the limit for "good". Leave room for a slower machine.
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.05)
  })
