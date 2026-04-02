import {
  type CompanionBones,
  type Eye,
  type Hat,
  type Rarity,
  type SearchCriteria,
  type Species,
} from './types'
import {
  DEFAULT_SALT,
  EYES,
  HATS,
  RARITY_WEIGHTS,
  SHINY_PROBABILITY,
  SPECIES,
} from './constants'
import { hashString } from './hash'
import { mulberry32, pick, weightedPick } from './prng'
import { rollStats } from './stats'

export { hashString, mulberry32, pick, weightedPick }
export { rollStats } from './stats'
export * from './constants'
export * from './types'

/**
 * 滚动稀有度
 * 使用权重随机选择
 */
function rollRarity(rng: () => number): Rarity {
  return weightedPick(rng, RARITY_WEIGHTS)
}

/**
 * 滚动帽子
 * common 品质永远没有帽子
 */
function rollHat(rng: () => number, rarity: Rarity): Hat {
  if (rarity === 'common') {
    return 'none'
  }
  return pick(rng, HATS)
}

/**
 * 滚动闪光
 * 1% 概率
 */
function rollShiny(rng: () => number): boolean {
  return rng() < SHINY_PROBABILITY
}

/**
 * 从用户 ID 生成宠物骨骼
 *
 * 确定性生成：
 * userId + SALT → hash → seed → PRNG → 所有属性
 *
 * 随机数消耗顺序：
 * 1. rarity
 * 2. species
 * 3. eye
 * 4. hat
 * 5. shiny
 * 6. stats (peak, dump, scatter 顺序由 rng 决定)
 *
 * @param userId - 用户 ID
 * @param salt - 盐值（默认为 'friend-2026-401'）
 * @returns 宠物骨骼
 */
export function roll(userId: string, salt = DEFAULT_SALT): CompanionBones {
  // 计算种子
  const combined = `${userId}${salt}`
  const seed = hashString(combined)

  // 创建 PRNG
  const rng = mulberry32(seed)

  // 滚动属性（顺序固定）
  const rarity = rollRarity(rng)
  const species = pick(rng, SPECIES) as Species
  const eye = pick(rng, EYES) as Eye
  const hat = rollHat(rng, rarity)
  const shiny = rollShiny(rng)
  const stats = rollStats(rng, rarity)

  return {
    species,
    rarity,
    eye,
    hat,
    shiny,
    stats,
    seed,
  }
}

/**
 * 从种子字符串生成宠物骨骼
 *
 * @param seedString - 种子字符串
 * @returns 宠物骨骼
 */
export function rollFromSeed(seedString: string): CompanionBones {
  const seed = hashString(seedString)
  const rng = mulberry32(seed)

  const rarity = rollRarity(rng)
  const species = pick(rng, SPECIES) as Species
  const eye = pick(rng, EYES) as Eye
  const hat = rollHat(rng, rarity)
  const shiny = rollShiny(rng)
  const stats = rollStats(rng, rarity)

  return {
    species,
    rarity,
    eye,
    hat,
    shiny,
    stats,
    seed,
  }
}

/**
 * 检查宠物是否匹配搜索条件
 */
export function matchesCriteria(bones: CompanionBones, criteria: SearchCriteria): boolean {
  if (criteria.species !== undefined && bones.species !== criteria.species) {
    return false
  }
  if (criteria.rarity !== undefined && bones.rarity !== criteria.rarity) {
    return false
  }
  if (criteria.hat !== undefined && bones.hat !== criteria.hat) {
    return false
  }
  if (criteria.eye !== undefined && bones.eye !== criteria.eye) {
    return false
  }
  if (criteria.shiny !== undefined && bones.shiny !== criteria.shiny) {
    return false
  }
  return true
}

/**
 * 计算搜索条件的概率
 */
export function calculateProbability(criteria: SearchCriteria): {
  probability: number
  expectedAttempts: number
  description: string
} {
  // 计算总权重
  const totalWeight = Object.values(RARITY_WEIGHTS).reduce((a, b) => a + b, 0)

  // 检查不可能的条件组合
  if (criteria.hat !== undefined && criteria.hat !== 'none' && criteria.rarity === 'common') {
    return {
      probability: 0,
      expectedAttempts: Infinity,
      description: 'impossible (common cannot have hat)',
    }
  }

  let probability = 1

  // 稀有度概率
  if (criteria.rarity !== undefined) {
    probability *= RARITY_WEIGHTS[criteria.rarity] / totalWeight
  }

  // 物种概率
  if (criteria.species !== undefined) {
    probability *= 1 / SPECIES.length
  }

  // 眼睛概率
  if (criteria.eye !== undefined) {
    probability *= 1 / EYES.length
  }

  // 帽子概率
  if (criteria.hat !== undefined) {
    if (criteria.hat === 'none') {
      // none 来自 common (60%) 或 非common 品质抽中 none (40% * 1/8)
      probability *= 0.6 + 0.4 * (1 / HATS.length)
    } else {
      // 非非 common 品质才能有帽子
      // 如果已经指定了非 common 稀有度，直接计算 1/8
      // 否则需要考虑 40% 的非 common 概率
      if (criteria.rarity !== undefined && criteria.rarity !== 'common') {
        probability *= 1 / HATS.length
      } else if (criteria.rarity === undefined) {
        // 没有指定稀有度，需要考虑非 common 的概率
        probability *= 0.4 * (1 / HATS.length)
      }
      // 如果指定了 common，已经在前面返回 0 了
    }
  }

  // 闪光概率
  if (criteria.shiny === true) {
    probability *= SHINY_PROBABILITY
  } else if (criteria.shiny === false) {
    probability *= 1 - SHINY_PROBABILITY
  }

  const expectedAttempts = probability > 0 ? Math.round(1 / probability) : Infinity

  const conditions: string[] = []
  if (criteria.rarity) conditions.push(criteria.rarity)
  if (criteria.species) conditions.push(criteria.species)
  if (criteria.hat) conditions.push(`hat:${criteria.hat}`)
  if (criteria.eye) conditions.push(`eye:${criteria.eye}`)
  if (criteria.shiny) conditions.push('shiny')

  const description = conditions.length > 0 ? conditions.join(' + ') : 'any'

  return {
    probability,
    expectedAttempts,
    description,
  }
}
