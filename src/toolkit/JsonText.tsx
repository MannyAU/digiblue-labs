export function JsonText({ value }: { value: string }) {
  if (value.length > 12_000) return value
  const parts = value.split(/("(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/g)
  return parts.map((token, index) => {
    if (index % 2 === 0) return token
    const type = token[0] !== '"' ? 'literal' : parts[index + 1]?.startsWith(':') ? 'key' : 'string'
    return <span key={index} className={'json-' + type}>{token}</span>
  })
}
