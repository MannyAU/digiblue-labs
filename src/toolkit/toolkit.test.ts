import { describe, expect, it } from 'vitest'
import { convertText, formatJson, generateIds, parseTimestamp, parseUtc } from './conversions'
import { testPattern } from './match'

describe('JSON', () => {
  it('formats nested values and empty containers', () => {
    expect(formatJson('{"x":[1,{},[]]}')).toBe('{\n  "x": [\n    1,\n    {},\n    []\n  ]\n}')
    expect(formatJson('[true]', 4)).toBe('[\n    true\n]')
  })
  it('preserves strings, escapes, repeated keys and numeric spelling', () => {
    const json = '{"k":"a \\" : [ , ] \\\\ b","k":9007199254740993,"n":-1.20e+5}'
    expect(formatJson(formatJson(json), 0)).toBe(json)
    expect(formatJson(' null ')).toBe('null')
  })
  it('rejects empty, invalid, oversized and deeply nested inputs', () => {
    expect(() => formatJson('  ')).toThrow('Enter')
    expect(() => formatJson('[true,]')).toThrow('Invalid JSON')
    expect(() => formatJson(' '.repeat(65_537))).toThrow('65,536')
    expect(() => formatJson('['.repeat(65) + ']'.repeat(65))).toThrow('nesting')
  })
})

describe('text encoders', () => {
  it('round-trips Unicode including a leading byte order mark', () => {
    const text = '\uFEFFPerth 🇦🇺 / café + 雨\n'
    for (const codec of ['base64', 'url'] as const) {
      expect(convertText(convertText(text, codec, false), codec, true)).toBe(text)
    }
  })
  it('accepts line breaks and unpadded Base64', () => {
    expect(convertText('Hello', 'base64', false)).toBe('SGVsbG8=')
    expect(convertText('SGVs\nbG8', 'base64', true)).toBe('Hello')
  })
  it('rejects invalid Base64, empty input and binary data', () => {
    for (const input of ['*', 'a', 'AB==', '///=', '/w==', ' ', '']) {
      expect(() => convertText(input, 'base64', true)).toThrow()
    }
    expect(() => convertText('\uD800', 'base64', false)).toThrow()
  })
  it('encodes a component and keeps literal plus signs when decoding', () => {
    expect(convertText('/a b?x=1+2&', 'url', false)).toBe('%2Fa%20b%3Fx%3D1%2B2%26')
    expect(convertText('C++', 'url', true)).toBe('C++')
    expect(() => convertText('%zz', 'url', true)).toThrow('Invalid URL')
    expect(() => convertText('%FF', 'url', true)).toThrow('Invalid URL')
  })
})

describe('UUID v4', () => {
  it('creates bounded batches of version 4 identifiers', () => {
    const batch = generateIds('100').split('\n')
    expect(new Set(batch).size).toBe(100)
    for (const id of batch) expect(id).toMatch(/^[\da-f]{8}-(?:[\da-f]{4}-)4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/)
  })
  it('rejects invalid counts', () => {
    for (const count of ['0', '-1', '1.5', '101', '', '1e1']) expect(() => generateIds(count)).toThrow()
  })
})

describe('regular expressions', () => {
  it('lists global matches and respects non-global flags', () => {
    const input = { pattern: 'lab', flags: 'gi', text: 'lab LAB' }
    expect(testPattern(input).text).toBe('[0] "lab"\n[4] "LAB"')
    expect(testPattern({ ...input, flags: '' }).count).toBe(1)
    expect(testPattern({ ...input, pattern: 'other' }).count).toBe(0)
  })
  it('handles empty matches and bounds output', () => {
    expect(testPattern({ pattern: '(?:)', flags: 'gu', text: '🤖' }).count).toBe(2)
    const result = testPattern({ pattern: '.', flags: 'g', text: 'a'.repeat(101) })
    expect(result).toMatchObject({ count: 100, truncated: true })
  })
  it('reports malformed inputs', () => {
    const input = { pattern: 'abc', flags: 'g', text: 'test' }
    for (const change of [{ pattern: '[' }, { flags: 'gg' }, { flags: 'x' }, { text: '' }, { pattern: 'x'.repeat(513) }]) {
      expect(() => testPattern({ ...input, ...change })).toThrow()
    }
  })
})

describe('Unix time', () => {
  it('supports seconds, milliseconds and pre-epoch values', () => {
    expect(parseTimestamp('0', 'seconds').toISOString()).toBe('1970-01-01T00:00:00.000Z')
    expect(parseTimestamp('-1', 'milliseconds').toISOString()).toBe('1969-12-31T23:59:59.999Z')
    expect(parseTimestamp('1704067200', 'seconds').toISOString()).toBe('2024-01-01T00:00:00.000Z')
  })
  it('parses UTC independently of browser timezone', () => {
    expect(parseUtc('1970-01-01T00:00').getTime()).toBe(0)
    expect(parseUtc('2024-02-29T20:00:01.1').toISOString()).toBe('2024-02-29T20:00:01.100Z')
  })
  it('rejects invalid calendar dates and timestamps', () => {
    for (const value of ['', '2023-02-29T00:00', '2024-01-01T24:00', '2024-01-01']) {
      expect(() => parseUtc(value)).toThrow()
    }
    for (const raw of ['', '12.1', '1e6', '8640000000001']) {
      expect(() => parseTimestamp(raw, 'seconds')).toThrow()
    }
  })
})
