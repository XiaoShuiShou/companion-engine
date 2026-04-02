/**
 * Mulberry32 PRNG 实现
 *
 * 这是一个 32 位 seeded PRNG，具有以下特点：
 * - 确定性：相同种子产生相同序列
 * - 快速：只需一次 32 位乘法
 * - 良好分布：通过 TestU01 的 SmallCrush 测试
 *
 * @param seed - 32 位无符号整数种子
 * @returns 返回一个函数，每次调用返回 [0, 1) 范围的伪随机数
 */
export function mulberry32(seed: number): () => number {
  // 确保种子是 32 位无符号整数
  let state = seed >>> 0

  return function (): number {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000
  }
}

/**
 * 从数组中随机选择一个元素
 */
export function pick<T>(rng: () => number, arr: readonly T[]): T {
  const index = Math.floor(rng() * arr.length)
  return arr[index] as T
}

/**
 * 带权重的随机选择
 * @param rng - 随机数生成器
 * @param weights - 权重对象，键为选项，值为权重
 * @returns 被选中的键
 */
export function weightedPick<T extends string>(
  rng: () => number,
  weights: Record<T, number>,
): T {
  const entries = Object.entries(weights) as [T, number][]
  const total = entries.reduce((sum, [, w]) => sum + w, 0)

  let random = rng() * total
  for (const [key, weight] of entries) {
    random -= weight
    if (random <= 0) {
      return key
    }
  }

  // 兜底：返回最后一个
  return entries[entries.length - 1][0]
}
