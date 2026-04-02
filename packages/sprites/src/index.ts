// 导出渲染 API
export {
  renderSprite,
  renderBlink,
  renderFace,
  renderCard,
  spriteFrameCount,
  getCardData,
  RARITY_LABELS,
  RARITY_COLORS,
} from './renderer'

// 导出动画 API
export { createAnimator, TerminalAnimator } from './animator'
export type { Animator } from './animator'

// 导出数据（供高级使用）
export { BODIES, HAT_LINES, IDLE_SEQUENCE, ANIMATION } from './sprite-data'

// 重新导出核心类型
export type {
  CompanionBones,
  Species,
  Eye,
  Hat,
  Rarity,
} from '@companion-engine/core'
