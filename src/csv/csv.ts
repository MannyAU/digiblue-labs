export interface Table {
  headers: string[]
  rows: string[][]
}

const maxBytes = 2 * 1024 * 1024

export async function readCsv(file: File) {
  if (!/\.csv$/i.test(file.name)) throw new Error('Choose a .csv file.')
  if (file.size > maxBytes) throw new Error('Choose a CSV file up to 2 MiB.')
  const bytes = await file.arrayBuffer()
  let text
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error('Save the file as UTF-8 CSV and try again.')
  }
  return parseCsv(text)
}

// A quoted field can span physical lines. Only count complete records for error messages.
export function parseCsv(input: string): Table {
  const text = input.replace(/^\uFEFF/, '')
  if (text.includes('\0')) throw new Error('Unexpected null character. Choose a UTF-8 CSV file.')
  const rows: string[][] = []
  let headers: string[] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  let closed = false

  function endField() {
    if (row.length >= 50) throw new Error('Use at most 50 columns.')
    row.push(field)
    field = ''
    closed = false
  }

  function endRecord() {
    // Ignore empty lines, but keep explicit empty values such as "" and ,,
    if (!row.length && !field && !closed) return
    endField()
    if (!headers.length) {
      headers = row.map(name => name.trim())
      if (headers.some(name => !name || name.length > 100) || new Set(headers).size !== headers.length) {
        throw new Error('Use unique, non-empty column names up to 100 characters long.')
      }
    } else {
      if (row.length !== headers.length) throw new Error(`Data row ${rows.length + 1} has ${row.length} fields. Expected ${headers.length}.`)
      if (rows.length >= 10_000) throw new Error('Use at most 10,000 data rows per file.')
      rows.push(row)
    }
    row = []
  }

  for (let i = 0; i < text.length; i++) {
    const char = text[i]!
    if (quoted) {
      if (char !== '"') field += char
      else if (text[i + 1] === '"') { field += '"'; i++ }
      else { quoted = false; closed = true }
    } else if (char === ',') {
      endField()
    } else if (char === '\r' || char === '\n') {
      if (char === '\r' && text[i + 1] === '\n') i++
      endRecord()
    } else if (closed || (char === '"' && field.length)) {
      throw new Error('Unexpected text around a quote. Double any quotes inside a quoted field.')
    } else if (char === '"') {
      quoted = true
    } else {
      field += char
    }
    if (field.length > 8192) throw new Error('Use at most 8,192 characters per field.')
  }
  if (quoted) throw new Error('A quoted field is missing its closing quote.')
  endRecord()
  if (!headers.length) throw new Error('The file is empty. Include a header row.')
  if (headers.length < 2) throw new Error('Use at least two comma-separated columns, including a unique identifier.')
  return { headers, rows }
}

export const kinds = ['Added', 'Removed', 'Modified'] as const
export type Kind = typeof kinds[number]

export interface Difference {
  kind: Kind
  id: string
  before?: string[]
  after?: string[]
}

export function matchingHeaders(original: Table, updated: Table) {
  return original.headers.length === updated.headers.length &&
    original.headers.every(header => updated.headers.includes(header))
}

function indexRows(table: Table, key: string, label: string, order: string[]) {
  const keyIndex = table.headers.indexOf(key)
  const indices = order.map(name => table.headers.indexOf(name))
  const index = new Map<string, string[]>()
  table.rows.forEach((row, i) => {
    const id = row[keyIndex]!
    if (!id.trim()) throw new Error(`${label} data row ${i + 1} has a blank identifier in “${key}”.`)
    if (index.has(id)) throw new Error(`${label} data row ${i + 1} has a duplicate identifier in “${key}”. Choose a unique column.`)
    index.set(id, indices.map(column => row[column]!))
  })
  return index
}

export function compare(original: Table, updated: Table, key: string) {
  if (!matchingHeaders(original, updated)) throw new Error('Use the same column names in both files. Column order can differ.')
  if (!original.headers.includes(key)) throw new Error('Select an identifier column.')
  const columns = original.headers.filter(name => name !== key)
  const left = indexRows(original, key, 'Original', columns)
  const right = indexRows(updated, key, 'Updated', columns)
  const changes: Difference[] = []
  let unchanged = 0

  for (const [id, before] of left) {
    const after = right.get(id)
    if (!after) changes.push({ kind: 'Removed', id, before })
    else if (before.some((value, index) => value !== after[index])) {
      changes.push({ kind: 'Modified', id, before, after })
    } else unchanged++
  }
  for (const [id, after] of right) {
    if (!left.has(id)) changes.push({ kind: 'Added', id, after })
  }
  return { key, columns, changes, unchanged }
}

export type Comparison = ReturnType<typeof compare>

function quote(value: string) {
  // CSV quoting preserves boundaries. Prefix possible spreadsheet formulas separately.
  const protect = /^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(value)
  return '"' + (protect ? "'" : '') + value.replaceAll('"', '""') + '"'
}

export function exportCsv({ key, columns, changes }: Comparison) {
  const header = ['Change', `Key (${key})`, ...columns.flatMap(name => [`Before (${name})`, `After (${name})`])]
  const lines = [header.map(quote).join(',')]
  for (const { kind, id, before, after } of changes) {
    const cells = [kind, id]
    for (let i = 0; i < columns.length; i++) cells.push(before?.[i] ?? '', after?.[i] ?? '')
    lines.push(cells.map(quote).join(','))
  }
  return lines.join('\r\n') + '\r\n'
}
