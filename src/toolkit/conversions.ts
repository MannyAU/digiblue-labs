const textLimit = 65_536

function requireText(value: string, limit = textLimit) {
  if (!value) throw new Error('Enter some text to get started.')
  if (value.length > limit) throw new Error(`Use at most ${limit.toLocaleString('en-US')} characters.`)
}

export function formatJson(value: string, indent = 2) {
  requireText(value)
  if (!value.trim()) throw new Error('Enter a JSON value.')
  try {
    JSON.parse(value)
  } catch (error) {
    const position = error instanceof Error && /position (\d+)/.exec(error.message)?.[1]
    const lines = position ? value.slice(0, Number(position)).split('\n') : null
    const where = lines ? ` at line ${lines.length}, column ${lines.at(-1)!.length + 1}` : ''
    throw new Error(`Invalid JSON${where}. Check quotes, commas and brackets.`, { cause: error })
  }

  // Only change whitespace. Re-serialising the parsed object can round numbers or drop duplicate keys.
  const tokens = value.match(/"(?:[^"\\]|\\.)*"|[{}[\],:]|[^\s"{}[\],:]+/g)!
  let depth = 0
  let text = ''
  const newline = () => indent ? '\n' + ' '.repeat(depth * indent) : ''
  for (const [i, token] of tokens.entries()) {
    if (token === '{' || token === '[') {
      if (++depth > 64) throw new Error('Use JSON with at most 64 levels of nesting.')
      text += token
      if (!['}', ']'].includes(tokens[i + 1] ?? '')) text += newline()
    } else if (token === '}' || token === ']') {
      depth--
      if (!['{', '['].includes(tokens[i - 1] ?? '')) text += newline()
      text += token
    } else if (token === ',') text += ',' + newline()
    else if (token === ':' && indent) text += ': '
    else text += token
    if (text.length > 1_000_000) throw new Error('Output is too large. Use less indentation or a smaller input.')
  }
  return text
}

export type Codec = 'base64' | 'url'

export function convertText(value: string, codec: Codec, decode: boolean) {
  // A URL component may need nine ASCII characters per UTF-16 code unit.
  requireText(value, decode ? textLimit * 9 : textLimit)
  if (codec === 'url') {
    try {
      return decode ? decodeURIComponent(value) : encodeURIComponent(value)
    } catch {
      throw new Error('Invalid URL component. Check percent escapes and UTF-8 characters.')
    }
  }
  if (!decode) {
    if (/[\uD800-\uDFFF]/u.test(value)) throw new Error('Enter valid Unicode text.')
    let binary = ''
    for (const byte of new TextEncoder().encode(value)) binary += String.fromCharCode(byte)
    return btoa(binary)
  }
  const encoded = value.replace(/[ \t\r\n]/g, '')
  if (!encoded) throw new Error('Enter Base64 text to decode.')
  try {
    const binary = atob(encoded)
    if (btoa(binary).replace(/=+$/, '') !== encoded.replace(/=+$/, '')) throw new Error()
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0))
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    throw new Error('Invalid Base64 or UTF-8. Check the alphabet, padding and encoded text.')
  }
}

export function generateIds(count: string) {
  if (!/^\d{1,3}$/.test(count) || Number(count) < 1 || Number(count) > 100) {
    throw new Error('Enter a whole number from 1 to 100.')
  }
  if (!globalThis.crypto?.randomUUID) throw new Error('UUID generation requires HTTPS or localhost.')
  return Array.from({ length: Number(count) }, () => crypto.randomUUID()).join('\n')
}

export type Unit = 'seconds' | 'milliseconds'

export function parseTimestamp(value: string, unit: Unit) {
  const raw = value.trim()
  if (!/^-?\d+$/.test(raw)) throw new Error('Enter a whole Unix timestamp.')
  const ms = Number(raw) * (unit === 'seconds' ? 1000 : 1)
  if (!Number.isSafeInteger(ms) || Math.abs(ms) > 8_640_000_000_000_000) {
    throw new Error('Timestamp is outside the supported date range.')
  }
  return new Date(ms)
}

export function parseUtc(value: string) {
  const parts = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(value)
  if (!parts) throw new Error('Enter a complete date and time in UTC.')
  const iso = `${parts[1]}:${parts[2] ?? '00'}.${(parts[3] ?? '').padEnd(3, '0')}Z`
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime()) || date.toISOString() !== iso) throw new Error('Enter a valid UTC date and time.')
  return date
}
