import { describe, it, expect } from 'vitest'
import { mulberry32, pick, weightedPick } from '../src/prng'

describe('PRNG', () => {
  describe('mulberry32', () => {
    it('should be deterministic', () => {
      const rng1 = mulberry32(12345)
      const rng2 = mulberry32(12345)

      for (let i = 0; i < 100; i++) {
        expect(rng1()).toBeCloseTo(rng2(), 10)
      }
    })

    it('should produce values in [0, 1) range', () => {
      const rng = mulberry32(12345)

      for (let i = 0; i < 1000; i++) {
        const value = rng()
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThan(1)
      }
    })

    it('should produce different sequences for different seeds', () => {
      const rng1 = mulberry32(12345)
      const rng2 = mulberry32(54321)

      expect(rng1()).not.toBe(rng2())
    })

    it('should handle edge cases', () => {
      const rng0 = mulberry32(0)
      const rngMax = mulberry32(0xffffffff)

      expect(rng0()).toBeGreaterThanOrEqual(0)
      expect(rngMax()).toBeGreaterThanOrEqual(0)
    })
  })

  describe('pick', () => {
    it('should pick from array', () => {
      const rng = mulberry32(12345)
      const arr = ['a', 'b', 'c']

      const result = pick(rng, arr)
      expect(arr).toContain(result)
    })

    it('should pick deterministically', () => {
      const rng1 = mulberry32(12345)
      const rng2 = mulberry32(12345)
      const arr = ['a', 'b', 'c', 'd', 'e']

      expect(pick(rng1, arr)).toBe(pick(rng2, arr))
    })
  })

  describe('weightedPick', () => {
    it('should respect weights', () => {
      const rng = mulberry32(12345)
      const weights = { a: 100, b: 1 }

      // 多次测试，a 应该被选中更多次
      const results = { a: 0, b: 0 }
      for (let i = 0; i < 1000; i++) {
        const rng = mulberry32(i)
        results[weightedPick(rng, weights)]++
      }

      expect(results.a).toBeGreaterThan(results.b * 10)
    })
  })
})
