import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  BookOpen, Boxes, Braces, ChevronLeft, ChevronRight, FileJson, RotateCcw, Send, TimerReset,
} from 'lucide-react'
import { CopyButton, Feedback } from '../toolkit/ToolkitLayout'
import { JsonText } from '../toolkit/JsonText'
import './playground.css'

const operations = [
  { id: 'list', method: 'GET', label: 'List products', hint: 'Read one page of the collection. Try another page or change its size.' },
  { id: 'get', method: 'GET', label: 'Get product', hint: 'Fetch a single product by ID. Try 99 to see a missing product response.' },
  { id: 'create', method: 'POST', label: 'Create product', hint: 'Send a name, a price in whole cents and a stock flag. The API assigns the ID.' },
  { id: 'edit', method: 'PATCH', label: 'Edit product', hint: 'Send just the fields to change. Other product details stay the same.' },
  { id: 'delete', method: 'DELETE', label: 'Delete product', hint: 'Remove one product from your temporary sample. Success returns no body.' },
] as const
type Operation = typeof operations[number]

const examples = {
  create: JSON.stringify({ name: 'Pencil case', priceCents: 1250, inStock: true }, null, 2),
  edit: JSON.stringify({ priceCents: 1150, inStock: false }, null, 2),
}
const statuses: Record<number, string> = {
  200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 403: 'Forbidden',
  404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 413: 'Content Too Large',
  415: 'Unsupported Media Type', 422: 'Unprocessable Content', 429: 'Too Many Requests', 500: 'Internal Server Error',
}

interface Result {
  status: number
  ok: boolean
  duration: number
  body: string
  location: string | null
  pages?: number
}

function endpoint(operation: Operation, id: string, page: string, limit: string) {
  if (operation.id === 'list') return '/api/products?' + new URLSearchParams({ page, limit })
  if (operation.id === 'create') return '/api/products'
  return '/api/products/' + (/^[1-9]\d{0,5}$/.test(id) ? id : '{id}')
}

export function Playground() {
  const [operation, setOperation] = useState<Operation>(operations[0])
  const [id, setId] = useState('1')
  const [page, setPage] = useState('1')
  const [limit, setLimit] = useState('3')
  const [body, setBody] = useState('')
  const [snapshot, setSnapshot] = useState('')
  const [result, setResult] = useState<Result>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef<AbortController | null>(null)
  const responsePanel = useRef<HTMLElement>(null)
  useEffect(() => () => pending.current?.abort(), [])

  const list = operation.id === 'list'
  const needsId = !list && operation.id !== 'create'
  const example = operation.id === 'create' || operation.id === 'edit' ? examples[operation.id] : undefined
  const path = endpoint(operation, id, page, limit)

  function clearResponse() {
    setError('')
    setResult(undefined)
  }

  function choose(next: Operation) {
    clearResponse()
    setOperation(next)
    setBody(next.id === 'create' || next.id === 'edit' ? examples[next.id] : '')
  }

  function reset() {
    setSnapshot('')
    setId('1')
    setPage('1')
    setLimit('3')
    choose(operations[0])
  }

  async function send(nextPage = page) {
    if (pending.current) return
    clearResponse()
    if (needsId && !/^[1-9]\d{0,5}$/.test(id)) {
      setError('Enter a product ID from 1 to 999999.')
      return
    }
    if (list && !/^\d+$/.test(nextPage)) {
      setError('Enter a numeric page.')
      return
    }
    if (list) setPage(nextPage)
    const controller = new AbortController()
    pending.current = controller
    const timer = window.setTimeout(() => controller.abort('timeout'), 8000)
    setBusy(true)
    try {
      const headers = new Headers()
      if (snapshot) headers.set('X-Demo-State', snapshot)
      if (example) headers.set('Content-Type', 'application/json')
      const start = performance.now()
      const response = await fetch(endpoint(operation, id, nextPage, limit), {
        method: operation.method, headers, body: example ? body : undefined,
        mode: 'same-origin', credentials: 'omit', redirect: 'error', signal: controller.signal,
      })
      if (response.status !== 204 && !response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('The API did not return JSON. Check the Worker deployment.')
      }
      const data = response.status === 204 ? null : await response.json()
      const state = response.headers.get('X-Demo-State')
      if (response.ok && operation.method !== 'GET') {
        if (!state) throw new Error('Missing sample data. Reset the sample and retry.')
        setSnapshot(state)
        if (operation.id === 'create') setId(String(data.id))
      }
      setResult({
        status: response.status, ok: response.ok, duration: Math.round(performance.now() - start),
        body: data === null ? '' : JSON.stringify(data, null, 2),
        location: response.headers.get('Location'), pages: list && response.ok ? data.pages : undefined,
      })
      if (window.matchMedia('(max-width: 800px)').matches) responsePanel.current?.scrollIntoView({ block: 'start' })
    } catch (e) {
      if (controller.signal.aborted) {
        if (controller.signal.reason === 'timeout') setError('Request timed out. Check your connection and try again.')
      } else {
        setError(e instanceof Error && e.constructor === Error ? e.message : 'Could not reach the products API. Try again.')
      }
    } finally {
      window.clearTimeout(timer)
      pending.current = null
      setBusy(false)
    }
  }

  return (
    <section className="wrap toolkit api-page">
      <Link to="/" className="back"><ChevronLeft size={17} />Back to projects</Link>
      <div className="tool-title">
        <span className="project-icon" data-accent="orange"><Boxes size={27} /></span>
        <h1>REST API Playground</h1>
        <Link to="/projects/rest-api-playground"><BookOpen size={17} />Project notes</Link>
      </div>

      <div className="api-info">
        <TimerReset size={19} />
        <span><strong>Temporary sample</strong> · Use fictional data only. Changes clear when you leave or reload.</span>
        <button disabled={busy} onClick={reset}><RotateCcw size={15} />Reset sample</button>
      </div>

      <div className="api-methods" role="group" aria-label="Product operations">
        {operations.map(item => (
          <button key={item.id} aria-pressed={operation.id === item.id} disabled={busy}
            onClick={() => { if (operation !== item) choose(item) }}>
            <span className="verb" data-method={item.method}>{item.method}</span>{item.label}
          </button>
        ))}
      </div>

      <div className="api-columns">
        <section className="panel workbench api-request" aria-label="Request">
          <div className="api-heading">
            <h2>Request</h2>
            <a href="/openapi.json" target="_blank" rel="noreferrer"><FileJson size={16} />OpenAPI JSON</a>
          </div>
          <div className="api-path"><span className="verb" data-method={operation.method}>{operation.method}</span><code>{path}</code></div>
          <p className="tool-hint">{operation.hint}</p>
          <form onSubmit={event => { event.preventDefault(); void send() }}>
            {list && <div className="tool-controls">
              <label>Page<input inputMode="numeric" maxLength={32} disabled={busy} value={page} onChange={e => {
                clearResponse()
                setPage(e.target.value)
              }} /></label>
              <label>Rows per page<select disabled={busy} value={limit} onChange={e => {
                clearResponse()
                setLimit(e.target.value)
                setPage('1')
              }}>{Array.from({ length: 10 }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label>
            </div>}
            {needsId && <div className="tool-controls">
              <label>Product ID<input inputMode="numeric" maxLength={32} disabled={busy} value={id} onChange={e => {
                clearResponse()
                setId(e.target.value)
              }} /></label>
            </div>}
            {example && <div className="editor api-body">
              <div className="editor-bar">
                <label htmlFor="request-body">JSON body</label>
                <button type="button" disabled={busy} onClick={() => { clearResponse(); setBody(example) }}><RotateCcw size={14} />Example</button>
              </div>
              <textarea id="request-body" spellCheck={false} autoComplete="off" disabled={busy} value={body}
                maxLength={2048} onChange={event => { clearResponse(); setBody(event.target.value) }} />
            </div>}
            {error && <Feedback error={error} />}
            <button type="submit" className="button" disabled={busy}><Send size={17} />{busy ? 'Sending…' : 'Send request'}</button>
          </form>
        </section>

        <section className="panel workbench api-response" ref={responsePanel} aria-label="Response">
          <div className="api-heading">
            <h2>Response</h2>
            {result && <span className="api-status" role="status" data-ok={result.ok}>
              {result.status} {statuses[result.status]} <small>{result.duration} ms</small>
            </span>}
          </div>
          {!result ? (
            <div className="api-wait" role="status">
              <Braces size={38} />
              <strong>{busy ? 'Waiting for the Worker…' : 'Ready for a request'}</strong>
              <p>{busy ? 'Fetching the response.' : 'Send a request to see its HTTP status, response time and JSON here.'}</p>
            </div>
          ) : <>
            {result.body ? <div className="editor api-output">
              <div className="editor-bar"><span>application/json</span><CopyButton key={result.body} value={result.body} /></div>
              <pre tabIndex={0} aria-label="JSON response"><JsonText value={result.body} /></pre>
            </div> : <p role="status" className="tool-hint">Product deleted. HTTP 204 has no response body.</p>}
            {result.location && <p className="api-location">Location <code>{result.location}</code></p>}
            {result.pages !== undefined && <div className="api-pager">
              <button disabled={Number(page) <= 1} onClick={() => send(String(Number(page) - 1))}><ChevronLeft size={16} />Previous</button>
              <span>{Number(page) > result.pages ? 'No rows on this page' : `Page ${page} of ${result.pages}`}</span>
              <button disabled={Number(page) >= result.pages} onClick={() => send(String(Number(page) + 1))}>Next<ChevronRight size={16} /></button>
            </div>}
          </>}
        </section>
      </div>
      <details className="panel api-guide">
        <summary>How does the products API work?</summary>
        <p>GET reads the six starting products. POST creates a product, PATCH edits selected fields and DELETE removes a product. After creating one, switch to Get product to read its new ID.</p>
        <p>Use a name of 1–50 characters, an integer priceCents from 0 to 9999999 and a boolean inStock. Try a negative price to see a 422 validation error. The sample holds up to 12 products.</p>
        <p>The Worker receives each request. After a change, the browser keeps an encoded copy of your fictional products in memory and sends it back in the X-Demo-State header. Reset sample restores the starting products. No database or account is involved.</p>
      </details>
    </section>
  )
}
