import { expect, test } from '@playwright/test'

const google = 'https://dns.google/resolve**'
const ripe = 'https://stat.ripe.net/data/prefix-overview/data.json**'
// All provider replies in this suite are synthetic. Live checks are separate.
const headers = { 'Access-Control-Allow-Origin': '*' }

test('launches the subnet tool, accepts CIDR and dotted masks and updates the bit diagram', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('article').filter({ hasText: 'Network Toolkit' }).getByText('Launch application').click()
  await expect(page).toHaveURL('/network/subnet')
  await expect(page.getByText('192.168.1.0/26')).toBeVisible()
  const address = page.getByLabel('IPv4 address', { exact: true })
  const mask = page.getByLabel('CIDR prefix or mask')
  await address.fill('10.11.12.13/24')
  await expect(mask).toHaveValue('/24')
  await expect(page.getByText('10.11.12.255')).toBeVisible()
  await mask.fill('255.255.255.252')
  await expect(page.getByText('10.11.12.12/30')).toBeVisible()
  await expect(page.getByText('10.11.12.14')).toBeVisible()
  const slider = page.getByRole('slider')
  await slider.press('ArrowRight')
  await expect(page.getByText('1 host bit')).toBeVisible()
  await expect(page.getByText(/RFC 3021/)).toBeVisible()
  await slider.press('End')
  await expect(page.getByText('10.11.12.13/32')).toBeVisible()
  await slider.press('Home')
  await expect(page.getByText('4,294,967,296')).toBeVisible()
  await mask.fill('255.0.255.0')
  await expect(page.getByRole('alert')).toContainText('consecutive')
  await expect(slider).toHaveCount(0)
  await address.clear()
  await expect(page.getByRole('status')).toContainText('Enter both')
  await page.getByText('Reset').click()
  await address.clear()
  await address.pressSequentially('192.0.2.100/27')
  await expect(page.getByText('192.0.2.96/27')).toBeVisible()
  await page.getByText('Project notes').click()
  await expect(page).toHaveURL('/projects/network-toolkit')
})

test('submits one explicit DNS question and renders untrusted records as text', async ({ page }) => {
  const requests: URL[] = []
  await page.route(google, route => {
    requests.push(new URL(route.request().url()))
    return route.fulfill({ headers, json: { Status: 0, Answer: [{ type: 16, TTL: 42, data: '<b>example</b>' }] } })
  })
  const response = await page.goto('/network/dns')
  expect(response?.headers()['content-security-policy']).toContain("connect-src 'self' https://dns.google/resolve https://stat.ripe.net/data/prefix-overview/data.json")
  const submit = page.getByRole('button', { name: 'Look up' })
  await expect(submit).toBeDisabled()
  const input = page.getByLabel('Public domain')
  await input.fill('router.local')
  await submit.click()
  await expect(page.getByRole('alert')).toContainText('public domain')
  await input.fill('EXAMPLE.com.')
  await page.getByLabel('Record type').selectOption('TXT')
  expect(requests).toHaveLength(0)
  await input.press('Enter')
  await expect(page.getByText('<b>example</b>')).toBeVisible()
  await expect(page.getByText('TXT · TTL 42s')).toBeVisible()
  expect(requests).toHaveLength(1)
  expect(requests[0]!.searchParams.get('type')).toBe('TXT')
  expect(requests[0]!.searchParams.get('name')).toBe('example.com')
  await expect(page).toHaveURL('/network/dns')
})

test('clears pending DNS results on edits, explains empty answers and recovers after a rate limit', async ({ page }) => {
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  await page.route(google, async route => {
    const type = new URL(route.request().url()).searchParams.get('type')
    if (type === 'A') {
      await gate
      return route.fulfill({ headers, json: { Status: 3 } })
    }
    if (type === 'MX') return route.fulfill({ headers, status: 429 })
    return route.fulfill({ headers, json: { Status: 0 } })
  })
  await page.goto('/network/dns')
  const button = page.getByRole('button', { name: 'Look up' })
  const type = page.getByLabel('Record type')
  await page.getByLabel('Public domain').fill('example.com')
  const started = page.waitForRequest(google)
  await button.click()
  await started
  await expect(button).toBeDisabled()
  await expect(page.getByText('Looking up records…')).toBeVisible()
  await type.selectOption('MX')
  release()
  await expect(page.getByText('Looking up records…')).toHaveCount(0)
  await button.click()
  await expect(page.getByRole('alert')).toContainText('limit')
  await type.selectOption('AAAA')
  await button.click()
  await expect(page.getByText('No AAAA records found')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.getByText('Domain not found')).toHaveCount(0)
})

test('keeps private IPs local and presents public routing data on request', async ({ page }) => {
  const requests: string[] = []
  await page.route(ripe, route => {
    requests.push(route.request().url())
    return route.fulfill({ headers, json: { status: 'ok', data: {
      announced: true, resource: '1.1.1.0/24', asns: [{ asn: 64496, holder: 'Example network' }],
    } } })
  })
  await page.goto('/network/ip')
  const address = page.getByLabel('IPv4 address')
  const submit = page.getByRole('button', { name: 'Look up' })
  await address.fill('10.0.0.42')
  await submit.click()
  await expect(page.getByText('Private network')).toBeVisible()
  await address.fill('1.1.1.1')
  await expect(page.getByText('Private network')).toHaveCount(0)
  expect(requests).toHaveLength(0)
  await submit.click()
  await expect(page.getByText('AS64496')).toBeVisible()
  await expect(page.getByText('1.1.1.0/24')).toBeVisible()
  expect(requests).toEqual(['https://stat.ripe.net/data/prefix-overview/data.json?resource=1.1.1.1'])
  await expect(page).toHaveURL('/network/ip')
})

test('recovers unknown tools and fits the narrow light layout', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/network/unknown')
  await page.getByText('Open Subnet calculator').click()
  await page.getByLabel('Switch to light mode').click()
  await page.getByRole('slider').press('Home')
  for (const tool of ['Subnet calculator', 'DNS lookup', 'IP information']) {
    await page.getByRole('link', { name: tool }).click()
    await expect(page.getByRole('heading', { name: tool })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  }
})
