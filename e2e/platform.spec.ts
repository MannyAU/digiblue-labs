import { expect, test } from '@playwright/test'

test('serves the catalogue, artwork and security headers locally', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  const response = await page.goto('/')
  expect(response?.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  await expect(page.getByRole('article')).toHaveCount(16)
  await expect(page.getByRole('article').getByText('Planned')).toHaveCount(12)
  await expect(page.getByRole('link', { name: 'Launch application' })).toHaveCount(4)
  await expect(page.locator('.hero-art')).toHaveCSS('background-image', /stack.svg/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  expect(errors).toEqual([])
})

test('keyboard search, filters, layout and details survive navigation', async ({ page }) => {
  await page.goto('/')
  const search = page.getByRole('searchbox')
  await expect(search).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to content')).toBeFocused()
  await page.keyboard.press('/')
  await expect(search).toBeFocused()
  await page.keyboard.type('typescript')
  await expect(search).toHaveValue('typescript')
  await page.getByLabel('All categories').selectOption('Networking')
  await page.getByLabel('All statuses').selectOption('Available')
  await page.getByRole('button', { name: 'List view' }).click()
  await page.reload()
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Network Toolkit' }).click()
  await expect(page.getByRole('heading', { name: 'Technical concepts' })).toBeVisible()
  await expect(page.getByText('Launch application')).toHaveCount(1)
  await page.getByText('Back to projects').click()
  await expect(search).toHaveValue('typescript')
  await page.getByText('Clear filters').click()
  await expect(page.getByRole('article')).toHaveCount(16)
  await page.getByRole('button', { name: 'Grid view' }).click()
  await expect(page).toHaveURL('/')
})

test('empty results offer a working reset', async ({ page }) => {
  await page.goto('/?q=unknown-project-999')
  await expect(page.getByText('No matching projects')).toBeVisible()
  await page.getByText('Show all projects').click()
  await expect(page.getByRole('article')).toHaveCount(16)
  await page.getByLabel('All statuses').selectOption('Available')
  await expect(page.getByRole('article')).toHaveCount(4)
  await page.getByLabel('All categories').selectOption('Databases')
  await expect(page.getByText('No matching projects')).toBeVisible()
})

test('direct links, roadmap, about and platform launch work', async ({ page }) => {
  await page.goto('/projects/developer-toolkit')
  await expect(page.getByRole('heading', { name: 'Developer Toolkit' })).toBeVisible()
  await page.getByRole('navigation').getByText('Roadmap').click()
  await expect(page.getByRole('listitem')).toHaveCount(17)
  await page.getByRole('list').getByText('Platform Foundation', { exact: false }).click()
  await page.getByText('Documentation').click()
  await expect(page.getByRole('heading', { name: 'About TheDigiBlue Labs' })).toBeVisible()
  await page.getByText('Platform engineering notes').click()
  await page.getByText('Launch application').click()
  await expect(page).toHaveURL('/')
})

test('recovers from invalid slugs and unknown routes', async ({ page }) => {
  for (const path of ['/projects/unknown', '/missing']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await page.getByText('Browse projects').click()
    await expect(page.getByRole('searchbox')).toBeVisible()
  }
})

test('retains the chosen theme and works with storage blocked', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Switch to light mode').click()
  await page.reload()
  await page.getByLabel('Switch to dark mode').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new Error('Storage disabled') },
  }))
  await page.reload()
  await page.getByLabel('Switch to light mode').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})
