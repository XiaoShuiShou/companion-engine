/**
 * 基本使用示例
 */

import { roll, calculateProbability, SPECIES, RARITIES } from '@companion-engine/core'
import { renderCard, renderSprite, renderFace } from '@companion-engine/sprites'

// 1. 生成宠物
console.log('=== 生成宠物 ===\n')

const bones = roll('my-user-id')
console.log('物种:', bones.species)
console.log('稀有度:', bones.rarity)
console.log('眼睛:', bones.eye)
console.log('帽子:', bones.hat)
console.log('闪光:', bones.shiny)
console.log('属性:', bones.stats)
console.log()

// 2. 渲染卡片
console.log('=== 渲染卡片 ===\n')
console.log(renderCard(bones))

// 3. 渲染精灵（多帧）
console.log('=== 精灵帧 ===\n')
for (let frame = 0; frame < 3; frame++) {
  console.log(`帧 ${frame}:`)
  const lines = renderSprite(bones, frame)
  for (const line of lines) {
    console.log(line)
  }
  console.log()
}

// 4. 渲染紧凑表情
console.log('=== 紧凑表情 ===\n')
console.log(renderFace(bones))
console.log()

// 5. 概率计算
console.log('=== 概率计算 ===\n')

const criteria = { species: 'dragon' as const, rarity: 'legendary' as const, shiny: true }
const prob = calculateProbability(criteria)
console.log(`条件: ${prob.description}`)
console.log(`概率: ${(prob.probability * 100).toFixed(6)}%`)
console.log(`预期尝试次数: ${prob.expectedAttempts.toLocaleString()}`)
console.log()

// 6. 展示所有物种
console.log('=== 所有物种 ===\n')
for (const species of SPECIES) {
  const pet = roll(`demo-${species}`)
  console.log(`${species.padEnd(12)} ${pet.rarity.padEnd(10)} ${renderFace(pet)}`)
}
