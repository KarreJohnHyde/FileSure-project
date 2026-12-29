import { expect, test, type Page } from '@playwright/test'
import { rows } from '../tests/register'

/** Where the keyboard is. "BODY" means a keyboard user has been sent back to the top of the page. */
const focused = (page: Page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)
const company = (page: Page) => page.locator('.company')
const inState = (state: string) => rows.filter((r) => r.state === state)

test('a link with an unknown filter says so, and does not blame the service', async ({ page }) => {
  await page.goto('/?q=Manthan&state=Atlantis')
  await expect(page.getByRole('heading', { name: 'This list has no such filter' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Reset search and filters' }).click()
  await expect(page.locator('.summary')).toHaveText('All 600 companies')
})

test('the heading claims nothing about companies that are still loading', async ({ page }) => {
  await page.goto('/')
  await expect(company(page)).toHaveCount(25)
  await page.route('**/api/companies/search**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900))
    await route.continue()
  })
  await page.locator('#state').selectOption('Delhi')
  await expect(page.locator('.summary')).toHaveText('Searching…')
  await expect(page.locator('.summary')).toHaveText(`${inState('Delhi').length} companies in Delhi`)
})

test('the filters stay in place while typing', async ({ page }) => {
  await page.goto('/')
  await expect(company(page)).toHaveCount(25)
  await page.route('**/api/companies/search**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700))
    await route.continue()
  })
  await page.locator('#search').fill('Manthan')
  await page.waitForTimeout(250)
  await expect(page.locator('#state')).toBeVisible()
  await expect(company(page)).toHaveCount(0)
})

test('a failed next page keeps the loaded companies and can be tried again', async ({ page }) => {
  let fail = true
  await page.route(/search\?.*page=2/, (route) =>
    fail ? route.fulfill({ status: 503, json: {} }) : route.continue(),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Show 25 more' }).click()
  await expect(page.getByRole('alert')).toContainText('The next companies did not load')
  await expect(page.getByText('The company list did not load')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Loading' })).toHaveCount(0)
  await expect(company(page)).toHaveCount(25)
  fail = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(company(page)).toHaveCount(50)
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('Previous and Next turn pages, and Show more adds to the page', async ({ page }) => {
  const names = [...rows].sort((a, b) => a.name.localeCompare(b.name) || 0).map((r) => r.name)
  await page.goto('/')
  await expect(page.locator('.more')).toContainText('Showing 1–25 of 600')
  await expect(page.getByRole('button', { name: 'Previous page' })).toBeDisabled()

  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.locator('.more')).toContainText('Showing 26–50 of 600')
  await expect(company(page)).toHaveCount(25)
  await expect(page.locator('[data-row]').first()).toHaveText(names[25]!)
  await expect(page.locator('[data-row]').first()).toBeFocused()

  await page.getByRole('button', { name: 'Show 25 more' }).click()
  await expect(page.locator('.more')).toContainText('Showing 26–75 of 600')
  await expect(page.locator('[data-row]').nth(25)).toBeFocused()

  await page.getByRole('button', { name: 'Previous page' }).click()
  await expect(page.locator('.more')).toContainText('Showing 1–25 of 600')
  await expect(page.locator('[data-row]').first()).toHaveText(names[0]!)
})

test('double clicks do not skip a page', async ({ page }) => {
  await page.goto('/')
  await expect(company(page)).toHaveCount(25)
  await page.getByRole('button', { name: 'Show 25 more' }).dblclick()
  await expect(page.locator('.more')).toContainText('Showing 1–50 of 600')
  await page.waitForTimeout(400)
  await expect(company(page)).toHaveCount(50)
})

test('the keyboard keeps its place when the control it used goes away', async ({ page }) => {
  await page.goto('/?state=Delhi&status=Active')
  await page.getByRole('button', { name: 'Delhi: remove state filter' }).press('Enter')
  await expect(page.locator('#state')).toHaveValue('')
  await expect.poll(() => focused(page)).toBe('results')

  await page.getByRole('button', { name: 'Clear filters' }).press('Enter')
  await expect(page.locator('.summary')).toHaveText('All 600 companies')
  await expect.poll(() => focused(page)).toBe('results')

  await page.locator('.example').first().press('Enter')
  await expect(page.locator('.summary')).toContainText('Manthan Logistics')
  await expect.poll(() => focused(page)).toBe('results')
})

test('Back does not leave a dialog open over another page', async ({ page }) => {
  await page.goto('/')
  await page.locator('.example').first().click()
  await expect(page.locator('.summary')).toContainText('Manthan Logistics')
  await page.getByRole('button', { name: 'About', exact: true }).click()
  await page.goBack()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
})

test('turning a phone sideways closes the phone menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Navigation menu' }).click()
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('dialog[open]')).toHaveCount(0)
})

test('a lost connection is retried when it comes back', async ({ page, context }) => {
  await page.goto('/')
  await expect(company(page)).toHaveCount(25)
  await context.setOffline(true)
  await page.locator('#search').fill('Manthan Logistics')
  await expect(page.getByText('You are offline')).toBeVisible()
  await context.setOffline(false)
  await expect(company(page)).toHaveCount(rows.filter((r) => r.name.startsWith('Manthan Logistics')).length)
})

test('insights that fail are not called the company list', async ({ page }) => {
  let fail = true
  await page.route('**/api/insights', (route) => (fail ? route.fulfill({ status: 503, json: {} }) : route.continue()))
  await page.goto('/#insights')
  await expect(page.getByRole('heading', { name: 'The insights did not load' })).toBeVisible()
  fail = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('heading', { name: 'Dataset insights' })).toBeVisible()
})
