#!/usr/bin/env node

import { roll, calculateProbability, SPECIES, RARITIES, HATS, EYES } from '@companion-engine/core'
import { renderCard, renderSprite } from '@companion-engine/sprites'
import { search, searchAsync, getSearchInfo, generateRandomUserId } from '@companion-engine/searcher'

// 解析命令行参数
const args = process.argv.slice(2)
const command = args[0] || 'help'

// 颜色辅助函数
const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
}

function colorize(text: string, color: keyof typeof colors): string {
  return `${colors[color]}${text}${colors.reset}`
}

// 解析选项
function parseOptions(args: string[]): Record<string, string | boolean> {
  const options: Record<string, string | boolean> = {}

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (!arg) continue

    if (arg.startsWith('--')) {
      const [key, value] = arg.slice(2).split('=')
      if (key) {
        options[key] = value ?? true
      }
    } else if (arg.startsWith('-')) {
      const key = arg.slice(1)
      options[key] = true
    }
  }

  return options
}

// 帮助命令
function showHelp(): void {
  console.log(`
${colorize('companion-engine', 'bold')} - 确定性 ASCII 宠物生成引擎

${colorize('用法:', 'cyan')}
  companion <command> [options]

${colorize('命令:', 'cyan')}
  ${colorize('generate', 'green')} [userId]     生成宠物
  ${colorize('search', 'green')} --criteria     搜索指定条件宠物
  ${colorize('render', 'green')} [userId]       渲染宠物到终端
  ${colorize('gallery', 'green')}               展示所有物种
  ${colorize('probability', 'green')}           计算概率
  ${colorize('help', 'green')}                  显示帮助

${colorize('示例:', 'cyan')}
  companion generate abc123
  companion search --species=dragon --rarity=legendary --shiny
  companion gallery
  companion probability --species=cat --rarity=rare

${colorize('选项:', 'cyan')}
  --species=NAME     物种名称
  --rarity=NAME      稀有度 (common, uncommon, rare, epic, legendary)
  --hat=NAME         帽子类型
  --eye=CHAR         眼睛类型
  --shiny            闪光
  --max=N            最大搜索次数
`)
}

// 生成命令
function cmdGenerate(args: string[]): void {
  const options = parseOptions(args)
  const userId = (options['userId'] as string) || args.find((a) => !a.startsWith('-')) || generateRandomUserId()

  const bones = roll(userId)
  console.log(renderCard(bones))
  console.log(`${colors.dim}UserId: ${userId}${colors.reset}`)
}

// 搜索命令
async function cmdSearch(args: string[]): Promise<void> {
  const options = parseOptions(args)

  const criteria = {
    species: options['species'] as string | undefined,
    rarity: options['rarity'] as string | undefined,
    hat: options['hat'] as string | undefined,
    eye: options['eye'] as string | undefined,
    shiny: options['shiny'] ? true : undefined,
  }

  // 显示搜索信息
  const info = getSearchInfo(criteria)
  console.log()
  console.log(colorize('  搜索条件:', 'cyan'))
  console.log(`    ${info.description}`)
  console.log()
  console.log(colorize('  预期尝试次数:', 'cyan') + ` ${info.expectedAttempts.toLocaleString()}`)
  console.log(colorize('  难度:', 'cyan') + ` ${colorize(info.difficulty, info.difficulty === 'easy' ? 'green' : info.difficulty === 'impossible' ? 'red' : 'yellow')}`)
  console.log()

  const maxAttempts = options['max'] ? parseInt(options['max'] as string, 10) : 10000000

  console.log(colorize('  开始搜索...', 'yellow'))

  const startTime = Date.now()
  const result = await searchAsync(criteria, {
    maxAttempts,
    onProgress: (attempts, elapsedMs) => {
      const rate = attempts / (elapsedMs / 1000)
      process.stdout.write(
        `\r${colors.dim}  尝试: ${attempts.toLocaleString()} | 速率: ${Math.round(rate).toLocaleString()}/s${colors.reset}`,
      )
    },
  })

  console.log()

  if (result) {
    console.log()
    console.log(colorize('  ✓ 找到匹配!', 'green'))
    console.log(`    尝试次数: ${result.attempts.toLocaleString()}`)
    console.log(`    耗时: ${result.elapsedMs}ms`)
    console.log()
    console.log(renderCard(result.bones))
    console.log(`${colors.dim}  UserId: ${result.userId}${colors.reset}`)
  } else {
    console.log()
    console.log(colorize('  ✗ 未找到匹配', 'red'))
    console.log(`  已达到最大尝试次数: ${maxAttempts.toLocaleString()}`)
  }
}

// 渲染命令
function cmdRender(args: string[]): void {
  const options = parseOptions(args)
  const userId = (options['userId'] as string) || args.find((a) => !a.startsWith('-')) || 'demo'

  const bones = roll(userId)

  console.log()
  for (let frame = 0; frame < 3; frame++) {
    const lines = renderSprite(bones, frame)
    for (const line of lines) {
      console.log(`  ${line}`)
    }
    console.log()
  }
}

// 图鉴命令
function cmdGallery(): void {
  console.log()
  console.log(colorize('  物种图鉴', 'bold'))
  console.log()

  for (const species of SPECIES) {
    const bones = roll(`gallery-${species}`)
    console.log(`  ${colorize(species.padEnd(12), 'cyan')} ${bones.rarity.padEnd(10)} ${bones.eye}`)
  }

  console.log()
  console.log(colorize('  稀有度:', 'bold'))
  for (const rarity of RARITIES) {
    console.log(`    ${rarity}`)
  }

  console.log()
  console.log(colorize('  帽子:', 'bold'))
  console.log(`    ${HATS.join(', ')}`)

  console.log()
  console.log(colorize('  眼睛:', 'bold'))
  console.log(`    ${EYES.join(' ')}`)
  console.log()
}

// 概率命令
function cmdProbability(args: string[]): void {
  const options = parseOptions(args)

  const criteria = {
    species: options['species'] as string | undefined,
    rarity: options['rarity'] as string | undefined,
    hat: options['hat'] as string | undefined,
    eye: options['eye'] as string | undefined,
    shiny: options['shiny'] ? true : undefined,
  }

  const result = calculateProbability(criteria)

  console.log()
  console.log(colorize('  概率分析', 'bold'))
  console.log()
  console.log(`  条件: ${result.description}`)
  console.log(`  概率: ${(result.probability * 100).toFixed(6)}%`)
  console.log(`  预期尝试次数: ${result.expectedAttempts.toLocaleString()}`)
  console.log()
}

// 主入口
async function main(): Promise<void> {
  const cmdArgs = args.slice(1)

  switch (command) {
    case 'generate':
    case 'g':
      cmdGenerate(cmdArgs)
      break
    case 'search':
    case 's':
      await cmdSearch(cmdArgs)
      break
    case 'render':
    case 'r':
      cmdRender(cmdArgs)
      break
    case 'gallery':
    case 'gal':
      cmdGallery()
      break
    case 'probability':
    case 'prob':
      cmdProbability(cmdArgs)
      break
    case 'help':
    case '--help':
    case '-h':
    default:
      showHelp()
      break
  }
}

main().catch((error) => {
  console.error(colorize(`错误: ${error}`, 'red'))
  process.exit(1)
})
