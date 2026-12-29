import { expect, test } from '@playwright/test'

test('the hosted page describes the service and the register behind it', async ({ page }) => {
  await page.goto('/')
  await page.locator('.company').first().waitFor()
  await page.getByRole('contentinfo').getByRole('button', { name: 'About this project' }).click()
  const parts = page.getByRole('list', { name: 'How the parts connect' }).getByRole('listitem')
  await expect(parts).toHaveCount(4)
  for (const [i, name] of ['Page in your browser', 'Search service', 'Company register', 'companies.csv'].entries()) {
    await expect(parts.nth(i)).toContainText(name)
  }
})
