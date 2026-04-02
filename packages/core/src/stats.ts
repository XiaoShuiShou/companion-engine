import type { Rarity, StatName } from './constants'
import { STAT_NAMES } from './constants'
import { pick } from './prng'

/**
 * 生成属性值
 *
 * 属性生成采用 peak/dump/scatter 三段模型：
 * - peak（峰值属性）：floor + 50 + random(30)，封顶 100
 * - dump（谷值属性）：floor - 10 + random(15)，最低 1
 * - scatter（散布属性）：floor + random(40)
 *
 * 各稀有度的 floor 值：
 * - common: 5
 * - uncommon: 15
 * - rare: 25
 * - epic: 35
 * - legendary: 50
 *
 * 这意味着 legendary 的最低属性也有 40+（floor 50 - 10），
 * 而 common 的属性范围在 1-75 之间波动。
 *
 * @param rng - 随机数生成器
 * @param rarity - 稀有度
 * @returns 属性值对象
 */
export function rollStats(rng: () => number, rarity: Rarity): Record<StatName, number> {
  // 稀有度对应的属性下限
  const floors: Record<Rarity, number> = {
    common: 5,
    uncommon: 15,
    rare: 25,
    epic: 35,
    legendary: 50,
  }

  const floor = floors[rarity]

  // 随机打乱属性顺序
  const shuffled = [...STAT_NAMES]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const temp = shuffled[i]
    shuffled[i] = shuffled[j] as typeof temp
    shuffled[j] = temp
  }

  // 第一项是 peak（峰值）
  // 第二项是 dump（谷值）
  // 其余是 scatter（散布）
  const stats: Record<StatName, number> = {} as Record<StatName, number>

  for (let i = 0; i < shuffled.length; i++) {
    const stat = shuffled[i] as StatName
    let value: number

    if (i === 0) {
      // peak: floor + 50 + random(30), max 100
      value = Math.min(100, floor + 50 + Math.floor(rng() * 30))
    } else if (i === 1) {
      // dump: floor - 10 + random(15), min 1
      value = Math.max(1, floor - 10 + Math.floor(rng() * 15))
    } else {
      // scatter: floor + random(40)
      value = floor + Math.floor(rng() * 40)
    }

    stats[stat] = value
  }

  return stats
}

/**
 * 标记属性中的 peak 和 dump
 */
export function identifyPeakDump(
  stats: Record<StatName, number>,
): { peak: StatName; dump: StatName } {
  const entries = Object.entries(stats) as [StatName, number][]

  let peak = entries[0][0]
  let dump = entries[0][0]
  let peakValue = entries[0][1]
  let dumpValue = entries[0][1]

  for (const [stat, value] of entries) {
    if (value > peakValue) {
      peak = stat
      peakValue = value
    }
    if (value < dumpValue) {
      dump = stat
      dumpValue = value
    }
  }

  return { peak, dump }
}
