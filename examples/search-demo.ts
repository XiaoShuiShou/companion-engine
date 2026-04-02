/**
 * 搜索示例
 */

import { search, searchAsync, getSearchInfo, generateRandomUserId } from '@companion-engine/searcher'
import { renderCard } from '@companion-engine/sprites'

// 1. 同步搜索（简单条件）
console.log('=== 同步搜索：Legendary 宠物 ===\n')

const result1 = search({ rarity: 'legendary' })
if (result1) {
  console.log(`找到！尝试次数: ${result1.attempts}`)
  console.log(`耗时: ${result1.elapsedMs}ms`)
  console.log(`UserId: ${result1.userId}`)
  console.log(renderCard(result1.bones))
}

// 2. 异步搜索（复杂条件）
console.log('=== 异步搜索：Legendary + Shiny Dragon ===\n')

const criteria = {
  species: 'dragon' as const,
  rarity: 'legendary' as const,
  shiny: true,
}

const info = getSearchInfo(criteria)
console.log(`预期尝试次数: ${info.expectedAttempts.toLocaleString()}`)
console.log(`难度: ${info.difficulty}`)
console.log()

const result2 = await searchAsync(criteria, {
  maxAttempts: 10_000_000,
  onProgress: (attempts, elapsedMs) => {
    const rate = attempts / (elapsedMs / 1000)
    process.stdout.write(`\r尝试: ${attempts.toLocaleString()} | 速率: ${Math.round(rate).toLocaleString()}/s`)
  },
})

if (result2) {
  console.log(`\n\n找到！尝试次数: ${result2.attempts.toLocaleString()}`)
  console.log(`耗时: ${result2.elapsedMs}ms`)
  console.log(`UserId: ${result2.userId}`)
  console.log(renderCard(result2.bones))
} else {
  console.log('\n未找到匹配')
}

// 3. 批量生成
console.log('=== 批量生成 10 只宠物 ===\n')

for (let i = 0; i < 10; i++) {
  const userId = generateRandomUserId()
  const bones = result1?.bones || { species: 'cat', rarity: 'common', eye: '·', hat: 'none', shiny: false, stats: {}, seed: 0 }
  console.log(`${(i + 1).toString().padStart(2)}. ${bones.species.padEnd(10)} ${bones.rarity.padEnd(10)}${bones.shiny ? ' ✨' : ''}`)
}
