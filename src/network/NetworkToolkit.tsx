import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Cable, Globe, Network, RotateCcw, Search } from 'lucide-react'
import { useParams } from 'react-router'
import { CopyButton, Feedback, ToolkitLayout } from '../toolkit/ToolkitLayout'
import { calculateSubnet } from './ipv4'
import { lookupDns, lookupIp, recordTypes, type LookupResult, type RecordType } from './lookups'
import './network.css'

const tools = [
  { id: 'subnet', name: 'Subnet calculator', icon: Network, hint: 'Enter an IPv4 address and prefix or paste a CIDR block. Move the slider to resize the subnet.' },
  { id: 'dns', name: 'DNS lookup', icon: Globe, hint: 'Query a public domain over HTTPS. Choose A for IPv4 addresses or AAAA for IPv6 addresses.' },
  { id: 'ip', name: 'IP information', icon: Cable, hint: 'Check the address type or find the network announcing a public IPv4 address.' },
]

export function NetworkToolkit() {
  const { tool } = useParams()
  return (
    <ToolkitLayout projectId="network" base="/network/" tools={tools} local={tool === 'subnet'}>
      {tool === 'subnet' && <SubnetCalculator />}
      {(tool === 'dns' || tool === 'ip') && <Lookup dns={tool === 'dns'} />}
    </ToolkitLayout>
  )
}

const example = '192.168.1.42'

function SubnetCalculator() {
  const [address, setAddress] = useState(example)
  const [mask, setMask] = useState('/26')
  const maskInput = useRef<HTMLInputElement>(null)
  let subnet
  let error = ''
  if (address.trim() && mask.trim()) {
    try {
      subnet = calculateSubnet(address, mask)
    } catch (e) {
      error = e instanceof Error ? e.message : 'Invalid subnet.'
    }
  }

  function editAddress(value: string) {
    const slash = value.indexOf('/')
    if (slash < 0) return setAddress(value)
    setAddress(value.slice(0, slash).trim())
    setMask(value.slice(slash).trim())
    if (slash === value.length - 1) maskInput.current?.focus()
  }

  return (
    <>
      <div className="tool-controls net-controls">
        <label>IPv4 address<input autoComplete="off" spellCheck={false} value={address} placeholder={example}
          onChange={e => editAddress(e.target.value)} /></label>
        <label>CIDR prefix or mask<input ref={maskInput} autoComplete="off" spellCheck={false} value={mask} placeholder="/24 or 255.255.255.0"
          onChange={e => setMask(e.target.value)} /></label>
        <button onClick={() => { setAddress(example); setMask('/26') }}><RotateCcw size={15} />Reset</button>
      </div>
      {subnet ? <SubnetResults subnet={subnet} change={setMask} />
        : error ? <Feedback error={error} /> : <p className="tool-hint" role="status">Enter both an address and a prefix or mask to see the subnet.</p>}
    </>
  )
}

function SubnetResults({ subnet, change }: { subnet: ReturnType<typeof calculateSubnet>; change: (value: string) => void }) {
  const { prefix, bits, total, usable, cidr, broadcast, network, first, last, netmask, wildcard } = subnet
  const rows = [
    ['Network address', network], ['Broadcast address', broadcast ?? 'None'],
    ['First usable address', first], ['Last usable address', last],
    ['Subnet mask', netmask], ['Wildcard mask', wildcard],
    ['Total addresses', total.toLocaleString('en-AU')], ['Usable addresses', usable.toLocaleString('en-AU')],
  ]
  return (
    <>
      <div className="bit-map">
        <div className="bit-key"><span>{prefix} network {prefix === 1 ? 'bit' : 'bits'}</span><span>{32 - prefix} host {prefix === 31 ? 'bit' : 'bits'}</span></div>
        <input aria-label="Network prefix length" type="range" min="0" max="32" value={prefix}
          aria-valuetext={`/${prefix}`} onChange={e => change('/' + e.target.value)} />
        <div className="octets" role="img" aria-label={`Binary IPv4 address ${bits.slice(0, prefix)} network, ${bits.slice(prefix)} host`}>
          {[0, 8, 16, 24].map(offset => (
            <div key={offset}>
              {[...bits.slice(offset, offset + 8)].map((bit, i) => (
                <span key={i} className={offset + i >= prefix ? 'host-bit' : ''}>{bit}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="editor subnet-results" aria-live="polite">
        <div className="editor-bar"><span>Network CIDR</span><code>{cidr}</code><CopyButton key={cidr} value={cidr} /></div>
        <dl>{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      </div>
      <p className="tool-hint">{prefix === 32 ? 'A /32 identifies one address. There is no directed broadcast.'
        : prefix === 31 ? 'Both endpoints of a /31 point-to-point link are usable under RFC 3021. There is no directed broadcast.'
        : 'The first and last addresses are reserved for the network and broadcast. Counts use subnet arithmetic and include any special-use ranges.'}</p>
    </>
  )
}

function Lookup({ dns }: { dns: boolean }) {
  const [input, setInput] = useState('')
  const [type, setType] = useState<RecordType>('A')
  const [result, setResult] = useState<LookupResult>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])

  function clear() {
    pending.current?.abort()
    pending.current = null
    setBusy(false)
    setError('')
    setResult(undefined)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending.current || !input.trim()) return
    const controller = new AbortController()
    pending.current = controller
    const { signal } = controller
    setBusy(true)
    setResult(undefined)
    setError('')
    try {
      const next = await (dns ? lookupDns(input, type, signal) : lookupIp(input, signal))
      if (!signal.aborted) setResult(next)
    } catch (e) {
      if (!signal.aborted) setError(e instanceof Error ? e.message : 'Lookup failed. Try again.')
    } finally {
      if (!signal.aborted) {
        pending.current = null
        setBusy(false)
      }
    }
  }

  return (
    <>
      <form onSubmit={submit} autoComplete="off">
        <div className="tool-controls net-controls">
          <label>{dns ? 'Public domain' : 'IPv4 address'}
            <input placeholder={dns ? 'example.com' : '1.1.1.1'} value={input} spellCheck={false} autoCapitalize="off"
              autoCorrect="off" aria-describedby="lookup-privacy" onChange={e => { clear(); setInput(e.target.value) }} />
          </label>
          {dns && <label>Record type
            <select value={type} onChange={e => { clear(); setType(e.target.value as RecordType) }}>
              {Object.keys(recordTypes).map(key => <option key={key}>{key}</option>)}
            </select>
          </label>}
          <button className="primary" disabled={busy || !input.trim()}><Search size={16} />Look up</button>
        </div>
        <p className="tool-hint" id="lookup-privacy">
          {dns ? 'Looking up a domain sends its name and record type to Google Public DNS. Avoid internal names.'
            : <>Private and special-use ranges stay in your browser. Public addresses go to <a href="https://stat.ripe.net/">RIPEstat</a> when you look them up.</>}
          {' '}The provider can see your IP address.
        </p>
      </form>
      {error && <Feedback error={error} />}
      <div aria-live="polite" className="lookup-results">
        {busy && <p>Looking up records…</p>}
        {result && <>
          <h3>{result.title}</h3>
          <dl className="time-results">{result.rows.map(([key, value], index) => (
            <div key={index}><dt>{key}</dt><dd>{value}</dd><CopyButton value={value} /></div>
          ))}</dl>
          <p className="tool-hint">{result.note}</p>
        </>}
      </div>
    </>
  )
}
