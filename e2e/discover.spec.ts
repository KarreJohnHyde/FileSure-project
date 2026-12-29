import { expect, test } from '@playwright/test'
import { rows } from '../tests/register'

test('a visitor with nothing to type can browse by state, status or example', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Browse by state or status' }).click()
  const browse = page.getByRole('region', { name: 'Other ways to find a company' })
  await expect(browse).toBeInViewport()
  await expect(browse).toBeFocused()

  for (const status of ['Active', 'Strike Off', 'Under Liquidation', 'Amalgamated']) {
    const count = rows.filter((r) => r.status === status).length
    await expect(browse.getByRole('button', { name: `${status} ${count}`, exact: true })).toBeVisible()
  }
  const kerala = rows.filter((r) => r.state === 'Kerala').length
  await browse.getByRole('button', { name: `Kerala ${kerala}`, exact: true }).click()
  await expect(page.locator('.summary')).toHaveText(`${kerala} companies in Kerala`)
  await expect(browse).toHaveCount(0)
  await page.goBack()
  await expect(browse).toBeVisible()
})

test('every suggested search finds something', async ({ page }) => {
  await page.goto('/')
  const ways = page.locator('.way')
  await expect(ways).toHaveCount(4)
  for (let i = 0; i < 4; i++) {
    await ways.nth(i).click()
    await expect(page.locator('.company').first()).toBeVisible()
    await expect(page.locator('.message')).toHaveCount(0)
    await page.goBack()
    await expect(ways).toHaveCount(4)
  }
})
