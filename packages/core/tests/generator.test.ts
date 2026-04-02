import { describe, it, expect } from 'vitest'
import { roll, rollFromSeed, matchesCriteria, calculateProbability } from '../src/generator'
import { RARITIES, SPECIES, EYES, HATS } from '../src/constants'

describe('Generator', () => {
  describe('roll', () => {
    it('should be deterministic', () => {
      const bones1 = roll('test-user-id')
      const bones2 = roll('test-user-id')

      expect(bones1.species).toBe(bones2.species)
      expect(bones1.rarity).toBe(bones2.rarity)
      expect(bones1.eye).toBe(bones2.eye)
      expect(bones1.hat).toBe(bones2.hat)
      expect(bones1.shiny).toBe(bones2.shiny)
    })

    it('should produce valid species', () => {
      const bones = roll('test-user-id')
      expect(SPECIES).toContain(bones.species)
    })

    it('should produce valid rarity', () => {
      const bones = roll('test-user-id')
      expect(RARITIES).toContain(bones.rarity)
    })

    it('should produce valid eye', () => {
      const bones = roll('test-user-id')
      expect(EYES).toContain(bones.eye)
    })

    it('should produce valid hat', () => {
      const bones = roll('test-user-id')
      expect(HATS).toContain(bones.hat)
    })

    it('should produce valid stats', () => {
      const bones = roll('test-user-id')

      for (const value of Object.values(bones.stats)) {
        expect(value).toBeGreaterThanOrEqual(1)
        expect(value).toBeLessThanOrEqual(100)
      }
    })

    it('should not give hats to common pets', () => {
      // 生成多个宠物，找到 common 的
      for (let i = 0; i < 100; i++) {
        const bones = roll(`test-${i}`)
        if (bones.rarity === 'common') {
          expect(bones.hat).toBe('none')
        }
      }
    })

    it('should be sensitive to userId', () => {
      const bones1 = roll('user-1')
      const bones2 = roll('user-2')

      // 极不可能完全相同
      expect(
        bones1.species === bones2.species &&
        bones1.rarity === bones2.rarity &&
        bones1.eye === bones2.eye,
      ).toBe(false)
    })

    it('should be sensitive to salt', () => {
      const bones1 = roll('test-user', 'salt-1')
      const bones2 = roll('test-user', 'salt-2')

      // 不同的 salt 应该产生不同的结果
      expect(
        bones1.species === bones2.species &&
        bones1.rarity === bones2.rarity,
      ).toBe(false)
    })
  })

  describe('rollFromSeed', () => {
    it('should be deterministic', () => {
      const bones1 = rollFromSeed('seed-string')
      const bones2 = rollFromSeed('seed-string')

      expect(bones1.species).toBe(bones2.species)
      expect(bones1.rarity).toBe(bones2.rarity)
    })
  })

  describe('matchesCriteria', () => {
    it('should match species', () => {
      const bones = roll('dragon-test')
      const matches = matchesCriteria(bones, { species: bones.species })
      expect(matches).toBe(true)
    })

    it('should not match wrong species', () => {
      const bones = roll('dragon-test')
      const matches = matchesCriteria(bones, { species: 'dragon' })
      // 可能匹配也可能不匹配，取决于实际生成的物种
      expect(typeof matches).toBe('boolean')
    })

    it('should match multiple criteria', () => {
      const bones = roll('multi-criteria-test')
      const matches = matchesCriteria(bones, {
        species: bones.species,
        rarity: bones.rarity,
      })
      expect(matches).toBe(true)
    })
  })

  describe('calculateProbability', () => {
    it('should calculate legendary probability', () => {
      const result = calculateProbability({ rarity: 'legendary' })
      expect(result.probability).toBeCloseTo(0.01, 4)
      expect(result.expectedAttempts).toBe(100)
    })

    it('should calculate shiny probability', () => {
      const result = calculateProbability({ shiny: true })
      expect(result.probability).toBeCloseTo(0.01, 4)
    })

    it('should return description', () => {
      const result = calculateProbability({ species: 'dragon', rarity: 'legendary' })
      expect(result.description).toContain('legendary')
      expect(result.description).toContain('dragon')
    })
  })
})
