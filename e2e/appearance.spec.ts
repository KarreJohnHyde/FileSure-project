import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { rows } from '../tests/register'

const nearNumber = rows[0]!.company_number.slice(0, -1) + (rows[0]!.company_number.endsWith('9') ? '8' : '9')

const VIEWS = {
  start: '/',
  misspelt: '/?q=Manthn+Logstics',
  'old name': '/?q=Everline+Foods',
  'near number': `/?q=${nearNumber}`,
  'hidden by filters': `/?q=${rows[0]!.company_number}&state=${rows[0]!.state === 'Delhi' ? 'Kerala' : 'Delhi'}`,
  'no match': '/?q=zzzzqqqq',
  insights: '/#insights',
}

async function open(page: Page, url: string, layout = 'list', theme = 'light') {
  await page.addInitScript(
    ([l, t]) => {
      localStorage.setItem('directory:layout', l!)
      localStorage.setItem('directory:theme', t!)
    },
    [layout, theme],
  )
  await page.goto(url)
  await expect(page.locator('.company, .message, .chart').first()).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

test.describe('every screen in dark mode', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })
  for (const [name, url] of Object.entries(VIEWS)) {
    test(`${name} is readable`, async ({ page }) => {
      await open(page, url, 'list', 'dark')
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.target}`)).toEqual([])
    })
  }
})

for (const width of [1920, 1280, 1024, 768, 430, 390, 360, 320]) {
  test(`${width} px: nothing overflows and controls are big enough to press`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const url of [VIEWS.start, VIEWS['old name'], VIEWS.insights]) {
      await open(page, url)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const tooSmall = await page.evaluate(() => {
        const minimum = (el: Element) =>
          el.matches('.example') ? 40 : el.matches('.primary, .button, .open-filters, .theme-switch, .menu-opener, select, #search') ? 44 : 24
        return [...document.querySelectorAll('a, button, select, input')]
          .map((el) => ({ el, box: el.getBoundingClientRect() }))
          .filter(({ el, box }) => box.width > 1 && !el.matches('.skip-link') && Math.round(box.height) < minimum(el))
          .map(({ el, box }) => `${el.className || el.tagName} "${el.textContent}" is ${Math.round(box.height)} px high`)
      })
      expect(tooSmall).toEqual([])
    }
  })
}

test('grid cards on a tablet keep each fact in one piece', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await open(page, '/', 'grid')
  const broken = await page.locator('.facts__state dd, .facts__date dd, .facts__capital dd').evaluateAll((cells) =>
    cells.filter((cell) => cell.getBoundingClientRect().height > 30).map((cell) => cell.textContent),
  )
  expect(broken).toEqual([])
})

for (const width of [1440, 768, 390]) {
  test(`${width} px: the coloured header stops above the results heading`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await open(page, VIEWS.misspelt)
    const heading = (await page.locator('.summary').boundingBox())!
    const image = await page.screenshot({ clip: { x: 2, y: heading.y, width: 1, height: 1 } })
    const pixel = await page.evaluate(async (data) => {
      const picture = await createImageBitmap(await (await fetch(data)).blob())
      const context = new OffscreenCanvas(1, 1).getContext('2d')!
      context.drawImage(picture, 0, 0)
      return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
    }, `data:image/png;base64,${image.toString('base64')}`)
    expect(pixel).toEqual([255, 255, 255])
  })
}

test('a first visit follows the device, and a choice made here wins', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  const dark = page.getByRole('switch', { name: 'Dark mode' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(dark).toHaveAttribute('aria-checked', 'true')
  await dark.click()
  await expect(dark).toHaveAttribute('aria-checked', 'false')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('movement stops when the device asks for less of it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/')
  await page.getByRole('switch', { name: 'Dark mode' }).click()
  await page.getByRole('button', { name: 'Grid view' }).click()
  await page.locator('[data-row]').first().click()
  await page.getByRole('button', { name: 'About', exact: true }).click()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})

test('the switches show their state by position as well as colour', async ({ page }) => {
  await open(page, '/')
  const thumb = page.locator('.theme-switch__thumb')
  const before = (await thumb.boundingBox())!.x
  await page.getByRole('switch', { name: 'Dark mode' }).click()
  await expect.poll(async () => (await thumb.boundingBox())!.x).toBeGreaterThan(before + 20)

  const marker = () =>
    page.locator('.layout-switch').evaluate((el) => new DOMMatrix(getComputedStyle(el, '::before').transform).m41)
  expect(await marker()).toBe(0)
  await page.getByRole('button', { name: 'Grid view' }).click()
  await expect.poll(marker).toBeGreaterThan(30)
})

test('the toggles name themselves on keyboard focus', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('button', { name: 'List view' }).focus()
  await page.keyboard.press('Tab')
  const tip = () => page.getByRole('button', { name: 'Grid view' }).evaluate((el) => getComputedStyle(el, '::after').opacity)
  await expect.poll(tip).toBe('1')
})

test('dialogs fade out instead of vanishing', async ({ page }) => {
  await open(page, '/')
  const dialog = page.locator('.about')
  await page.getByRole('button', { name: 'About', exact: true }).click()
  await expect(dialog).toHaveCSS('opacity', '1')
  const leaving = await dialog.evaluate((el: HTMLDialogElement) => {
    el.close()
    return { display: getComputedStyle(el).display, moving: el.getAnimations().length }
  })
  expect(leaving.display).toBe('block')
  expect(leaving.moving).toBeGreaterThan(0)
  await expect(dialog).toBeHidden()
})

/** The lowest contrast between a text colour and the pixels actually painted behind it. axe cannot see artwork. */
async function contrastOverArt(page: Page, selector: string) {
  const target = page.locator(selector)
  const color = await target.evaluate((el) => getComputedStyle(el).color)
  await target.evaluate((el) => el.setAttribute('style', '-webkit-text-fill-color: transparent; width: fit-content'))
  const png = (await target.screenshot({ animations: 'disabled' })).toString('base64')
  await target.evaluate((el) => el.removeAttribute('style'))
  return page.evaluate(
    async ([data, ink]) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const light = (rgb: number[]) =>
        rgb
          .map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0)
      const text = light(ink!.match(/[\d.]+/g)!.slice(0, 3).map(Number))
      const pixels = context.getImageData(0, 0, image.width, image.height).data
      let lowest = 21
      for (let i = 0; i < pixels.length; i += 4) {
        const behind = light([pixels[i]!, pixels[i + 1]!, pixels[i + 2]!])
        lowest = Math.min(lowest, (Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05))
      }
      return lowest
    },
    [png, color],
  )
}

test.describe('text over the skyline', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })
  for (const theme of ['light', 'dark'])
    test(`stays readable in the ${theme} theme at every width`, async ({ page }) => {
      await open(page, '/', 'list', theme)
      for (const width of [320, 390, 430, 600, 710, 768, 900, 1030, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 })
        expect(await contrastOverArt(page, '.intro p'), `${width} px`).toBeGreaterThanOrEqual(4.5)
        expect(await contrastOverArt(page, '.intro h1'), `heading at ${width} px`).toBeGreaterThanOrEqual(3)
      }
    })
})

test('the skyline is shown whole at every width', async ({ page }) => {
  await open(page, '/')
  for (const width of [320, 390, 710, 768, 900, 1030, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 })
    const art = await page.locator('.art').evaluate((el) => {
      const style = getComputedStyle(el, '::before')
      const height = parseFloat(style.height)
      return {
        shape: parseFloat(style.width) / height,
        fit: style.backgroundSize,
        pastTheEdge: el.getBoundingClientRect().right - parseFloat(style.right) - document.documentElement.clientWidth,
        belowTheHeader: el.clientHeight - height,
      }
    })
    // public/skyline.webp is 1600 by 592. Any other shape crops or squashes it.
    expect(art.shape, `shape at ${width} px`).toBeCloseTo(1600 / 592, 1)
    expect(art.fit, `fit at ${width} px`).toBe('100% 100%')
    expect(art.pastTheEdge, `cut off by the screen at ${width} px`).toBeLessThanOrEqual(1)
    expect(art.belowTheHeader, `room at ${width} px`).toBeGreaterThanOrEqual(0)
  }
})
