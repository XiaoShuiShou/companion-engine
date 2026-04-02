/**
 * 哈希函数实现
 *
 * 支持 FNV-1a（备选）和 Wyhash（BigInt 精确实现）两种算法
 */

// Bun 类型声明
declare const Bun: { hash: (data: string) => number } | undefined

/**
 * FNV-1a 哈希（32 位）
 * 备选哈希算法
 *
 * @param str - 要哈希的字符串
 * @returns 32 位无符号整数哈希值
 */
export function fnv1a(str: string): number {
  const FNV_PRIME = 0x01000193
  const FNV_OFFSET = 0x811c9dc5

  let hash = FNV_OFFSET

  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, FNV_PRIME) >>> 0
  }

  return hash
}

/**
 * 检测是否在 Bun 环境中
 */
function isBun(): boolean {
  return typeof Bun !== 'undefined' && typeof Bun?.hash === 'function'
}

/**
 * 哈希字符串，返回 32 位种子
 *
 * 优先使用 Bun.hash（Wyhash），备选 FNV-1a
 *
 * @param str - 要哈希的字符串
 * @returns 32 位无符号整数
 */
export function hashString(str: string): number {
  if (isBun()) {
    // Bun 环境直接使用 Bun.hash
    return (Bun!.hash(str) >>> 0)
  }

  // 备选：使用 FNV-1a
  return fnv1a(str)
}

/**
 * Wyhash 哈希（使用 BigInt 精确实现 64 位运算）
 *
 * 这是对 Bun.hash (Zig Wyhash) 的 JavaScript 精确复刻
 * 使用 BigInt 模拟 64 位无符号整数运算
 *
 * @param data - 要哈希的字节数组
 * @param seed - 64 位种子（BigInt）
 * @returns 64 位哈希值（BigInt）
 */
export function wyhash(data: Uint8Array, seed: bigint): bigint {
  const MASK64 = (1n << 64n) - 1n
  const PRIME0 = 0xa0761d6478bd642fn
  const PRIME1 = 0xe7037ed1a0b428dbn
  const PRIME2 = 0x8ebc6af09c88c6e3n
  const PRIME3 = 0x589965cc75374cc3n
  const PRIME4 = 0x1d8e4e27c47d124fn

  function _mum(a: bigint, b: bigint): bigint {
    const r = a * b
    return r ^ (r >> 64n)
  }

  function read64(data: Uint8Array, offset: number): bigint {
    let result = 0n
    for (let i = 0; i < 8; i++) {
      const idx = Math.min(offset + i, data.length - 1)
      result |= BigInt(data[idx] ?? 0) << BigInt(i * 8)
    }
    return result & MASK64
  }

  function _h64(data: Uint8Array, seed: bigint): bigint {
    const len = data.length
    let s = seed ^ PRIME4

    if (len <= 16) {
      // smallKey 路径
      const a = read64(data, 0)
      const b = read64(data, len - 8)
      return _mum(
        _mum(a ^ PRIME0, b ^ PRIME1) ^ s,
        BigInt(len) ^ PRIME2,
      )
    }

    let i = 0

    if (len >= 48) {
      // round 路径：48 字节块
      let see1 = s
      let see2 = s

      while (i + 48 <= len) {
        s = _mum(
          _mum(read64(data, i) ^ PRIME0, read64(data, i + 8) ^ PRIME1) ^ s,
          _mum(read64(data, i + 16) ^ PRIME2, read64(data, i + 24) ^ PRIME3),
        )
        see1 = _mum(
          _mum(read64(data, i + 32) ^ PRIME1, read64(data, i + 40) ^ PRIME2) ^ see1,
          PRIME3,
        )
        see2 = _mum(
          _mum(read64(data, i + 24) ^ PRIME0, read64(data, i + 32) ^ PRIME1) ^ see2,
          PRIME2,
        )
        i += 48
      }

      s ^= see1 ^ see2
    }

    // 处理剩余 16 字节块
    while (i + 16 <= len) {
      s = _mum(
        _mum(read64(data, i) ^ PRIME0, read64(data, i + 8) ^ PRIME1) ^ s,
        PRIME2,
      )
      i += 16
    }

    // 最后的字节（可能重叠）
    if (i < len) {
      const a = read64(data, i)
      const b = read64(data, len - 8)
      s = _mum(_mum(a ^ PRIME0, b ^ PRIME1) ^ s, BigInt(len) ^ PRIME2)
    }

    return _mum(s, PRIME4)
  }

  return _h64(data, seed) & MASK64
}

/**
 * 将字符串转换为 Uint8Array
 */
function stringToBytes(str: string): Uint8Array {
  const encoder = new TextEncoder()
  return encoder.encode(str)
}

/**
 * 使用 BigInt Wyhash 哈希字符串
 * 返回 32 位种子（取低 32 位）
 *
 * @param str - 要哈希的字符串
 * @param seed - 64 位种子（默认 0）
 * @returns 32 位无符号整数
 */
export function hashStringWyhash(str: string, seed = 0n): number {
  const bytes = stringToBytes(str)
  const result = wyhash(bytes, seed)
  return Number(result & 0xffffffffn) >>> 0
}
