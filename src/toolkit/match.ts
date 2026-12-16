export interface RegexInput {
  pattern: string
  flags: string
  text: string
}

export function testPattern({ pattern, flags, text }: RegexInput) {
  if (!pattern) throw new Error('Enter a regular expression without surrounding slashes.')
  if (!text) throw new Error('Enter text to test.')
  if (pattern.length > 512 || text.length > 32_768) {
    throw new Error('Use up to 512 pattern characters and 32,768 text characters.')
  }
  if (/[^gimsuy]/.test(flags) || new Set(flags).size !== flags.length) {
    throw new Error('Use each flag at most once. Supported flags are g, i, m, s, u and y.')
  }
  let regex: RegExp
  try {
    regex = new RegExp(pattern, flags)
  } catch {
    throw new Error('Invalid regular expression. Check the pattern syntax.')
  }
  const first = regex.global ? null : regex.exec(text)
  const matches = regex.global ? text.matchAll(regex) : first ? [first] : []
  const rows: string[] = []
  let truncated = false
  for (const match of matches) {
    if (rows.length === 100) {
      truncated = true
      break
    }
    rows.push(`[${match.index}] ${JSON.stringify(match[0])}`)
  }
  return { count: rows.length, truncated, text: rows.join('\n') }
}
