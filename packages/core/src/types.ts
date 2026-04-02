// 从 constants 导入类型
import type { Eye, Hat, Rarity, Species, StatName } from './constants'

// 重新导出常量类型
export type { Eye, Hat, Rarity, Species, StatName } from './constants'

/**
 * 宠物的"骨骼" - 确定性生成的部分
 * 这些属性每次都从 hash(userId + salt) 重新派生，不持久化
 *
 * 设计哲学：
 * - 防篡改：用户无法通过编辑配置文件伪造传奇宠物
 * - 向前兼容：物种列表改动不会破坏已有宠物
 * - 零存储成本：只存"灵魂"（AI 生成的内容），骨骼是计算的
 */
export interface CompanionBones {
  /** 物种 */
  species: Species
  /** 稀有度 */
  rarity: Rarity
  /** 眼睛类型 */
  eye: Eye
  /** 帽子 */
  hat: Hat
  /** 是否闪光 */
  shiny: boolean
  /** 属性值 (1-100) */
  stats: Record<StatName, number>
  /** 用于生成的种子 */
  seed: number
}

/**
 * 宠物的"灵魂" - AI 生成的部分
 * 这部分会持久化到配置文件中
 */
export interface CompanionSoul {
  /** 名字 */
  name: string
  /** 个性描述 */
  personality: string
}

/**
 * 存储在配置中的宠物数据
 * 只包含灵魂数据，骨骼每次重新生成
 */
export interface StoredCompanion extends CompanionSoul {
  /** 孵化时间戳 */
  hatchedAt: number
}

/**
 * 完整的宠物数据（运行时）
 */
export interface Companion extends CompanionBones, CompanionSoul {
  hatchedAt: number
}

/**
 * 搜索条件
 */
export interface SearchCriteria {
  species?: Species
  rarity?: Rarity
  hat?: Hat
  eye?: Eye
  shiny?: boolean
}

/**
 * 搜索结果
 */
export interface SearchResult {
  /** 找到的用户 ID */
  userId: string
  /** 生成的宠物骨骼 */
  bones: CompanionBones
  /** 尝试次数 */
  attempts: number
  /** 耗时（毫秒） */
  elapsedMs: number
}
