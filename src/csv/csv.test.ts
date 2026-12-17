import { describe, expect, it } from 'vitest'
import { compare, exportCsv, parseCsv, readCsv } from './csv'
import original from './samples/original.csv?raw'
import updated from './samples/updated.csv?raw'

describe('CSV input', () => {
  it('handles BOM, quotes, commas, line breaks, escaped quotes and empty fields', () => {
    const data = '\uFEFF id ,description,note\r\n01,"A, ""B""","one\r\ntwo"\n\n02,"",\r03,,last'
    expect(parseCsv(data)).toEqual({
      headers: ['id', 'description', 'note'],
      rows: [['01', 'A, "B"', 'one\r\ntwo'], ['02', '', ''], ['03', '', 'last']],
    })
  })

  it('refuses ambiguous headers and malformed rows', () => {
    for (const input of ['', '\r\n', 'id;value\n1;test', 'id, ', 'a, a', 'a,b\n1', 'a,b\n1,2,3',
      'a,b\n1,"open', 'a,b\n1,"closed"extra', 'a,b\nb"ad,2', 'a,\0b']) {
      expect(() => parseCsv(input)).toThrow()
    }
  })

  it('enforces column, header, field and record limits', () => {
    expect(() => parseCsv(Array.from({ length: 51 }, (_, i) => String(i)).join(','))).toThrow(/50 columns/)
    expect(() => parseCsv('id,' + 'z'.repeat(101))).toThrow(/100 characters/)
    expect(() => parseCsv('a,b\nx,' + 'y'.repeat(8193))).toThrow(/8,192/)
    expect(() => parseCsv('a,b\n' + '1,2\n'.repeat(10_001))).toThrow(/10,000/)
  })

  it('checks type, size and UTF-8 before parsing files', async () => {
    await expect(readCsv(new File(['id,x\n01,café'], 'demo.CSV'))).resolves.toMatchObject({ rows: [['01', 'café']] })
    await expect(readCsv(new File(['a,b'], 'demo.xlsx'))).rejects.toThrow(/\.csv/)
    await expect(readCsv(new File([new Uint8Array(2 ** 21 + 1)], 'demo.csv'))).rejects.toThrow(/2 MiB/)
    await expect(readCsv(new File([new Uint8Array([255])], 'demo.csv'))).rejects.toThrow(/UTF-8/)
  })
})

describe('comparison by unique identifier', () => {
  it('counts each modified record once even when multiple fields changed', () => {
    const result = compare(parseCsv(original), parseCsv(updated), 'SKU')
    expect(result.unchanged).toBe(2)
    expect(result.changes.map(row => [row.kind, row.id])).toEqual([
      ['Modified', 'ST-001'], ['Removed', 'ST-003'], ['Modified', 'ST-004'], ['Added', 'ST-006'],
    ])
    expect(result.changes[2]).toMatchObject({
      before: ['A5 sketchbook', '35', '16.50'], after: ['A5 sketchbook', '40', '17.00'],
    })
  })

  it('aligns headers independently of order and matches strings exactly', () => {
    const first = parseCsv('Label,ID,Length\nCafé,001,4.0\nA,1,2\nB,__proto__,3\nC,constructor,4')
    const second = parseCsv('ID,Length,Label\nconstructor,4,C\n1,2,A\n__proto__,3,B\n001,4.0,Café')
    expect(compare(first, second, 'ID')).toMatchObject({ changes: [], unchanged: 4 })
    expect(compare(first, parseCsv('ID,Length,Label\n001,4,Café '), 'ID').changes[0]).toMatchObject({
      kind: 'Modified', id: '001', before: ['Café', '4.0'], after: ['Café ', '4'],
    })
  })

  it('distinguishes header-only inputs and changed identifiers', () => {
    const empty = parseCsv('a,b')
    const row = parseCsv('a,b\nx,')
    expect(compare(empty, row, 'a').changes).toEqual([{ kind: 'Added', id: 'x', after: [''] }])
    expect(compare(row, empty, 'a').changes).toEqual([{ kind: 'Removed', id: 'x', before: [''] }])
    expect(compare(row, parseCsv('a,b\nX,'), 'a').changes.map(c => c.kind)).toEqual(['Removed', 'Added'])
  })

  it('rejects different schemas and absent, duplicate or blank identifiers', () => {
    const left = parseCsv('id,x\n1,b')
    expect(() => compare(left, parseCsv('id,y'), 'id')).toThrow(/same column names/)
    expect(() => compare(left, left, 'missing')).toThrow(/Select/)
    expect(() => compare(left, parseCsv('id,x\n1,c\n1,d'), 'id')).toThrow(/Updated data row 2.*duplicate/)
    expect(() => compare(parseCsv('id,x\n ,oops'), left, 'id')).toThrow(/Original data row 1.*blank/)
  })
})

describe('CSV download', () => {
  it('round-trips paired values with embedded quotes and newlines and skips unchanged records', () => {
    const left = parseCsv('id,col\n1,"A, ""B"""\n2,c\n3,d')
    const right = parseCsv('col,id\n"first\nsecond",1\nc,2\ne,4')
    const text = exportCsv(compare(left, right, 'id'))
    expect(text.endsWith('\r\n')).toBe(true)
    expect(parseCsv(text)).toEqual({
      headers: ['Change', 'Key (id)', 'Before (col)', 'After (col)'],
      rows: [['Modified', '1', 'A, "B"', 'first\nsecond'], ['Removed', '3', 'd', ''], ['Added', '4', '', 'e']],
    })
  })

  it('quotes every cell and prefixes formula-like identifiers and values', () => {
    for (const value of ['=1+1', ' +3', '-4', '@abc', '\tfoo', '\rfoo', '\nfoo', '＝1', '＋1', '－1', '＠foo']) {
      const data = { headers: ['a', 'b'], rows: [[value, value]] }
      const output = exportCsv(compare(parseCsv('a,b'), data, 'a'))
      expect(parseCsv(output).rows[0]).toEqual(['Added', "'" + value, '', "'" + value])
    }
  })
})
