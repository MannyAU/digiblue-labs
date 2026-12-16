const space = 2 ** 32

// Use exact unsigned arithmetic. JavaScript bitwise operators coerce to signed 32-bit integers.
export function parseIPv4(value: string) {
  const parts = value.trim().split('.')
  if (parts.length !== 4 || parts.some(p => !/^(0|[1-9]\d{0,2})$/.test(p) || Number(p) > 255)) {
    throw new Error('Enter four decimal octets from 0 to 255, without leading zeros.')
  }
  return parts.reduce((number, part) => number * 256 + Number(part), 0)
}

function dotted(number: number) {
  return [24, 16, 8, 0].map(shift => Math.floor(number / 2 ** shift) % 256).join('.')
}

export function parsePrefix(value: string) {
  const mask = value.trim()
  if (/^\/?(?:[0-9]|[12]\d|3[0-2])$/.test(mask)) return Number(mask.replace('/', ''))
  if (mask.includes('.')) {
    const numeric = parseIPv4(mask)
    const hostBits = Math.log2(space - numeric)
    if (Number.isInteger(hostBits)) return 32 - hostBits
    throw new Error('A subnet mask must have consecutive 1 bits followed by 0 bits.')
  }
  throw new Error('Enter a prefix from /0 to /32 or a dotted subnet mask.')
}

export function calculateSubnet(address: string, mask: string) {
  const ip = parseIPv4(address)
  const prefix = parsePrefix(mask)
  const total = 2 ** (32 - prefix)
  const start = Math.floor(ip / total) * total
  const end = start + total - 1
  // Point-to-point /31 links have two endpoints. A /32 denotes a single host route.
  const reserved = prefix < 31 ? 1 : 0
  return {
    prefix,
    total,
    usable: total - reserved * 2,
    network: dotted(start),
    cidr: `${dotted(start)}/${prefix}`,
    broadcast: reserved ? dotted(end) : null,
    first: dotted(start + reserved),
    last: dotted(end - reserved),
    netmask: dotted(space - total),
    wildcard: dotted(total - 1),
    bits: ip.toString(2).padStart(32, '0'),
  }
}

// Conservative local handling includes special-purpose blocks with individual anycast exceptions.
const localBlocks: [string, number, string][] = [
  ['255.255.255.255', 32, 'Limited broadcast'],
  ['0.0.0.0', 32, 'Unspecified address'],
  ['0.0.0.0', 8, 'This network'],
  ['10.0.0.0', 8, 'Private network'],
  ['100.64.0.0', 10, 'Shared address space (carrier-grade NAT)'],
  ['127.0.0.0', 8, 'Loopback'],
  ['169.254.0.0', 16, 'Link-local'],
  ['172.16.0.0', 12, 'Private network'],
  ['192.0.0.0', 24, 'IETF protocol assignments'],
  ['192.0.2.0', 24, 'Documentation (TEST-NET-1)'],
  ['192.31.196.0', 24, 'AS112'],
  ['192.52.193.0', 24, 'Automatic Multicast Tunneling'],
  ['192.88.99.0', 24, 'Special-purpose transition block'],
  ['192.168.0.0', 16, 'Private network'],
  ['192.175.48.0', 24, 'AS112'],
  ['198.18.0.0', 15, 'Benchmarking'],
  ['198.51.100.0', 24, 'Documentation (TEST-NET-2)'],
  ['203.0.113.0', 24, 'Documentation (TEST-NET-3)'],
  ['224.0.0.0', 4, 'Multicast'],
  ['240.0.0.0', 4, 'Reserved'],
]

export function classifyIPv4(value: string) {
  const number = parseIPv4(value)
  for (const [start, prefix, label] of localBlocks) {
    const offset = number - parseIPv4(start)
    if (offset >= 0 && offset < 2 ** (32 - prefix)) return { label, block: `${start}/${prefix}` }
  }
  return null
}
