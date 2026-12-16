import { describe, expect, it } from 'vitest'
import { calculateSubnet, classifyIPv4, parseIPv4, parsePrefix } from './ipv4'

describe('IPv4 and CIDR', () => {
  it('calculates ordinary subnet boundaries across octets', () => {
    expect(calculateSubnet('172.19.107.254', '255.255.240.0')).toMatchObject({
      network: '172.19.96.0', prefix: 20, cidr: '172.19.96.0/20',
      first: '172.19.96.1', last: '172.19.111.254', broadcast: '172.19.111.255',
      total: 4096, usable: 4094, wildcard: '0.0.15.255',
    })
  })

  it('round-trips every prefix and includes the input in its aligned block', () => {
    for (let prefix = 0; prefix <= 32; prefix++) {
      const input = '209.100.55.190'
      const result = calculateSubnet(input, String(prefix))
      expect(parsePrefix(result.netmask)).toBe(prefix)
      expect(result.bits).toHaveLength(32)
      expect(parseInt(result.bits, 2)).toBe(parseIPv4(input))
      const start = parseIPv4(result.network)
      expect(start % result.total).toBe(0)
      expect(parseIPv4(input) - start).toBeGreaterThanOrEqual(0)
      expect(parseIPv4(input) - start).toBeLessThan(result.total)
      expect(parseIPv4(result.wildcard)).toBe(result.total - 1)
      expect(parseIPv4(result.last) - parseIPv4(result.first) + 1).toBe(result.usable)
    }
  })

  it('covers the unsigned boundaries and tiny prefixes', () => {
    expect(calculateSubnet('0.0.0.0', '/0')).toMatchObject({
      cidr: '0.0.0.0/0', broadcast: '255.255.255.255', total: 4294967296, usable: 4294967294,
    })
    expect(calculateSubnet('255.255.255.255', '30')).toMatchObject({
      first: '255.255.255.253', last: '255.255.255.254', usable: 2, broadcast: '255.255.255.255',
    })
    expect(calculateSubnet('192.0.2.7', '/31')).toMatchObject({
      first: '192.0.2.6', last: '192.0.2.7', usable: 2, broadcast: null,
    })
    expect(calculateSubnet('255.255.255.255', '/32')).toMatchObject({
      first: '255.255.255.255', last: '255.255.255.255', usable: 1, broadcast: null,
    })
  })

  it('rejects ambiguous addresses and non-contiguous masks', () => {
    for (const value of ['', '1.2.3', '10.0.0.01', '1.2.-3.4', '256.1.1.1', '1..2.3', '::1', '1.1.1.1/8']) {
      expect(() => parseIPv4(value)).toThrow()
    }
    for (const mask of ['', '-1', '33', '/00', '/1.5', '255.0.255.0', '255.255.255.5', '0.0.0.1']) {
      expect(() => parsePrefix(mask)).toThrow()
    }
  })

  it('keeps private and special-use ranges local up to their edges', () => {
    for (const ip of ['127.0.0.1', '10.1.0.0', '192.168.255.255', '169.254.1.2', '192.0.2.42',
      '100.127.255.255', '172.31.255.255', '198.19.1.2', '224.0.0.1', '255.255.255.255']) {
      expect(classifyIPv4(ip)).not.toBeNull()
    }
    for (const ip of ['1.1.1.1', '100.128.0.0', '172.32.0.0', '172.15.255.255']) {
      expect(classifyIPv4(ip)).toBeNull()
    }
  })
})
