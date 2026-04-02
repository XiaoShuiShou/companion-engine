import {
  type CompanionBones,
  type SearchCriteria,
  type SearchResult,
  roll,
  matchesCriteria,
  calculateProbability,
} from '@companion-engine/core'

/**
 * 生成随机用户 ID
 * 32 字节的十六进制字符串
 */
export function generateRandomUserId(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * 暴力搜索指定条件的宠物
 *
 * 搜索策略：
 * 1. 生成随机 32 字节 userId
 * 2. 调用 roll(userId) 生成宠物
 * 3. 检查是否匹配条件
 * 4. 匹配则返回，否则继续
 *
 * 由于单次 roll 计算极快（哈希 + 几次 PRNG），每秒可处理数十万次。
 *
 * @param criteria - 搜索条件
 * @param options - 选项
 * @returns 搜索结果，如果超过最大尝试次数则返回 null
 */
export function search(
  criteria: SearchCriteria,
  options?: {
    maxAttempts?: number
    salt?: string
    onProgress?: (attempts: number, elapsedMs: number) => void
  },
): SearchResult | null {
  const maxAttempts = options?.maxAttempts ?? 10_000_000
  const salt = options?.salt
  const onProgress = options?.onProgress

  const startTime = Date.now()
  let attempts = 0

  while (attempts < maxAttempts) {
    attempts++

    // 生成随机 userId
    const userId = generateRandomUserId()

    // 生成宠物
    const bones = roll(userId, salt)

    // 检查是否匹配
    if (matchesCriteria(bones, criteria)) {
      const elapsedMs = Date.now() - startTime
      return {
        userId,
        bones,
        attempts,
        elapsedMs,
      }
    }

    // 进度回调
    if (onProgress && attempts % 10000 === 0) {
      onProgress(attempts, Date.now() - startTime)
    }
  }

  return null
}

/**
 * 异步搜索（不阻塞主线程）
 *
 * @param criteria - 搜索条件
 * @param options - 选项
 * @param options.maxAttempts - 最大尝试次数，默认 10,000,000
 * @param options.salt - 盐值
 * @param options.batchSize - 批处理大小，默认 1000
 * @param options.onProgress - 进度回调
 * @param options.signal - AbortSignal，用于取消搜索
 */
export async function searchAsync(
  criteria: SearchCriteria,
  options?: {
    maxAttempts?: number
    salt?: string
    batchSize?: number
    onProgress?: (attempts: number, elapsedMs: number) => void
    signal?: AbortSignal
  },
): Promise<SearchResult | null> {
  const maxAttempts = options?.maxAttempts ?? 10_000_000
  const salt = options?.salt
  const batchSize = options?.batchSize ?? 1000
  const onProgress = options?.onProgress
  const signal = options?.signal

  const startTime = Date.now()
  let attempts = 0

  while (attempts < maxAttempts) {
    // 检查是否已取消
    if (signal?.aborted) {
      return null
    }

    // 批量处理，然后让出主线程
    for (let i = 0; i < batchSize && attempts < maxAttempts; i++) {
      attempts++

      const userId = generateRandomUserId()
      const bones = roll(userId, salt)

      if (matchesCriteria(bones, criteria)) {
        const elapsedMs = Date.now() - startTime
        return {
          userId,
          bones,
          attempts,
          elapsedMs,
        }
      }
    }

    // 进度回调
    if (onProgress && attempts % 10000 === 0) {
      onProgress(attempts, Date.now() - startTime)
    }

    // 让出主线程
    await new Promise((resolve) => setTimeout(resolve, 0))
  }

  return null
}

/**
 * 获取搜索条件的详细信息
 */
export function getSearchInfo(criteria: SearchCriteria): {
  probability: number
  expectedAttempts: number
  description: string
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme' | 'impossible'
} {
  const { probability, expectedAttempts, description } = calculateProbability(criteria)

  let difficulty: 'easy' | 'medium' | 'hard' | 'extreme' | 'impossible'
  if (expectedAttempts < 100) {
    difficulty = 'easy'
  } else if (expectedAttempts < 1000) {
    difficulty = 'medium'
  } else if (expectedAttempts < 100000) {
    difficulty = 'hard'
  } else if (expectedAttempts < 10000000) {
    difficulty = 'extreme'
  } else {
    difficulty = 'impossible'
  }

  return {
    probability,
    expectedAttempts,
    description,
    difficulty,
  }
}

/**
 * 批量生成宠物
 * 用于展示或统计分析
 */
export function generateBatch(
  count: number,
  options?: { salt?: string },
): Array<{ userId: string; bones: CompanionBones }> {
  const salt = options?.salt
  const results: Array<{ userId: string; bones: CompanionBones }> = []

  for (let i = 0; i < count; i++) {
    const userId = generateRandomUserId()
    const bones = roll(userId, salt)
    results.push({ userId, bones })
  }

  return results
}
