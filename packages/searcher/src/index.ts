// 导出搜索 API
export {
  search,
  searchAsync,
  getSearchInfo,
  generateBatch,
  generateRandomUserId,
} from './brute-force'

// 重新导出核心类型和函数
export {
  matchesCriteria,
  calculateProbability,
  type SearchCriteria,
  type SearchResult,
  type CompanionBones,
} from '@companion-engine/core'
