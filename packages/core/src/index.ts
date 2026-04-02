// 核心生成 API
export {
  roll,
  rollFromSeed,
  matchesCriteria,
  calculateProbability,
  hashString,
  mulberry32,
  pick,
  weightedPick,
  rollStats,
} from './generator'

// 类型导出
export type {
  CompanionBones,
  CompanionSoul,
  Companion,
  StoredCompanion,
  SearchCriteria,
  SearchResult,
} from './types'

// 常量导出
export {
  SPECIES,
  RARITIES,
  EYES,
  HATS,
  STAT_NAMES,
  RARITY_WEIGHTS,
  RARITY_FLOOR,
  DEFAULT_SALT,
  SHINY_PROBABILITY,
} from './constants'

export type { Species, Rarity, Eye, Hat, StatName } from './constants'
