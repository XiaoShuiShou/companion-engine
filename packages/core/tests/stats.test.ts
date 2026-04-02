import { describe, it, expect } from 'vitest'
import { rollStats, identifyPeakDump } from '../src/stats'
import { RARITIES } from '../src/constants'

describe('Stats', () => {
  describe('rollStats', () => {
    it('should produce stats in valid range', () => {
      const rng = () => Math.random()

      for (const rarity of RARITIES) {
        const stats = rollStats(rng, rarity)

        for (const value of Object.values(stats)) {
          expect(value).toBeGreaterThanOrEqual(1)
          expect(value).toBeLessThanOrEqual(100)
        }
      }
    })

    it('should have higher stats for higher rarity', () => {
      const rng = () => 0.5 // 固定随机数

      const commonStats = rollStats(rng, 'common')
      const legendaryStats = rollStats(rng, 'legendary')

      const commonAvg = Object.values(commonStats).reduce((a, b) => a + b, 0) / 5
      const legendaryAvg = Object.values(legendaryStats).reduce((a, b) => a + b, 0) / 5

      expect(legendaryAvg).toBeGreaterThan(commonAvg)
    })
  })

  describe('identifyPeakDump', () => {
    it('should identify peak and dump', () => {
      const stats = {
        DEBUGGING: 50,
        PATIENCE: 80, // peak
        CHAOS: 30, // dump
        WISDOM: 60,
        SNARK: 45,
      }

      const { peak, dump } = identifyPeakDump(stats)

      expect(peak).toBe('PATIENCE')
      expect(dump).toBe('CHAOS')
    })
  })
})
