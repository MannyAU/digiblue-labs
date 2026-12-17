import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight, BookOpen, ChevronLeft, ChevronRight, CircleCheck, CircleMinus, CirclePlus,
  Download, FileSpreadsheet, Files, GitCompareArrows, LockKeyhole, Pencil, RotateCcw, Upload,
} from 'lucide-react'
import { Feedback } from '../toolkit/ToolkitLayout'
import { compare, exportCsv, kinds, matchingHeaders, parseCsv, readCsv, type Comparison, type Kind, type Table } from './csv'
import originalSample from './samples/original.csv?raw'
import updatedSample from './samples/updated.csv?raw'
import './csv.css'

type Side = 'Original' | 'Updated'
type Source = { name: string; table?: Table; error?: string; sample?: boolean }
type Sources = Partial<Record<Side, Source>>

function download(name: string, csv: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function FilePicker({ side, source, onFile }: {
  side: Side
  source?: Source
  onFile: (file: File) => void
}) {
  const [over, setOver] = useState(false)
  const table = source?.table
  const Icon = table ? FileSpreadsheet : Upload
  return (
    <div>
      <label className="csv-picker" data-over={over} data-ready={!!table}
        onDragOver={event => { event.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={event => {
          event.preventDefault()
          setOver(false)
          const file = event.dataTransfer.files[0]
          if (file) onFile(file)
        }}>
        <input type="file" accept=".csv,text/csv" aria-label={side + ' CSV'} onChange={event => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) onFile(file)
        }} />
        <span className="csv-side">{side} CSV{source?.sample && ' · Sample'}</span>
        <Icon size={26} />
        <strong>{source?.name ?? 'Drop a CSV file here'}</strong>
        {table && <span>{table.rows.length.toLocaleString('en-AU')} {table.rows.length === 1 ? 'row' : 'rows'} · {table.headers.length} columns</span>}
        <span className="csv-browse">{source ? 'Replace file' : 'Choose file'}</span>
      </label>
      {source?.error && <Feedback error={side + ' file — ' + source.error} />}
      {source && !table && !source.error && <p role="status">Reading {side.toLowerCase()} file…</p>}
    </div>
  )
}

export function CsvComparison() {
  const [sources, setSources] = useState<Sources>({})
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState<Comparison>()
  const versions = useRef({ Original: 0, Updated: 0 })
  const original = sources.Original?.table
  const updated = sources.Updated?.table
  const mismatch = original && updated && !matchingHeaders(original, updated)
  const headers = original && updated && !mismatch ? original.headers : []

  function clearComparison() {
    setKey('')
    setError('')
    setResult(undefined)
  }

  function reset() {
    versions.current.Original++
    versions.current.Updated++
    clearComparison()
    setSources({})
  }

  async function load(side: Side, file: File) {
    const version = ++versions.current[side]
    clearComparison()
    const name = file.name
    setSources(current => ({ ...current, [side]: { name } }))
    let source: Source
    try {
      source = { name, table: await readCsv(file) }
    } catch (e) {
      source = { name, error: e instanceof Error ? e.message : 'Could not read this file.' }
    }
    if (versions.current[side] === version) setSources(current => ({ ...current, [side]: source }))
  }

  function loadExample() {
    reset()
    const before = parseCsv(originalSample)
    const after = parseCsv(updatedSample)
    setSources({
      Original: { name: 'original.csv', table: before, sample: true },
      Updated: { name: 'updated.csv', table: after, sample: true },
    })
    setKey('SKU')
    setResult(compare(before, after, 'SKU'))
  }

  function run() {
    if (!original || !updated) return
    try {
      setError('')
      setResult(compare(original, updated, key))
    } catch (e) {
      setResult(undefined)
      setError(e instanceof Error ? e.message : 'Could not compare these files.')
    }
  }

  return (
    <section className="wrap toolkit csv-page">
      <Link to="/" className="back"><ChevronLeft size={17} />Back to projects</Link>
      <div className="tool-title">
        <span className="project-icon" data-accent="green"><FileSpreadsheet size={27} /></span>
        <h1>CSV Comparison Tool</h1>
        <Link to="/projects/csv-comparison-tool"><BookOpen size={17} />Project notes</Link>
      </div>
      <section className="panel csv-panel" aria-label="Comparison settings">
        <div className="csv-row">
          <div>
            <h2>Compare two files</h2>
            <p>Use UTF-8 CSVs with the same column names. Row and column order can differ.</p>
          </div>
          {sources.Original || sources.Updated
            ? <button className="csv-action" onClick={reset}><RotateCcw size={16} />Reset</button>
            : <button className="csv-action" onClick={loadExample}><Files size={17} />Try sample data</button>}
        </div>
        {sources.Original?.sample && sources.Updated?.sample && <div className="csv-example">
          <span>Fictional stationery stock</span>
          <button onClick={() => download('original.csv', originalSample)}><Download size={15} />original.csv</button>
          <button onClick={() => download('updated.csv', updatedSample)}><Download size={15} />updated.csv</button>
        </div>}
        <div className="csv-files">
          <FilePicker side="Original" source={sources.Original} onFile={file => load('Original', file)} />
          <ArrowRight size={22} />
          <FilePicker side="Updated" source={sources.Updated} onFile={file => load('Updated', file)} />
        </div>
        <div className="csv-controls">
          <label>Unique identifier
            <select value={key} disabled={!headers.length} onChange={event => {
              setKey(event.target.value)
              setResult(undefined)
              setError('')
            }}>
              <option value="">{headers.length ? 'Choose a column' : 'Select both files first'}</option>
              {headers.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <button className="button" disabled={!key} onClick={run}><GitCompareArrows size={18} />Compare files</button>
          <div className="csv-local"><LockKeyhole size={16} />Files stay in your browser<span>2 MiB · 10,000 rows · 50 columns per file</span></div>
        </div>
        {mismatch ? <Feedback error="The column names differ. Use the same headers in both files, including capitalisation." />
          : error && <Feedback error={error} />}
      </section>
      {result && <Results result={result} />}
    </section>
  )
}

const icons = { Added: CirclePlus, Removed: CircleMinus, Modified: Pencil }
const pageSize = 20

function Value({ value }: { value?: string }) {
  if (value === undefined) return <span aria-label="No row">—</span>
  if (!value) return <em>Empty</em>
  return <bdi>{value.trim() === value ? value : JSON.stringify(value)}</bdi>
}

function Results({ result }: { result: Comparison }) {
  const [filter, setFilter] = useState<Kind | 'All'>('All')
  const [page, setPage] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  const { changes, columns, unchanged } = result
  const visible = filter === 'All' ? changes : changes.filter(change => change.kind === filter)
  const start = page * pageSize

  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    title.current?.scrollIntoView({ block: 'start' })
  }, [result, page])

  return (
    <section className="panel csv-panel csv-results" aria-label="Comparison results">
      <div className="csv-row">
        <div>
          <h2 ref={title} tabIndex={-1}>{changes.length ? 'Differences' : 'No differences found'}</h2>
          <p role="status">{changes.length} {changes.length === 1 ? 'row' : 'rows'} changed · {unchanged} unchanged</p>
        </div>
        {changes.length > 0 && <button className="csv-action" onClick={() => download('differences.csv', exportCsv(result))}>
          <Download size={16} />Export all changes
        </button>}
      </div>
      {changes.length === 0 ? <p className="csv-same"><CircleCheck size={17} />Both files contain the same records.</p> : <>
        <div className="csv-filters" role="group" aria-label="Filter differences">
          {(['All', ...kinds] as const).map(kind => (
            <button key={kind} aria-pressed={filter === kind} data-kind={kind} onClick={() => { setFilter(kind); setPage(0) }}>
              {kind} <span>{kind === 'All' ? changes.length : changes.filter(item => item.kind === kind).length}</span>
            </button>
          ))}
        </div>
        {!visible.length ? <p role="status">No {filter.toLowerCase()} rows.</p> : (
          <div className="csv-table">
            <div className="csv-head"><span>Change</span><span>{result.key}</span><span>Field</span><span>Original</span><span>Updated</span></div>
            {visible.slice(start, start + pageSize).map(({ kind, id, before, after }) => {
              const Icon = icons[kind]
              return (
                <div className="csv-record" key={id}>
                  <span className="csv-kind" data-kind={kind}><Icon size={15} />{kind}</span>
                  <strong><small>{result.key} </small><Value value={id} /></strong>
                  <dl>
                    {columns.map((name, index) => before?.[index] === after?.[index] ? null : (
                      <div key={name}>
                        <dt>{name}</dt>
                        <dd><small>Original </small><Value value={before?.[index]} /></dd>
                        <dd><small>Updated </small><Value value={after?.[index]} /></dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )
            })}
          </div>
        )}
        {visible.length > pageSize && <div className="csv-pages">
          <button aria-label="Previous page" disabled={!page} onClick={() => setPage(page - 1)}><ChevronLeft /></button>
          <span role="status">{start + 1}–{Math.min(start + pageSize, visible.length)} of {visible.length}</span>
          <button aria-label="Next page" disabled={start + pageSize >= visible.length} onClick={() => setPage(page + 1)}><ChevronRight /></button>
        </div>}
        <p className="csv-note">The export includes every changed row with paired values. Formula-like cells get a leading apostrophe. Import columns as text to preserve IDs.</p>
      </>}
    </section>
  )
}
