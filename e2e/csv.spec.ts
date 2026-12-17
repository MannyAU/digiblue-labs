import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

function upload(page: Page, side: 'Original' | 'Updated', csv: string) {
  return page.getByLabel(side + ' CSV', { exact: true }).setInputFiles({
    name: side + '.csv', mimeType: 'text/csv', buffer: Buffer.from(csv),
  })
}

async function run(page: Page, key = 'id') {
  await page.getByLabel('Unique identifier').selectOption(key)
  await page.getByRole('button', { name: 'Compare files' }).click()
}

async function download(page: Page, button: string, filename: string) {
  const event = page.waitForEvent('download')
  await page.getByRole('button', { name: button, exact: true }).click()
  const file = await event
  expect(file.suggestedFilename()).toBe(filename)
  return readFile(await file.path(), 'utf8')
}

test('launches the sample, filters by change and exports the full comparison', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('article').filter({ hasText: 'CSV Comparison Tool' }).getByText('Launch application').click()
  await expect(page).toHaveURL('/csv')
  await expect(page.getByRole('button', { name: 'Compare files' })).toBeDisabled()
  await page.getByRole('button', { name: 'Try sample data' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Differences' })).toBeFocused()
  await expect(page.getByText('4 rows changed · 2 unchanged')).toBeVisible()
  await expect(page.getByText('Fictional stationery stock')).toBeVisible()
  const records = page.locator('.csv-record')
  await expect(records).toHaveCount(4)
  await page.getByRole('button', { name: 'Modified 2' }).click()
  await expect(records).toHaveCount(2)
  await expect(records.last().locator('dt')).toHaveText(['Stock', 'Price'])
  await expect(records.last().locator('bdi')).toHaveText(['ST-004', '35', '40', '16.50', '17.00'])
  const csv = await download(page, 'Export all changes', 'differences.csv')
  expect(csv.trimEnd().split('\r\n')).toHaveLength(5)
  expect(csv).toContain('"Added","ST-006"')
  expect(csv).toContain('"Removed","ST-003","Desk tray, blue"')
  expect(csv).not.toContain('ST-005')
  expect(await download(page, 'original.csv', 'original.csv')).toContain('ST-003')
  expect(await download(page, 'updated.csv', 'updated.csv')).toContain('ST-006')
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(records).toHaveCount(0)
  await expect(page.getByLabel('Unique identifier')).toBeDisabled()
  await page.getByText('Project notes').click()
  await expect(page).toHaveURL('/projects/csv-comparison-tool')
  await page.getByText('Launch application').click()
  await expect(page.getByText('Try sample data')).toBeVisible()
})

test('reads files locally, preserves text and never treats CSV values as markup', async ({ page }) => {
  await page.goto('/csv')
  await page.getByText('Try sample data').waitFor()
  const requests: string[] = []
  page.on('request', request => {
    if (['xhr', 'fetch', 'ping', 'document'].includes(request.resourceType())) requests.push(request.url())
  })
  await upload(page, 'Original', 'note,id\r\n"<b>fictional-test</b>",001\r\n"hi",002')
  await upload(page, 'Updated', 'id,note\n002,hi\n001,"=1+1"')
  await run(page)
  await expect(page.getByText('<b>fictional-test</b>')).toBeVisible()
  await expect(page.locator('.csv-record b')).toHaveCount(0)
  await expect(page.getByText('1 row changed · 1 unchanged')).toBeVisible()
  const csv = await download(page, 'Export all changes', 'differences.csv')
  expect(csv).toContain('"Modified","001","<b>fictional-test</b>","\'=1+1"')
  await expect(page).toHaveURL('/csv')
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain('fictional-test')
  expect(requests).toEqual([])
  await page.getByLabel('Unique identifier').selectOption('note')
  await expect(page.getByRole('button', { name: 'Export all changes' })).toHaveCount(0)
  await page.reload()
  await expect(page.getByLabel('Unique identifier')).toBeDisabled()
})

test('recovers from bad CSV, incompatible headers, duplicate keys and blank keys', async ({ page }) => {
  await page.goto('/csv')
  const alert = page.getByRole('alert')
  await upload(page, 'Original', 'id,label\n1,a\n2,b')
  await upload(page, 'Updated', 'id,label\n1,"unclosed')
  await expect(alert).toContainText('closing quote')
  await upload(page, 'Updated', 'id,name\n1,a')
  await expect(alert).toContainText('column names differ')
  await upload(page, 'Updated', 'id,label\n1,a\n1,b')
  await run(page)
  await expect(alert).toContainText('duplicate identifier')
  await run(page, 'label')
  await expect(page.getByText('1 row changed · 1 unchanged')).toBeVisible()
  await upload(page, 'Updated', 'id,label\n,a')
  await expect(page.getByRole('heading', { name: 'Differences' })).toHaveCount(0)
  await run(page)
  await expect(alert).toContainText('blank identifier')
  await upload(page, 'Updated', 'label,id\nb,2\na,1')
  await run(page)
  await expect(page.getByText('No differences found')).toBeVisible()
  await expect(alert).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Export all changes' })).toHaveCount(0)
})

test('paginates a narrow light layout and handles empty filters', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/csv')
  await page.getByLabel('Switch to light mode').click()
  const rows = Array.from({ length: 21 }, (_, i) => 'ID-' + i + ',' + 'x'.repeat(100))
  await upload(page, 'Original', 'id,label')
  await upload(page, 'Updated', ['id,label', ...rows].join('\n'))
  await run(page)
  await expect(page.locator('.csv-record')).toHaveCount(20)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.locator('.csv-record')).toHaveCount(1)
  await expect(page.getByText('21–21 of 21')).toBeVisible()
  await page.getByRole('button', { name: 'Removed 0' }).click()
  await expect(page.getByText('No removed rows.')).toBeVisible()
  await page.getByRole('button', { name: 'Added 21' }).click()
  await expect(page.getByText('1–20 of 21')).toBeVisible()
})

test('ignores late file reads after reset', async ({ page }) => {
  await page.addInitScript(() => {
    const read = File.prototype.arrayBuffer
    File.prototype.arrayBuffer = async function () {
      await new Promise(resolve => window.addEventListener('resume-read', resolve, { once: true }))
      return read.call(this)
    }
  })
  await page.goto('/csv')
  await upload(page, 'Original', 'id,label\n1,old')
  await expect(page.getByText('Reading original file…')).toBeVisible()
  await page.getByRole('button', { name: 'Reset' }).click()
  await page.getByText('Try sample data').click()
  await page.evaluate(() => window.dispatchEvent(new Event('resume-read')))
  await expect(page.getByText('5 rows · 4 columns')).toHaveCount(2)
  await expect(page.getByText('4 rows changed · 2 unchanged')).toBeVisible()
})
