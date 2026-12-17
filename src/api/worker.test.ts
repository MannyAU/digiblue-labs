import { expect, it, vi } from 'vitest'
import worker from './worker'

const base = 'https://labs.example'
const input = { name: 'Café notebook', priceCents: 950, inStock: false }
const allow = { PRODUCTS_LIMIT: { limit: async () => ({ success: true }) } }
function call(path = '', method = 'GET', body?: unknown, state?: string, headers: Record<string, string> = {}) {
  return worker.fetch(new Request(base + '/api/products' + path, {
    method, body: body === undefined ? undefined : JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(state ? { 'X-Demo-State': state } : {}), ...headers },
  }), allow)
}
function state(response: Response) {
  return response.headers.get('X-Demo-State')!
}

it('lists stable pages with totals, including an empty page', async () => {
  const first = await call()
  expect(first.headers.get('Cache-Control')).toContain('no-store')
  expect(first.headers.get('X-Content-Type-Options')).toBe('nosniff')
  expect(first.headers.has('Access-Control-Allow-Origin')).toBe(false)
  expect(await first.json()).toMatchObject({ page: 1, limit: 3, pages: 2, total: 6 })
  expect(await (await call('?page=2&limit=4')).json()).toMatchObject({ items: [{ id: 5 }, { id: 6 }] })
  expect(await (await call('?page=3')).json()).toMatchObject({ items: [] })
})

it('creates, reads, patches and deletes without changing other clients or earlier snapshots', async () => {
  const created = await call('', 'POST', input)
  expect(created.status).toBe(201)
  expect(created.headers.get('Location')).toBe('/api/products/7')
  expect(await created.json()).toEqual({ id: 7, ...input })
  const edited = await call('/7', 'PATCH', { priceCents: 0, inStock: true }, state(created))
  expect(edited.status).toBe(200)
  expect(await (await call('/7', 'GET', undefined, state(edited))).json()).toEqual({
    id: 7, name: input.name, priceCents: 0, inStock: true,
  })
  const deleted = await call('/7', 'DELETE', undefined, state(edited))
  expect(deleted.status).toBe(204)
  expect(await deleted.text()).toBe('')
  expect((await call('/7', 'GET', undefined, state(deleted))).status).toBe(404)
  expect((await call('/7')).status).toBe(404)
  expect(await (await call('/7', 'GET', undefined, state(created))).json()).toEqual({ id: 7, ...input })
})

it('treats empty snapshots as empty collections', async () => {
  let current
  for (let i = 1; i <= 6; i++) current = state(await call('/' + i, 'DELETE', undefined, current))
  expect(await (await call('', 'GET', undefined, current)).json()).toMatchObject({ items: [], pages: 0, total: 0 })
  expect((await call('', 'POST', input, current)).status).toBe(201)
})

it('caps the sample even with large Unicode fields', async () => {
  let current
  for (let i = 0; i < 6; i++) {
    const response = await call('', 'POST', { ...input, name: '📚'.repeat(50) }, current)
    expect(response.status).toBe(201)
    current = state(response)
  }
  expect((await call('', 'POST', input, current)).status).toBe(409)
})

it('rejects unsupported methods and invalid paths and never forwards requests', async () => {
  const fetchSpy = vi.spyOn(globalThis, 'fetch')
  try {
    expect((await call('/0')).status).toBe(400)
    expect((await call('/1/more')).status).toBe(404)
    expect((await call('/999')).status).toBe(404)
    expect((await call('/1', 'PUT')).headers.get('Allow')).toBe('GET, PATCH, DELETE')
    expect((await call('', 'DELETE')).status).toBe(405)
    for (const query of ['?url=https://example.com', '?page=0', '?page=1&page=2', '?limit=11', '?limit=1.5', '?page=101', '?limit=']) {
      expect((await call(query)).status).toBe(400)
    }
    expect((await call('/1?page=1')).status).toBe(400)
    expect(fetchSpy).not.toHaveBeenCalled()
  } finally { fetchSpy.mockRestore() }
})

it('rejects cross-origin requests and validates every state header', async () => {
  expect((await call('', 'POST', input, undefined, { Origin: 'https://other.example' })).status).toBe(403)
  expect((await call('', 'GET', undefined, undefined, { 'Sec-Fetch-Site': 'cross-site' })).status).toBe(403)
  const row = { id: 1, ...input, name: 'Test' }
  for (const bad of ['*', 'a'.repeat(5001), btoa('{}'), btoa('[null]'), btoa(JSON.stringify([row, row])),
    btoa(JSON.stringify([{ ...row, id: -1 }])), btoa(JSON.stringify([{ ...row, inStock: 'true' }]))]) {
    const response = await call('', 'GET', undefined, bad)
    expect(response.status).toBe(400)
    expect(await response.json()).toHaveProperty('error')
  }
})

it('rejects invalid fields, including unknown keys and empty patches', async () => {
  for (const invalid of [null, [], {}, 1, 'text', { id: 2 }, { name: '  ' }, { name: 'bad\nname' },
    { name: 'x'.repeat(51) }, { priceCents: -1 }, { priceCents: 1.5 }, { priceCents: 10000000 },
    { inStock: 'yes' }, { ...input, other: true }]) {
    expect((await call('/1', 'PATCH', invalid)).status).toBe(422)
  }
  expect((await call('', 'POST', { name: 'Incomplete' })).status).toBe(422)
  expect((await call('', 'POST', input, undefined, { 'Content-Type': 'text/plain' })).status).toBe(415)
})

it('bounds the actual byte stream and rejects malformed UTF-8 and JSON', async () => {
  for (const [body, status] of [['{"oops"', 400], [new Uint8Array([255]), 400], ['é'.repeat(1025), 413]] as const) {
    const req = new Request(base + '/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
    expect((await worker.fetch(req, allow)).status).toBe(status)
  }
})

it('returns a retry interval when throttled and keeps internal errors private', async () => {
  const req = new Request(base + '/api/products')
  const denied = await worker.fetch(req, { PRODUCTS_LIMIT: { limit: async () => ({ success: false }) } })
  expect(denied.status).toBe(429)
  expect(denied.headers.get('Retry-After')).toBe('60')
  const failed = await worker.fetch(req, { PRODUCTS_LIMIT: { limit: async () => { throw new Error('private detail') } } })
  expect(failed.status).toBe(500)
  expect(await failed.text()).not.toContain('private detail')
})
