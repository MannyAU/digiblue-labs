import { classifyIPv4 } from './ipv4'

export const recordTypes = { A: 1, AAAA: 28, CNAME: 5, MX: 15, NS: 2, TXT: 16 }
export type RecordType = keyof typeof recordTypes

export function publicName(value: string) {
  const name = value.trim().toLowerCase().replace(/\.$/, '')
  const labels = name.split('.')
  const local = /(^|\.)(local|localhost|internal|home|lan|onion|invalid|test|example|arpa|corp|localdomain|private)$/
  if (name.length > 253 || labels.length < 2 || local.test(name) || !/^[a-z]/.test(labels.at(-1)!) ||
    labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    throw new Error('Enter one public domain like example.com, without a scheme, port or path.')
  }
  return name
}

type Fields = Record<string, unknown>
function fields(value: unknown): Fields {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Unexpected response from the provider.')
  return value as Fields
}

async function request(url: URL, signal: AbortSignal) {
  const timeout = AbortSignal.timeout(8000)
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, timeout]), credentials: 'omit',
    redirect: 'error', referrerPolicy: 'no-referrer', cache: 'no-store',
  }).catch(() => {
    throw new Error(timeout.aborted ? 'The lookup timed out. Try again.' : 'Could not reach the provider. Check your connection and try again.')
  })
  if (response.status === 429) throw new Error('Provider request limit reached. Wait before trying again.')
  if (!response.ok) throw new Error(`Provider returned HTTP ${response.status}. Try again later.`)
  return fields(await response.json().catch(() => null))
}

export interface LookupResult {
  title: string
  rows: [string, string][]
  note: string
}

export async function lookupDns(input: string, type: RecordType, signal: AbortSignal): Promise<LookupResult> {
  const name = publicName(input)
  if (!Object.hasOwn(recordTypes, type)) throw new Error('Choose a supported record type.')
  const url = new URL('https://dns.google/resolve')
  url.search = new URLSearchParams({ name, type, edns_client_subnet: '0.0.0.0/0' }).toString()
  const json = await request(url, signal)
  if (json.Status === 3) return { title: 'Domain not found', rows: [], note: `Google Public DNS returned NXDOMAIN for ${name}.` }
  if (json.Status !== 0 || json.TC) throw new Error('The resolver could not return a complete answer. Try again later.')
  const answers = json.Answer ?? []
  if (!Array.isArray(answers)) throw new Error('Unexpected DNS answer.')
  const rows: LookupResult['rows'] = []
  for (const item of answers) {
    const answer = fields(item)
    if (typeof answer.type !== 'number' || typeof answer.data !== 'string' ||
        typeof answer.TTL !== 'number' || answer.TTL < 0) throw new Error('Unexpected DNS record.')
    if (answer.type === recordTypes[type]) rows.push([`${type} · TTL ${answer.TTL}s`, answer.data])
  }
  return {
    title: rows.length ? name : `No ${type} records found`,
    rows,
    note: rows.length ? 'TTL is the remaining cache lifetime in seconds. Answers can vary by resolver and time.'
      : `The resolver returned no records of this type for ${name}. Try another type.`,
  }
}

export async function lookupIp(input: string, signal: AbortSignal): Promise<LookupResult> {
  const address = input.trim()
  const special = classifyIPv4(address)
  if (special) return {
    title: address,
    rows: [['Address type', special.label], ['Address block', special.block]],
    note: 'Special-use range. Classified in your browser without an external request.',
  }

  const url = new URL('https://stat.ripe.net/data/prefix-overview/data.json')
  url.searchParams.set('resource', address)
  const json = await request(url, signal)
  if (json.status !== 'ok') throw new Error('RIPEstat could not complete the lookup. Try again later.')
  const data = fields(json.data)
  if (data.announced === false) return {
    title: 'No announced prefix found', rows: [],
    note: `RIPEstat has no visible routing announcement for ${address}.`,
  }
  if (data.announced !== true || typeof data.resource !== 'string' || !Array.isArray(data.asns)) {
    throw new Error('Unexpected routing information from RIPEstat.')
  }
  const rows: LookupResult['rows'] = [['IPv4 address', address], ['Announced prefix', data.resource]]
  for (const entry of data.asns) {
    const { asn, holder } = fields(entry)
    if (typeof asn !== 'number' || !Number.isInteger(asn)) throw new Error('Unexpected network identifier.')
    rows.push([`AS${asn}`, typeof holder === 'string' && holder ? holder : 'Organisation unavailable'])
  }
  return {
    title: 'Public routing information',
    rows,
    note: 'RIPEstat reports the network announcing this address range. This cannot identify an individual or establish their location.',
  }
}
