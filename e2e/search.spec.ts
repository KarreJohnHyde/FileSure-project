import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const box = (page: Page) => page.getByLabel('Company name, old name or company number')
const rows = (page: Page) => page.locator('.company')
const summary = (page: Page) => page.locator('.summary')

test.beforeEach(({ page }) => {
  page.on('console', (message) => {
    if (message.type() === 'error') throw new Error(`Console error: ${message.text()}`)
  })
  page.on('pageerror', (error) => {
    throw error
  })
})

test('a first visit shows all 600 companies and examples that work', async ({ page }) => {
  await page.goto('/')
  await expect(summary(page)).toHaveText('All 600 companies')
  await expect(rows(page)).toHaveCount(25)
  await page.getByRole('button', { name: 'Misspelt Manthn Logstics' }).click()
  await expect(box(page)).toHaveValue('Manthn Logstics')
  await expect(rows(page).first()).toContainText('Manthan Logistics')
})

test('typing finds a misspelt name and says how it was read', async ({ page }) => {
  await page.goto('/')
  await box(page).pressSequentially('Manthn Logstics')
  await expect(summary(page)).toHaveText('7 companies match “Manthan Logistics”')
  await expect(page.getByText('You typed “Manthn Logstics”.')).toBeVisible()
})

test('Limited and Private Limited companies are never counted as one name', async ({ page }) => {
  await page.goto('/?q=Manthan+Logistics')
  await expect(page.locator('.group__heading')).toHaveText([
    /^5 Private Limited companies have this name/,
    /^1 Limited company has this name$/,
    'Similar names',
  ])
  await page.goto('/?q=Harbourly+Electricals')
  await expect(page.locator('.group__heading')).toHaveText([
    '1 Private Limited company has this name',
    '1 Limited company has this name',
    '2 companies used to have this name as Private Limited',
    '1 company used to have this name as Limited',
    'Similar names',
  ])
  await page.goto('/?q=Kaveriya+Trading')
  await expect(page.locator('.group__heading').first()).toHaveText(/^5 companies have this name/)
})

test('a state in the search does not split a name into repeated headings', async ({ page }) => {
  await page.goto('/?q=Manthan+Logistics+Rajasthan')
  await expect(rows(page).first()).toContainText('Rajasthan')
  await expect(page.locator('.group__heading')).toHaveText([
    /^5 Private Limited companies have this name/,
    /^1 Limited company has this name$/,
    'Similar names',
  ])
})

test('an old name leads to the current one', async ({ page }) => {
  await page.goto('/?q=Everline+Foods+Pvt+Ltd')
  const hit = rows(page).filter({ hasText: 'Quillon Agro India Private Limited' })
  await expect(hit.locator('.is-match')).toHaveText('Formerly Everline Foods Pvt Ltd')
})

test('a mistyped number is never presented as a match', async ({ page }) => {
  await page.goto('/?q=U63241UP2023PTC100001')
  await expect(summary(page)).toHaveText('No exact match')
  await expect(page.getByText('No company has the number U63241UP2023PTC100001.')).toBeVisible()
  await expect(rows(page)).toHaveCount(1)
  await expect(rows(page).locator('mark')).toHaveText('0')
})

test('filters combine, count and clear', async ({ page }) => {
  await page.goto('/?q=Manthan+Logistics+Private+Limited')
  await page.getByLabel('State').selectOption('Telangana')
  await page.getByLabel('Status').selectOption('Active')
  await expect(page.locator('.group').first().locator('.company')).toHaveCount(2)
  await expect(page).toHaveURL(/state=Telangana&status=Active/)
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.locator('.group').first().locator('.company')).toHaveCount(5)
})

test('when filters hide every match, the page says so and offers a way out', async ({ page }) => {
  await page.goto('/?q=Manthan+Logistics&state=Gujarat')
  await expect(page.getByRole('heading', { name: 'No company in Gujarat matches “Manthan Logistics”' })).toBeVisible()
  await page.getByRole('button', { name: 'Telangana 2' }).click()
  await expect(rows(page)).toHaveCount(2)
})

test('no match explains what to try', async ({ page }) => {
  await page.goto('/?q=Reliance+Foods')
  await expect(page.getByRole('heading', { name: 'No company matches “Reliance Foods”' })).toBeVisible()
  await page.getByRole('button', { name: /^Foods \d+ companies$/ }).click()
  await expect(box(page)).toHaveValue('Foods')
  await expect(rows(page).first()).toBeVisible()
})

test('empty, wrong and very long input each get their own answer', async ({ page }) => {
  await page.goto('/')
  await box(page).fill('    ')
  await expect(summary(page)).toHaveText('All 600 companies')
  await box(page).fill('???')
  await expect(page.getByRole('heading', { name: 'Use English letters or numbers' })).toBeVisible()
  await box(page).fill('Private Limited')
  await expect(page.getByRole('heading', { name: 'Add a word from the company’s own name' })).toBeVisible()
  await box(page).fill('manthan '.repeat(1250))
  await expect(page.getByRole('heading', { name: 'That is too long to be a company name' })).toBeVisible()
  await expect(page.getByText('You entered 9,999 characters.')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
  await box(page).fill('<img src=x onerror=alert(1)>')
  await expect(page.locator('main img')).toHaveCount(0)
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(summary(page)).toHaveText('All 600 companies')
  await expect(box(page)).toBeFocused()
})

test('details explain the number and lead to look-alikes, and Back returns', async ({ page }) => {
  await page.goto('/?q=U16488TG1997PTC100685')
  await rows(page).getByRole('button', { name: 'Manthan Logistics Private Limited' }).click()
  await expect(page.locator('.anatomy')).toContainText('Private limited company')
  await expect(page.getByRole('heading', { name: 'Now called Harbourly Electricals Private Limited' })).toBeVisible()
  await page.getByRole('link', { name: /41667/ }).click()
  await expect(box(page)).toHaveValue('U41667KA1994PTC104110')
  await page.goBack()
  await expect(box(page)).toHaveValue('U16488TG1997PTC100685')
})

test('copies the plain 21-character number', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/?q=U16488TG1997PTC100685')
  await page.getByRole('button', { name: 'Copy number U16488TG1997PTC100685' }).click()
  await expect(page.getByText('Copied')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('U16488TG1997PTC100685')
})

test('says so when copying is not allowed', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('blocked')) } })
  })
  await page.goto('/?q=U16488TG1997PTC100685')
  await page.getByRole('button', { name: /^Copy number/ }).click()
  await expect(page.getByText('Could not copy. Select it instead.')).toBeVisible()
})

test('works from the keyboard alone', async ({ page }) => {
  await page.goto('/?q=manthan+logistics')
  await box(page).press('ArrowDown')
  const first = page.locator('[data-row]').first()
  await expect(first).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(first).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('[data-row]').nth(1)).toBeFocused()
  await page.keyboard.press('/')
  await expect(box(page)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(box(page)).toHaveValue('')
})

test('shows more companies on request', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Show 25 more' }).click()
  await expect(rows(page)).toHaveCount(50)
  await expect(page.getByText('Showing 1–50 of 600')).toBeVisible()
})

test('rows do not show in the gap above the search box while scrolling', async ({ page }) => {
  await page.goto('/?q=manthan')
  await expect(rows(page).first()).toBeVisible()
  await page.mouse.wheel(0, 1200)
  await expect(page.locator('.search')).toBeInViewport()
  const inTheGap = await page.evaluate(() => {
    const { left, width, top } = document.querySelector('.search__box')!.getBoundingClientRect()
    return document.elementFromPoint(left + width / 3, top / 2)?.className
  })
  expect(inTheGap).toBe('search')
})

test.describe('when the list cannot be loaded', () => {
  test('offers another try that works', async ({ page }) => {
    page.removeAllListeners('console') // the browser logs the failed request itself
    let calls = 0
    await page.route('**/companies.csv', (route) => (++calls === 1 ? route.abort() : route.continue()))
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'The company list did not load' })).toBeVisible()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(summary(page)).toHaveText('All 600 companies')
  })

  test('does not mistake a web page for the list', async ({ page }) => {
    page.removeAllListeners('console')
    await page.route('**/companies.csv', (route) => route.fulfill({ contentType: 'text/html', body: '<html></html>' }))
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'The company list did not load' })).toBeVisible()
  })

  test('says how many rows it could not read', async ({ page }) => {
    await page.route('**/companies.csv', async (route) => {
      const response = await route.fetch()
      const body = (await response.text()).replace('2023-07-22', 'someday')
      await route.fulfill({ response, body })
    })
    await page.goto('/')
    await expect(summary(page)).toHaveText('All 599 companies')
    await expect(page.getByText('1 of the rows in the company list could not be read')).toBeVisible()
  })
})

const STATES = {
  initial: '/',
  twins: '/?q=Kaveriya+Trading+Pvt+Ltd',
  'near number': '/?q=U63241UP2023PTC100001',
  'no match': '/?q=Reliance+Foods',
  'hidden by filters': '/?q=Manthan+Logistics&state=Gujarat',
  'long unbroken text': `/?q=${'w'.repeat(190)}`,
}
const SIZES = [
  [1440, 900],
  [1280, 800],
  [768, 1024],
  [390, 844],
  [320, 568],
] as const

for (const [width, height] of SIZES) {
  for (const [name, url] of Object.entries(STATES)) {
    test(`${width}x${height}: "${name}" fits and is accessible`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(url)
      await page.locator('.company, .message').first().waitFor()
      const row = page.locator('[data-row]').first()
      if (await row.count()) {
        await row.click()
        await expect(page.locator('.details')).toBeVisible()
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, 'scrolls sideways').toBeLessThanOrEqual(0)
      // The page clips its edges, so also look for anything cut off by that.
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll('.company *, .message *, .filters *')]
          .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1 && !el.closest('option'))
          .map((el) => el.outerHTML.slice(0, 80)),
      )
      expect(clipped, 'runs off the edge').toEqual([])

      const { violations } = await new AxeBuilder({ page }).options({ rules: { 'target-size': { enabled: true } } }).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`)).toEqual([])
    })
  }
}

test('clearing an alphabetical search returns to default browsing and restores ranking', async ({ page }) => {
  await page.goto('/?q=Manthan&sort=name')
  await expect(page.locator('#sort')).toHaveValue('name')
  await box(page).fill('')
  await expect(page.locator('#sort')).toHaveValue('relevance')
  await box(page).fill('Manthan')
  await expect(page.locator('#sort')).toHaveValue('relevance')
})

test('show more moves keyboard focus to the first added company', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Show 25 more' }).press('Enter')
  await expect(page.locator('[data-row]').nth(25)).toBeFocused()
})

test('arrow navigation keeps the focused name below sticky search', async ({ page }) => {
  await page.goto('/')
  const companies = page.locator('[data-row]')
  await companies.nth(14).focus()
  for (let index = 13; index >= 0; index--) {
    await page.keyboard.press('ArrowUp')
    const search = await page.locator('.search').boundingBox()
    const company = await companies.nth(index).boundingBox()
    expect(company!.y).toBeGreaterThanOrEqual(search!.y + search!.height)
  }
})
