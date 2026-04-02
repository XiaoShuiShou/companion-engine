import type { CompanionBones, Eye, Hat, Species, StatName } from '@companion-engine/core'
import { BODIES, HAT_LINES } from './sprite-data'

/**
 * 渲染精灵到字符串数组
 *
 * @param bones - 宠物骨骼
 * @param frame - 帧索引（默认 0）
 * @returns 渲染后的字符串数组（每行一个元素）
 */
export function renderSprite(bones: CompanionBones, frame = 0): string[] {
  const frames = BODIES[bones.species]
  if (!frames) {
    throw new Error(`Unknown species: ${bones.species}`)
  }

  const body = frames[frame % frames.length]!.map((line) => line.replaceAll('{E}', bones.eye))

  const lines = [...body]

  // 只有当第 0 行为空时才替换为帽子（某些帧用它来显示烟雾等）
  if (bones.hat !== 'none' && !lines[0]!.trim()) {
    const hatLine = HAT_LINES[bones.hat]
    if (hatLine) {
      lines[0] = hatLine
    }
  }

  // 丢弃空白帽子槽位——当没有帽子且帧没有使用它时，节省一行
  // 只有当所有帧的第 0 行都为空时才安全，否则高度会波动
  if (!lines[0]!.trim() && frames.every((f) => !f[0]!.trim())) {
    lines.shift()
  }

  return lines
}

/**
 * 获取物种的帧数
 */
export function spriteFrameCount(species: Species): number {
  const frames = BODIES[species]
  return frames ? frames.length : 0
}

/**
 * 渲染紧凑表情
 * 用于气泡中的小表情
 */
export function renderFace(bones: CompanionBones): string {
  const eye: Eye = bones.eye

  const faces: Record<Species, string> = {
    duck: `(${eye}>`,
    goose: `(${eye}>`,
    blob: `(${eye}${eye})`,
    cat: `=${eye}ω${eye}=`,
    dragon: `<${eye}~${eye}>`,
    octopus: `~(${eye}${eye})~`,
    owl: `(${eye})(${eye})`,
    penguin: `(${eye}>)`,
    turtle: `[${eye}_${eye}]`,
    snail: `${eye}(@)`,
    ghost: `/${eye}${eye}\\`,
    axolotl: `}${eye}.${eye}{`,
    capybara: `(${eye}oo${eye})`,
    cactus: `|${eye}  ${eye}|`,
    robot: `[${eye}${eye}]`,
    rabbit: `(${eye}..${eye})`,
    mushroom: `|${eye}  ${eye}|`,
    chonk: `(${eye}.${eye})`,
  }

  return faces[bones.species] || `(?)`
}

/**
 * 渲染眨眼版本
 * 用于动画序列中的 -1 帧
 */
export function renderBlink(bones: CompanionBones, frame = 0): string[] {
  const blinkedBones: CompanionBones = {
    ...bones,
    eye: '-' as Eye,
  }
  return renderSprite(blinkedBones, frame)
}

/**
 * 渲染完整卡片
 *
 * @param bones - 宠物骨骼
 * @param soul - 可选的灵魂数据（名字和个性）
 * @returns 渲染后的卡片字符串
 */
export function renderCard(
  bones: CompanionBones,
  soul?: { name: string; personality: string },
): string {
  const lines: string[] = []

  // 稀有度标记
  const rarityStars: Record<string, string> = {
    common: '☆☆ COMMON ☆☆',
    uncommon: '★☆ UNCOMMON ☆★',
    rare: '★★ RARE ★★',
    epic: '★★★ EPIC ★★★',
    legendary: '★★★★ LEGENDARY ★★★★',
  }

  const colors: Record<string, string> = {
    common: '\x1b[90m', // 灰色
    uncommon: '\x1b[32m', // 绿色
    rare: '\x1b[34m', // 蓝色
    epic: '\x1b[35m', // 紫色
    legendary: '\x1b[33m', // 黄色
  }

  const reset = '\x1b[0m'
  const color = colors[bones.rarity] || ''

  // 标题
  lines.push('')
  lines.push(`${color}  ${rarityStars[bones.rarity]}${reset}`)
  lines.push('')

  // 精灵
  const sprite = renderSprite(bones, 0)
  for (const line of sprite) {
    lines.push(`  ${line}`)
  }

  // 闪光标记
  if (bones.shiny) {
    lines.push(`${color}  ✨ SHINY ✨${reset}`)
  }

  lines.push('')

  // 名字和个性
  if (soul) {
    lines.push(`  Name: ${soul.name}`)
    lines.push(`  ${soul.personality}`)
    lines.push('')
  }

  // 物种和属性
  lines.push(`  Species: ${bones.species}`)
  lines.push(`  Eyes:    ${bones.eye}`)
  if (bones.hat !== 'none') {
    lines.push(`  Hat:     ${bones.hat}`)
  }

  lines.push('')
  lines.push('  STATS:')

  const stats = bones.stats
  const statOrder = ['DEBUGGING', 'PATIENCE', 'CHAOS', 'WISDOM', 'SNARK'] as const

  // 找出最高和最低属性
  let peak: typeof statOrder[number] = statOrder[0]!
  let dump: typeof statOrder[number] = statOrder[0]!
  for (const stat of statOrder) {
    if (stats[stat] > stats[peak]) peak = stat
    if (stats[stat] < stats[dump]) dump = stat
  }

  for (const stat of statOrder) {
    const value = stats[stat]
    const filled = Math.floor(value / 5)
    const empty = 20 - filled
    const bar = '█'.repeat(filled) + '░'.repeat(empty)

    let suffix = ''
    if (stat === peak) suffix = '  (peak)'
    else if (stat === dump) suffix = '  (dump)'

    lines.push(`  ${stat.padEnd(10)} ${bar}  ${value.toString().padStart(3)}${suffix}`)
  }

  lines.push('')
  lines.push(`  Seed: 0x${bones.seed.toString(16).padStart(8, '0')}`)
  lines.push('')

  return lines.join('\n')
}

/**
 * 稀有度标签
 */
export const RARITY_LABELS: Record<string, string> = {
  common: 'COMMON',
  uncommon: 'UNCOMMON',
  rare: 'RARE',
  epic: 'EPIC',
  legendary: 'LEGENDARY',
}

/**
 * 稀有度颜色（CSS 变量名）
 */
export const RARITY_COLORS: Record<string, string> = {
  common: 'var(--rarity-common)',
  uncommon: 'var(--rarity-uncommon)',
  rare: 'var(--rarity-rare)',
  epic: 'var(--rarity-epic)',
  legendary: 'var(--rarity-legendary)',
}

/**
 * 获取卡片数据（结构化）
 * 用于 React 组件渲染
 */
export function getCardData(bones: CompanionBones): {
  rarity: string
  rarityLabel: string
  rarityColor: string
  sprite: string[]
  shiny: boolean
  species: string
  eye: Eye
  hat: Hat
  stats: Array<{
    name: string
    value: number
    bar: string
    isPeak: boolean
    isDump: boolean
  }>
  seed: string
} {
  const stats = bones.stats
  const statOrder = ['DEBUGGING', 'PATIENCE', 'CHAOS', 'WISDOM', 'SNARK'] as const

  // 找出最高和最低属性
  let peak: typeof statOrder[number] = statOrder[0]!
  let dump: typeof statOrder[number] = statOrder[0]!
  for (const stat of statOrder) {
    if (stats[stat] > stats[peak]) peak = stat
    if (stats[stat] < stats[dump]) dump = stat
  }

  const statsArray = statOrder.map((stat) => {
    const value = stats[stat]
    const filled = Math.floor(value / 5)
    const empty = 20 - filled
    const bar = '█'.repeat(filled) + '░'.repeat(empty)

    return {
      name: stat,
      value,
      bar,
      isPeak: stat === peak,
      isDump: stat === dump,
    }
  })

  return {
    rarity: bones.rarity,
    rarityLabel: RARITY_LABELS[bones.rarity] || 'UNKNOWN',
    rarityColor: RARITY_COLORS[bones.rarity] || 'var(--rarity-common)',
    sprite: renderSprite(bones, 0),
    shiny: bones.shiny,
    species: bones.species,
    eye: bones.eye,
    hat: bones.hat,
    stats: statsArray,
    seed: `0x${bones.seed.toString(16).padStart(8, '0')}`,
  }
}
