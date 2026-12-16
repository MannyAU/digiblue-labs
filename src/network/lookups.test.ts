import { afterEach, expect, it, vi } from 'vitest'
import { lookupDns, lookupIp, publicName } from './lookups'

const signal = new AbortController().signal
const dns = () => lookupDns('Example.COM.', 'A', signal)
const ip = () => lookupIp('1.1.1.1', signal)
afterEach(() => vi.unstubAllGlobals())

it('rejects malformed or local names before making any request', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  for (const name of ['localhost', 'router.local', 'office.internal', '0.0.0.0', 'a.0xff', 'a..b',
    'https://example.com', 'name.com:53', 'name.com?q', '-a.com', 'a-.com', 'x'.repeat(64) + '.com']) {
    expect(() => publicName(name)).toThrow()
  }
  await expect(lookupDns('foo.lan', 'A', signal)).rejects.toThrow()
  await expect(lookupIp('::1', signal)).rejects.toThrow()
  expect(await lookupIp('192.168.1.1', signal)).toMatchObject({ rows: [['Address type', 'Private network'], ['Address block', '192.168.0.0/16']] })
  expect(fetch).not.toHaveBeenCalled()
})

it('uses the fixed Google endpoint without credentials and filters by requested type', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ Status: 0, Answer: [
    { type: 5, data: 'alias.example.com.', TTL: 42 }, { type: 1, data: '192.0.2.1', TTL: 0 },
  ] }))
  vi.stubGlobal('fetch', fetch)
  expect((await dns()).rows).toEqual([['A · TTL 0s', '192.0.2.1']])
  expect(fetch).toHaveBeenCalledExactlyOnceWith(
    new URL('https://dns.google/resolve?name=example.com&type=A&edns_client_subnet=0.0.0.0%2F0'),
    expect.objectContaining({ credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', cache: 'no-store' }),
  )
})

it('distinguishes absent domains, empty answers and incomplete results', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  for (const reply of [{ Status: 3 }, { Status: 0 }, { Status: 2 }, { Status: 0, TC: true }, { Status: 0, Answer: [{}] }]) {
    fetch.mockResolvedValueOnce(Response.json(reply))
  }
  expect((await dns()).title).toBe('Domain not found')
  expect((await dns()).title).toBe('No A records found')
  await expect(dns()).rejects.toThrow(/complete/)
  await expect(dns()).rejects.toThrow(/complete/)
  await expect(dns()).rejects.toThrow(/record/)
})

it('handles synthetic routing results, missing routes and malformed data', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  for (const data of [
    { announced: true, resource: '1.1.1.0/24', asns: [{ asn: 64496, holder: 'Example' }] },
    { announced: false }, { announced: true },
  ]) fetch.mockResolvedValueOnce(Response.json({ status: 'ok', data }))
  expect((await ip()).rows).toContainEqual(['AS64496', 'Example'])
  expect(fetch.mock.calls[0]![0].href).toBe('https://stat.ripe.net/data/prefix-overview/data.json?resource=1.1.1.1')
  expect((await ip()).title).toBe('No announced prefix found')
  await expect(ip()).rejects.toThrow(/Unexpected/)
})

it('fails clearly for rate limits, HTTP errors, invalid JSON, network failure and timeout without retrying', async () => {
  const fetch = vi.fn().mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response('bad JSON'))
    .mockRejectedValue(new Error('unreachable'))
  vi.stubGlobal('fetch', fetch)
  await expect(dns()).rejects.toThrow(/limit/)
  await expect(ip()).rejects.toThrow(/503/)
  await expect(ip()).rejects.toThrow(/Unexpected/)
  await expect(dns()).rejects.toThrow(/reach/)
  const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort())
  try {
    await expect(dns()).rejects.toThrow(/timed out/)
    expect(timeout).toHaveBeenCalledWith(8000)
  } finally {
    timeout.mockRestore()
  }
  expect(fetch).toHaveBeenCalledTimes(5)
})
