import { describe, it, expect } from 'vitest'
import { fnv1a, hashString, hashStringWyhash } from '../src/hash'

describe('Hash', () => {
  describe('fnv1a', () => {
    it('should be deterministic', () => {
      expect(fnv1a('test')).toBe(fnv1a('test'))
    })

    it('should return 32-bit unsigned integer', () => {
      const result = fnv1a('test')
      expect(result).toBeGreaterThanOrEqual(0)
      expect(result).toBeLessThanOrEqual(0xffffffff)
    })

    it('should produce different hashes for different inputs', () => {
      expect(fnv1a('test1')).not.toBe(fnv1a('test2'))
    })

    it('should handle empty string', () => {
      const result = fnv1a('')
      expect(typeof result).toBe('number')
    })

    it('should handle unicode', () => {
      const result = fnv1a('你好世界')
      expect(typeof result).toBe('number')
    })
  })

  describe('hashString', () => {
    it('should be deterministic', () => {
      expect(hashString('test')).toBe(hashString('test'))
    })

    it('should return 32-bit unsigned integer', () => {
      const result = hashString('test')
      expect(result).toBeGreaterThanOrEqual(0)
      expect(result).toBeLessThanOrEqual(0xffffffff)
    })
  })

  describe('hashStringWyhash', () => {
    it('should be deterministic', () => {
      expect(hashStringWyhash('test')).toBe(hashStringWyhash('test'))
    })

    it('should be sensitive to seed', () => {
      expect(hashStringWyhash('test', 0n)).not.toBe(hashStringWyhash('test', 1n))
    })
  })
})
