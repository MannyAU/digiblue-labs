import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useParams } from 'react-router'
import {
  ArrowLeftRight, BookOpen, Braces, Check, ChevronLeft, CircleAlert, CircleCheck,
  Clock3, Copy, FileCode2, Fingerprint, Link2, LockKeyhole, Play, Regex,
  RotateCcw, SquareTerminal, Trash2,
} from 'lucide-react'
import { convertText, formatJson, generateIds, parseTimestamp, parseUtc, type Codec, type Unit } from './conversions'
import type { testPattern } from './match'
import './toolkit.css'

const tools = [
  { id: 'json', name: 'JSON formatter', icon: Braces, hint: 'Validate, indent or minify JSON without changing the values.' },
  { id: 'base64', name: 'Base64', icon: FileCode2, hint: 'Convert between UTF-8 text and standard Base64. Encoding does not encrypt your data.' },
  { id: 'uuid', name: 'UUID generator', icon: Fingerprint, hint: 'Generate random version 4 UUIDs using the Web Crypto API.' },
  { id: 'url', name: 'URL encoder', icon: Link2, hint: 'Encode or decode a single URL component, such as a query value. Spaces use %20.' },
  { id: 'regex', name: 'Regex tester', icon: Regex, hint: 'Test JavaScript expressions and see each match with its zero-based position.' },
  { id: 'timestamp', name: 'Unix timestamp', icon: Clock3, hint: 'Convert between Unix time and a UTC date. Local time follows your device settings.' },
]

export function Toolkit() {
  const { tool } = useParams()
  const current = tools.find(item => item.id === tool)
  return (
    <section className="wrap toolkit">
      <Link to="/" className="back"><ChevronLeft size={17} />Back to projects</Link>
      <div className="tool-title">
        <span className="project-icon" data-accent="blue"><SquareTerminal size={27} /></span>
        <h1>Developer Toolkit</h1>
        <Link to="/projects/developer-toolkit"><BookOpen size={17} />Project notes</Link>
      </div>
      <div className="tool-layout">
        <aside>
          <div className="tool-menu" role="navigation" aria-label="Developer tools">
            {tools.map(({ id, name, icon: Icon }) => (
              <NavLink key={id} to={'/tools/' + id}><Icon size={19} />{name}</NavLink>
            ))}
          </div>
          <p className="privacy"><LockKeyhole size={16} />Runs in your browser</p>
        </aside>
        {current ? (
          <section key={tool} className="workbench panel" aria-labelledby="tool-heading">
            <h2 id="tool-heading">{current.name}</h2>
            <p className="tool-hint">{current.hint}</p>
            {tool === 'json' && <TextTool kind="json" />}
            {(tool === 'base64' || tool === 'url') && <TextTool kind={tool} />}
            {tool === 'uuid' && <UuidTool />}
            {tool === 'regex' && <RegexTool />}
            {tool === 'timestamp' && <TimestampTool />}
          </section>
        ) : (
          <section className="empty panel"><h2>Tool not found</h2><Link className="button" to="/tools/json">Open JSON formatter</Link></section>
        )}
      </div>
    </section>
  )
}

function Feedback({ error, children }: { error: string; children?: ReactNode }) {
  if (error) return <p className="feedback error" role="alert"><CircleAlert size={17} />{error}</p>
  return <p className="feedback" role="status">{children && <CircleCheck size={17} />}{children}</p>
}

function CopyButton({ value }: { value: string }) {
  const [label, setLabel] = useState('Copy')
  useEffect(() => {
    if (label === 'Copy') return
    const timeout = window.setTimeout(() => setLabel('Copy'), 2500)
    return () => clearTimeout(timeout)
  }, [label])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setLabel('Copied')
    } catch {
      setLabel('Select and copy manually')
    }
  }
  return (
    <button disabled={!value} onClick={copy} aria-live="polite">
      {label === 'Copied' ? <Check size={15} /> : <Copy size={15} />}{label}
    </button>
  )
}

function Editor({ value, change, label = 'Input', placeholder, example }: {
  value: string; change: (text: string) => void; label?: string; placeholder: string; example?: string
}) {
  return (
    <div className="editor">
      <div className="editor-bar">
        <label htmlFor="tool-input">{label}</label>
        {example && <button onClick={() => change(example)}><RotateCcw size={14} />Example</button>}
        <button aria-label="Clear input" title="Clear input" onClick={() => change('')}><Trash2 size={16} /></button>
      </div>
      <textarea id="tool-input" value={value} placeholder={placeholder} spellCheck={false} autoComplete="off"
        autoCapitalize="off" autoCorrect="off" onChange={event => change(event.target.value)} />
    </div>
  )
}

function JsonText({ value }: { value: string }) {
  if (value.length > 12_000) return value
  const parts = value.split(/("(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/g)
  return parts.map((token, index) => {
    if (index % 2 === 0) return token
    const type = token[0] !== '"' ? 'literal' : parts[index + 1]?.startsWith(':') ? 'key' : 'string'
    return <span key={index} className={'json-' + type}>{token}</span>
  })
}

function Output({ value, label = 'Output', json, placeholder = 'Your result will appear here.' }: {
  value: string; label?: string; json?: boolean; placeholder?: string
}) {
  return (
    <div className="editor output">
      <div className="editor-bar"><span>{label}</span><CopyButton key={value} value={value} /></div>
      <pre tabIndex={0} aria-label={label}>{value ? (json ? <JsonText value={value} /> : value) : <span className="placeholder">{placeholder}</span>}</pre>
    </div>
  )
}

const samples = {
  json: '{"project":"TheDigiBlue Labs","milestone":"M01","tools":["JSON","Base64","UUID"],"local":true}',
  base64: 'Hello, TheDigiBlue Labs! 👋',
  url: 'coffee & tea / 50%',
}

function TextTool({ kind }: { kind: 'json' | Codec }) {
  const example = samples[kind]
  const json = kind === 'json'
  const [input, setInput] = useState(example)
  const [indent, setIndent] = useState(2)
  const [decode, setDecode] = useState(false)
  const [output, setOutput] = useState(() => json ? formatJson(example) : convertText(example, kind, false))
  const [error, setError] = useState('')
  function change(text: string) {
    setInput(text)
    setOutput('')
    setError('')
  }
  function run(spaces: number) {
    try {
      setOutput(json ? formatJson(input, spaces) : convertText(input, kind, decode))
      setError('')
    } catch (e) {
      setOutput('')
      setError((e as Error).message)
    }
  }
  const plain = kind === 'url' ? 'URL component' : 'Plain text'
  const coded = kind === 'url' ? 'Encoded text' : 'Base64'
  return (
    <>
      <div className="tool-controls">
        {json ? <>
          <button className="primary" onClick={() => run(indent)}><Braces size={17} />Format JSON</button>
          <button onClick={() => run(0)}>Minify</button>
          <select aria-label="Indentation" value={indent} onChange={event => {
            const spaces = Number(event.target.value)
            setIndent(spaces)
            if (input) run(spaces)
          }}>
            <option value={2}>2 spaces</option><option value={4}>4 spaces</option>
          </select>
        </> : <>
          <button className="primary" onClick={() => run(0)}>{decode ? 'Decode' : 'Encode'}</button>
          <button onClick={() => {
            change(output || input)
            setDecode(!decode)
          }}><ArrowLeftRight size={16} />Switch to {decode ? 'encode' : 'decode'}</button>
        </>}
      </div>
      <Feedback error={error}>{output && (json ? 'Valid JSON' : decode ? 'Decoded successfully' : 'Encoded successfully')}</Feedback>
      <div className="editors">
        <Editor value={input} change={change} label={json ? 'Input' : decode ? coded : plain}
          placeholder={json ? 'Paste JSON here…' : 'Enter text here…'}
          example={!json && decode ? convertText(example, kind, false) : example} />
        <Output value={output} label={json ? 'Output' : decode ? plain : coded} json={json} />
      </div>
    </>
  )
}

function UuidTool() {
  const [count, setCount] = useState('1')
  const [ids, setIds] = useState('')
  const [error, setError] = useState('')
  function generate() {
    try {
      setIds(generateIds(count))
      setError('')
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <>
      <div className="tool-controls">
        <label>Quantity<input type="number" min="1" max="100" value={count} onChange={event => {
          setCount(event.target.value)
          setIds('')
          setError('')
        }} /></label>
        <button className="primary" onClick={generate}><Fingerprint size={17} />Generate UUIDs</button>
      </div>
      <Feedback error={error}>{ids && `Generated ${Number(count)} UUID${Number(count) === 1 ? '' : 's'}`}</Feedback>
      <Output label="UUIDs" value={ids} placeholder="Generate up to 100 UUIDs at a time." />
    </>
  )
}

function RegexTool() {
  const [pattern, setPattern] = useState('LAB-\\d+')
  const [flags, setFlags] = useState('g')
  const [text, setText] = useState('LAB-104, LAB-287, lab-391')
  const [result, setResult] = useState<ReturnType<typeof testPattern>>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const cancel = useRef<(() => void) | undefined>(undefined)
  useEffect(() => () => cancel.current?.(), [])
  function reset() {
    cancel.current?.()
    setBusy(false)
    setResult(undefined)
    setError('')
  }
  function run() {
    reset()
    setBusy(true)
    try {
      const worker = new Worker(new URL('./regex.worker.ts', import.meta.url), { type: 'module' })
      const timer = window.setTimeout(() => finish('Time limit reached. Try a simpler pattern or shorter text.'), 1000)
      const stop = () => {
        worker.terminate()
        clearTimeout(timer)
        cancel.current = undefined
      }
      cancel.current = stop
      function finish(message = '', matches?: ReturnType<typeof testPattern>) {
        if (cancel.current !== stop) return
        reset()
        setError(message)
        setResult(matches)
      }
      worker.onmessage = ({ data }) => finish(data.error, data.result)
      worker.onerror = () => finish('The pattern could not be tested. Try a smaller expression.')
      worker.postMessage({ pattern, flags, text })
    } catch {
      reset()
      setError('The browser could not start a local worker.')
    }
  }
  return (
    <>
      <div className="tool-controls pattern">
        <label>Pattern<input value={pattern} spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" placeholder="Expression without slashes" onChange={e => { reset(); setPattern(e.target.value) }} /></label>
        <label>Flags<input value={flags} spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" onChange={e => { reset(); setFlags(e.target.value) }} /></label>
        <button className="primary" disabled={busy} onClick={run}><Play size={16} />{busy ? 'Testing…' : 'Test pattern'}</button>
      </div>
      <Feedback error={error}>{result && (result.truncated ? 'Showing the first 100 matches' : `${result.count} match${result.count === 1 ? '' : 'es'}`)}</Feedback>
      <div className="editors">
        <Editor value={text} change={value => { reset(); setText(value) }} label="Test text" placeholder="Enter text to test…" />
        <Output label="Matches" value={result?.text ?? ''} placeholder={result ? 'No matches found.' : 'Test the pattern to see matches.'} />
      </div>
      <p className="tool-hint">Use g for all matches, i to ignore case and m for multiline anchors. Also supports s, u and y.</p>
    </>
  )
}

function TimestampTool() {
  const [unit, setUnit] = useState<Unit>('seconds')
  const [raw, setRaw] = useState('')
  const [utc, setUtc] = useState('')
  const [date, setDate] = useState<Date>()
  const [error, setError] = useState('')
  function clearResult() {
    setError('')
    setDate(undefined)
  }
  function convert(source: 'now' | 'date' | 'unix') {
    try {
      const value = source === 'now' ? new Date() : source === 'date' ? parseUtc(utc) : parseTimestamp(raw, unit)
      const ms = value.getTime()
      const nextUnit = ms % 1000 ? 'milliseconds' : unit
      setUnit(nextUnit)
      setRaw(String(nextUnit === 'milliseconds' ? ms : ms / 1000))
      const iso = value.toISOString()
      const year = value.getUTCFullYear()
      setUtc(year >= 1 && year <= 9999 ? iso.slice(0, -1) : '')
      setDate(value)
      setError('')
    } catch (e) {
      setError((e as Error).message)
      setDate(undefined)
    }
  }
  return (
    <>
      <div className="tool-controls times">
        <label>Unix timestamp<input autoComplete="off" spellCheck={false} placeholder="e.g. 1704067200" value={raw} onChange={e => { clearResult(); setRaw(e.target.value); setUtc('') }} /></label>
        <select aria-label="Timestamp unit" value={unit} onChange={e => { clearResult(); setUnit(e.target.value as Unit); setUtc('') }}>
          <option value="seconds">Seconds</option><option value="milliseconds">Milliseconds</option>
        </select>
        <button className="primary" onClick={() => convert('unix')}>Convert to date</button>
        <button onClick={() => convert('now')}>Use now</button>
      </div>
      <div className="tool-controls times">
        <label>Date and time (UTC)<input type="datetime-local" step="0.001" value={utc} onChange={e => { clearResult(); setUtc(e.target.value); setRaw('') }} /></label>
        <button className="primary" onClick={() => convert('date')}>Convert to Unix</button>
      </div>
      <Feedback error={error}>{date && 'Converted successfully'}</Feedback>
      {date && <dl className="time-results">
        {[
          ['UTC', date.toISOString()],
          ['Local time', date.toString()],
          ['Unix seconds', String(date.getTime() / 1000)],
          ['Unix milliseconds', String(date.getTime())],
        ].map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd><CopyButton key={value} value={value!} /></div>
        ))}
      </dl>}
    </>
  )
}
