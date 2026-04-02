import type { CompanionBones } from '@companion-engine/core'
import { IDLE_SEQUENCE, ANIMATION } from './sprite-data'
import { renderSprite, renderBlink } from './renderer'

/**
 * 动画控制器
 */
export interface Animator {
  /** 获取下一帧 */
  nextFrame: () => string[]
  /** 触发反应动画 */
  triggerReaction: () => void
  /** 触发抚摸动画 */
  triggerPet: () => { frame: string[]; hearts: string[] }
  /** 销毁动画器 */
  dispose: () => void
}

/**
 * 创建动画控制器
 *
 * @param bones - 宠物骨骼
 * @param onFrame - 可选的帧回调
 * @returns 动画控制器
 */
export function createAnimator(bones: CompanionBones): Animator {
  let tick = 0
  let reactionMode = false
  let reactionTicks = 0

  const getFrame = (): string[] => {
    const sequenceIndex = tick % IDLE_SEQUENCE.length
    let frameIndex = IDLE_SEQUENCE[sequenceIndex]!

    // 反应模式：快进循环所有帧
    if (reactionMode) {
      frameIndex = tick % spriteFrameCount(bones)
      reactionTicks++
      if (reactionTicks > 20) {
        reactionMode = false
        reactionTicks = 0
      }
    }

    // -1 表示眨眼
    if (frameIndex === -1) {
      return renderBlink(bones, 0)
    }

    return renderSprite(bones, frameIndex)
  }

  return {
    nextFrame: () => {
      const frame = getFrame()
      tick++
      return frame
    },

    triggerReaction: () => {
      reactionMode = true
      reactionTicks = 0
    },

    triggerPet: () => {
      const frame = renderSprite(bones, tick % spriteFrameCount(bones))
      const hearts = generateHearts()
      tick++
      return { frame, hearts }
    },

    dispose: () => {
      // 清理资源（如果需要）
    },
  }
}

/**
 * 获取物种的帧数
 */
function spriteFrameCount(bones: CompanionBones): number {
  const frames = {
    duck: 3,
    goose: 3,
    blob: 3,
    cat: 3,
    dragon: 3,
    octopus: 3,
    owl: 3,
    penguin: 3,
    turtle: 3,
    snail: 3,
    ghost: 3,
    axolotl: 3,
    capybara: 3,
    cactus: 3,
    robot: 3,
    rabbit: 3,
    mushroom: 3,
    chonk: 3,
  }
  return frames[bones.species] || 3
}

/**
 * 生成爱心动画
 */
function generateHearts(): string[] {
  const hearts = ['❤️', '💕', '💖', '💗', '💓']
  const count = 3 + Math.floor(Math.random() * 3)

  const result: string[] = []
  for (let i = 0; i < count; i++) {
    const heart = hearts[Math.floor(Math.random() * hearts.length)]
    const offset = Math.floor(Math.random() * 10) - 5
    result.push(' '.repeat(Math.max(0, offset)) + heart)
  }

  return result
}

/**
 * 终端动画播放器
 */
export class TerminalAnimator {
  private bones: CompanionBones
  private animator: Animator
  private intervalId: ReturnType<typeof setInterval> | null = null
  private lastFrame: string[] = []

  constructor(bones: CompanionBones) {
    this.bones = bones
    this.animator = createAnimator(bones)
  }

  /** 开始动画 */
  start(): void {
    if (this.intervalId) return

    this.intervalId = setInterval(() => {
      this.renderFrame()
    }, ANIMATION.TICK_MS)
  }

  /** 停止动画 */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  /** 触发反应 */
  react(): void {
    this.animator.triggerReaction()
  }

  /** 触发抚摸 */
  pet(): void {
    const { frame, hearts } = this.animator.triggerPet()
    this.clearFrame()
    this.printFrame(frame)

    // 显示爱心
    for (const heart of hearts) {
      process.stdout.write(`\x1b[${2 + Math.floor(Math.random() * 3)};1H${heart}\n`)
    }
  }

  private renderFrame(): void {
    const frame = this.animator.nextFrame()
    this.clearFrame()
    this.printFrame(frame)
    this.lastFrame = frame
  }

  private clearFrame(): void {
    if (this.lastFrame.length > 0) {
      // 移动光标到开始位置并清除
      for (let i = 0; i < this.lastFrame.length; i++) {
        process.stdout.write(`\x1b[${i + 1}G\x1b[2K`)
      }
      process.stdout.write('\x1b[1G')
    }
  }

  private printFrame(frame: string[]): void {
    for (const line of frame) {
      process.stdout.write(`${line}\n`)
    }
  }
}
