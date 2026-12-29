import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { rows } from '../tests/register'

const EXAMPLE = 'Manthn Logstics'
const matches = rows.filter((r) => r.name.startsWith('Manthan Logistics '))
const inTelangana = matches.filter((r) => r.state === 'Telangana')

async function openAbout(page: import('@playwright/test').Page) {
  await page.goto('/')
  await page.locator('.company').first().waitFor()
  await page.getByRole('contentinfo').getByRole('button', { name: 'About this project' }).click()
  const about = page.getByRole('dialog', { name: 'About this project' })
  await expect(about).toHaveCSS('opacity', '1')
  return about
}

test('About shows how the parts connect, in order', async ({ page }) => {
  const about = await openAbout(page)
  const parts = about.getByRole('list', { name: 'How the parts connect' }).getByRole('listitem')
  await expect(parts.first()).toContainText('Page in your browser')
  await expect(parts.last()).toContainText('companies.csv')
  // This build searches in the browser, so it must not claim a server or a database.
  await expect(parts).toHaveCount(2)
  await expect(about).not.toContainText('PostgreSQL')
})

test('the traced search gives the numbers the page gives', async ({ page }) => {
  const about = await openAbout(page)
  const steps = about.getByRole('list', { name: 'One search, step by step' })
  await expect(steps).toContainText(EXAMPLE)
  await expect(steps).toContainText(`${matches.length} match`)
  await expect(steps).toContainText(`Telangana leaves ${inTelangana.length}`)

  await page.goto('/?q=' + encodeURIComponent(EXAMPLE))
  await expect(page.locator('.summary')).toContainText(`${matches.length} companies`)
  await page.goto('/?state=Telangana&q=' + encodeURIComponent(EXAMPLE))
  await expect(page.locator('.summary')).toContainText(`${inTelangana.length} companies`)
})

for (const width of [320, 1280]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`the diagram fits and is accessible at ${width} px, ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      const about = await openAbout(page)
      expect(await about.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
      expect((await new AxeBuilder({ page }).include('.about').analyze()).violations).toEqual([])
    })
  }
}
