interface Product {
  id: number
  name: string
  priceCents: number
  inStock: boolean
}

const sample: Product[] = [
  { id: 1, name: 'Grid notebook', priceCents: 950, inStock: true },
  { id: 2, name: 'Fineliner set', priceCents: 1400, inStock: true },
  { id: 3, name: 'Desk tray', priceCents: 2200, inStock: false },
  { id: 4, name: 'A5 sketchbook', priceCents: 1650, inStock: true },
  { id: 5, name: 'Brass ruler', priceCents: 1100, inStock: false },
  { id: 6, name: 'Canvas pencil case', priceCents: 1950, inStock: true },
]

const maxProducts = 12
const maxBody = 2048
const maxId = 999999
const stateHeader = 'X-Demo-State'

class ApiError extends Error {
  readonly status: number
  readonly headers: Record<string, string>

  constructor(status: number, message: string, headers: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.headers = headers
  }
}

function reply(status: number, data: unknown, extra: Record<string, string> = {}) {
  const headers = {
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Cross-Origin-Resource-Policy': 'same-origin',
    ...extra,
  }
  if (status === 204) return new Response(null, { status, headers })
  return Response.json(data, { status, headers })
}

function positive(value: string, max: number, label: string) {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > max) {
    throw new ApiError(400, `${label} must be a whole number from 1 to ${max}.`)
  }
  return Number(value)
}

function product(value: unknown, id: number, previous?: Product): Product {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError(422, 'Send a JSON object with product fields.')
  }
  const keys = Object.keys(value)
  if (!keys.length || keys.some(key => !['name', 'priceCents', 'inStock'].includes(key))) {
    throw new ApiError(422, 'Use only name, priceCents and inStock. Include at least one field.')
  }
  const { name, priceCents, inStock } = { ...previous, ...value }
  if (typeof name !== 'string' || !name.trim() || [...name].length > 50 || /[\p{Cc}\p{Cs}]/u.test(name)) {
    throw new ApiError(422, 'name must be 1–50 characters with no control characters or blank names.')
  }
  if (typeof priceCents !== 'number' || !Number.isInteger(priceCents) || priceCents < 0 || priceCents > 9999999) {
    throw new ApiError(422, 'priceCents must be a whole number from 0 to 9999999.')
  }
  if (typeof inStock !== 'boolean') throw new ApiError(422, 'inStock must be true or false.')
  return { id, name: name.trim(), priceCents, inStock }
}

// This is the client's own fictional data, never an identity or an authorisation token.
function snapshot(products: Product[]) {
  const bytes = new TextEncoder().encode(JSON.stringify(products))
  return btoa(String.fromCharCode(...bytes))
}

function restore(encoded: string | null): Product[] {
  if (encoded === null) return sample.map(row => ({ ...row }))
  const invalid = new ApiError(400, 'Invalid X-Demo-State. Reset the sample and try again.')
  if (!encoded || encoded.length > 5000) throw invalid
  try {
    const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0))
    const rows: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    if (!Array.isArray(rows) || rows.length > maxProducts) throw invalid
    const seen = new Set<number>()
    return rows.map(({ id, ...fields }) => {
      if (!Number.isInteger(id) || id < 1 || id > maxId || seen.has(id)) throw invalid
      seen.add(id)
      return product(fields, id)
    })
  } catch {
    throw invalid
  }
}

async function readBody(request: Request): Promise<unknown> {
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
    throw new ApiError(415, 'Set Content-Type to application/json.')
  }
  const tooLarge = new ApiError(413, 'Limit the JSON body to 2,048 bytes.')
  if (Number(request.headers.get('content-length')) > maxBody) throw tooLarge
  const reader = request.body?.getReader()
  const bytes = new Uint8Array(maxBody)
  let length = 0
  while (reader) {
    const { value, done } = await reader.read()
    if (done) break
    length += value.byteLength
    if (length > maxBody) {
      void reader.cancel()
      throw tooLarge
    }
    bytes.set(value, length - value.byteLength)
  }
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length)))
  } catch {
    throw new ApiError(400, 'Send valid UTF-8 JSON. Check quotes, commas and braces.')
  }
}

async function route(request: Request) {
  const { method, headers } = request
  const url = new URL(request.url)
  const origin = headers.get('Origin')
  if ((origin && origin !== url.origin) || headers.get('Sec-Fetch-Site') === 'cross-site') {
    throw new ApiError(403, 'Use the products API from this site.')
  }
  if (url.search.length > 128) throw new ApiError(400, 'Query string too long.')
  const match = /^\/api\/products(?:\/([^/]+))?$/.exec(url.pathname)
  if (!match) throw new ApiError(404, 'Unknown API endpoint.')
  const id = match[1] ? positive(match[1], maxId, 'Product ID') : undefined
  const allowed = id ? ['GET', 'PATCH', 'DELETE'] : ['GET', 'POST']
  if (!allowed.includes(method)) throw new ApiError(405, 'Method not allowed.', { Allow: allowed.join(', ') })
  const params = url.searchParams
  const list = !id && method === 'GET'
  for (const key of params.keys()) {
    if (!list || !['page', 'limit'].includes(key) || params.getAll(key).length !== 1) {
      throw new ApiError(400, 'Only list requests accept page and limit, once each.')
    }
  }
  const products = restore(headers.get(stateHeader))
  if (list) {
    const page = positive(params.get('page') ?? '1', 100, 'page')
    const limit = positive(params.get('limit') ?? '3', 10, 'limit')
    const start = (page - 1) * limit
    return reply(200, {
      items: products.slice(start, start + limit),
      page, limit, total: products.length, pages: Math.ceil(products.length / limit),
    })
  }
  if (method === 'POST') {
    const next = Math.max(0, ...products.map(row => row.id)) + 1
    if (products.length >= maxProducts || next > maxId) throw new ApiError(409, 'Sample full. Delete a product or reset the sample.')
    const created = product(await readBody(request), next)
    products.push(created)
    return reply(201, created, { Location: '/api/products/' + next, [stateHeader]: snapshot(products) })
  }
  const index = products.findIndex(row => row.id === id)
  const found = products[index]
  if (!found) throw new ApiError(404, 'Product not found in this sample.')
  if (method === 'GET') return reply(200, found)
  if (method === 'PATCH') {
    const edited = product(await readBody(request), found.id, found)
    products[index] = edited
    return reply(200, edited, { [stateHeader]: snapshot(products) })
  }
  products.splice(index, 1)
  return reply(204, null, { [stateHeader]: snapshot(products) })
}

interface Bindings {
  PRODUCTS_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

export default {
  async fetch(request: Request, env: Bindings) {
    try {
      const key = request.headers.get('CF-Connecting-IP') ?? 'local'
      const { success } = await env.PRODUCTS_LIMIT.limit({ key })
      if (!success) throw new ApiError(429, 'Too many requests. Wait a minute and retry.', { 'Retry-After': '60' })
      return await route(request)
    } catch (error) {
      if (error instanceof ApiError) return reply(error.status, { error: error.message }, error.headers)
      return reply(500, { error: 'The demonstration API could not complete the request.' })
    }
  },
}
