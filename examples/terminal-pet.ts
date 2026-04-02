/**
 * 终端宠物动画示例
 */

import { roll } from '@companion-engine/core'
import { createAnimator, ANIMATION } from '@companion-engine/sprites'

// 生成宠物
const bones = roll('terminal-pet-demo')
console.log(`\n  宠物: ${bones.species} (${bones.rarity})\n`)

// 创建动画器
const animator = createAnimator(bones)

// 运行动画
let frameCount = 0
const maxFrames = 50 // 演示 50 帧

console.log('  动画开始 (Ctrl+C 退出)\n')

const interval = setInterval(() => {
  // 清除上一帧
  process.stdout.write('\x1b[5A') // 移动光标上 5 行
  process.stdout.write('\x1b[0J') // 清除下方内容

  // 渲染新帧
  const frame = animator.nextFrame()
  for (const line of frame) {
    process.stdout.write(`  ${line}\n`)
  }

  frameCount++
  if (frameCount >= maxFrames) {
    clearInterval(interval)
    console.log('\n  动画结束\n')
  }
}, ANIMATION.TICK_MS)

// 处理退出
process.on('SIGINT', () => {
  clearInterval(interval)
  console.log('\n\n  再见！\n')
  process.exit(0)
})
