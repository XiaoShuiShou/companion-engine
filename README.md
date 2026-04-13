# companion-engine

> 确定性 ASCII 宠物生成引擎 — 从一个用户 ID 到一个独一无二的终端伙伴

## ⚠️ 版本兼容性

> **重要**：本项目基于 **Claude Code 2.1.89** 版本的 Buddy System 算法逆向分析实现。
>
> - ✅ 适用于 Claude Code 2.1.89
> - ❓ 其他版本可能不兼容（算法参数可能不同）
> - 🔄 如果 Claude Code 更新了 SALT 或概率参数，需要同步更新

## 它是什么？

`companion-engine` 是一个零依赖的 TypeScript 库，实现了确定性宠物生成系统。相同的输入永远产生相同的输出 —— 无需数据库，无需存储。

**灵感来源于 Claude Code 2.1.88 的 Buddy System 的核心算法。**

## 项目结构

```
companion-engine/
├── packages/
│   ├── core/        # 核心生成引擎（确定性哈希 + PRNG）
│   ├── sprites/     # ASCII 渲染引擎（18 物种 × 3 帧）
│   ├── searcher/    # 暴力搜索系统（支持取消）
│   ├── cli/         # 命令行工具
│   └── web/         # React 前端页面
```

## 快速开始

### 方式一：Web 前端（推荐）

```bash
# 克隆项目
git clone <repo>
cd companion-engine

# 安装依赖
npm install

# 先构建 workspace 包（core / sprites / searcher）
npm run build

# 启动前端开发服务器
npm run dev -w @companion-engine/web
```

默认访问 `http://localhost:5173`。如果该端口被占用，Vite 会自动切换到其他端口，请以终端输出为准。

**为什么要先执行 `npm run build`？**

这是一个 monorepo，`@companion-engine/web` 依赖 `@companion-engine/core`、`@companion-engine/sprites`、`@companion-engine/searcher` 这几个 workspace 包。它们当前在 `package.json` 中的入口都指向各自的 `dist` 构建产物，因此如果还没有先 build，就会出现类似下面的错误：

```bash
Failed to resolve entry for package "@companion-engine/searcher"
```

如果你修改了这些底层包的源码，也需要重新执行一次：

```bash
npm run build
```

**前端功能**：
- 可视化选择搜索条件（物种、稀有度、眼睛、帽子、闪光）
- 实时概率显示
- 搜索进度条
- ASCII 宠物卡片渲染
- UserId 一键复制

### 方式二：命令行

```bash
# 生成随机宠物
npm run dev -w @companion-engine/cli -- generate

# 搜索指定条件
npm run dev -w @companion-engine/cli -- search --species=dragon --rarity=legendary

# 展示图鉴
npm run dev -w @companion-engine/cli -- gallery
```

### 方式三：编程 API

```typescript
import { roll } from '@companion-engine/core'
import { renderCard } from '@companion-engine/sprites'
import { search } from '@companion-engine/searcher'

// 生成宠物
const bones = roll('your-user-id')
console.log(bones.species, bones.rarity)

// 渲染卡片
console.log(renderCard(bones))

// 搜索指定条件
const result = search({ species: 'dragon', rarity: 'legendary', shiny: true })
if (result) {
  console.log(`Found! UserId: ${result.userId}`)
}
```

## 🎯 获得 UserId 后如何使用

当你通过本工具搜索到满意的宠物后，需要将 `userId` 配置到 Claude Code 中：

### 步骤 1：复制 UserId

在前端页面搜索完成后，点击「复制」按钮获取 64 位十六进制字符串：

```
a3f2e8b1c4d5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1
```

### 步骤 2：配置 Claude Code

打开用户目录下的 `.claude.json` 文件：

```bash
# macOS / Linux
~/.claude.json

# Windows
%USERPROFILE%\.claude.json
```

### 步骤 3：修改 userId

在配置文件中找到 `userId` 字段并替换：

```json
{
  "userId": "a3f2e8b1c4d5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1",
  "otherSettings": "..."
}
```

### 步骤 4：重启 Claude Code

重启 Claude Code 后，你的宠物就会出现在终端右下角！

### 注意事项

- ⚠️ **修改 userId 会生成完全不同的宠物**（确定性算法）
- 🔄 **Claude Code 更新后可能需要重新搜索**（SALT 可能变化）
- 💾 **建议备份你喜欢的 userId**（一旦丢失无法找回相同的宠物）

### 关于宠物的 name 和 personality

宠物的**骨骼**（物种、稀有度、眼睛、帽子、闪光、属性）由 `userId` 确定性生成，但**灵魂**（name、personality）是 AI 单独生成的：

| 属性 | 来源 | 持久化 | 可修改 |
|------|------|--------|--------|
| species, rarity, eye, hat, shiny, stats | `hash(userId)` | ❌ 不存储 | ❌ 无法伪造 |
| **name** | AI 生成 | ✅ 存储在配置 | ✅ 可手动修改 |
| **personality** | AI 生成 | ✅ 存储在配置 | ✅ 可手动修改 |

**位置**：`~/.claude.json` 中的 `companion` 字段

```json
{
  "companion": {
    "name": "Sparkles",
    "personality": "A curious dragon who loves debugging",
    "hatchedAt": 1712000000000
  }
}
```

你可以直接编辑这个文件来修改宠物的名字和个性！

## 技术架构

### 确定性生成

每个宠物由 `hash(userId + salt)` 唯一确定。整个过程：

```
userId + SALT → Wyhash → uint32 seed → Mulberry32 PRNG → 所有属性
```

**为什么"骨骼"不持久化？**

这是本项目的核心设计哲学：

1. **防篡改** — 用户无法通过编辑配置文件伪造传奇宠物
2. **向前兼容** — 物种列表改动不会破坏已有宠物
3. **零存储成本** — 只存"灵魂"（AI 生成的内容），骨骼是计算的

持久化的只有 `name`、`personality`、`hatchedAt` 三个字段，而稀有度、物种、属性等全部是运行时从哈希确定性派生的。

### 概率系统

| 稀有度 | 权重 | 概率 |
|--------|------|------|
| Common | 60 | 60% |
| Uncommon | 25 | 25% |
| Rare | 10 | 10% |
| Epic | 4 | 4% |
| Legendary | 1 | 1% |

**闪光概率**: 1%

**帽子规则**: Common 品质永远没有帽子

### 属性生成

属性生成采用 **peak/dump/scatter** 三段模型：

- **peak（峰值属性）**: `floor + 50 + random(30)`，封顶 100
- **dump（谷值属性）**: `floor - 10 + random(15)`，最低 1
- **scatter（散布属性）**: `floor + random(40)`

各稀有度的 floor 值：

| 稀有度 | Floor |
|--------|-------|
| Common | 5 |
| Uncommon | 15 |
| Rare | 25 |
| Epic | 35 |
| Legendary | 50 |

这意味着 Legendary 的最低属性也有 40+，而 Common 的属性范围在 1-75 之间波动。

### 搜索空间分析

搜索空间为 2^256（32 字节随机 userId），但输出空间极其有限：

- 稀有度：5 种
- 物种：18 种
- 眼睛：6 种
- 帽子：8 种（Common 只有 none）
- 闪光：2 种

**最大组合数** = 5 × 18 × 6 × 8 × 2 = 8,640 种（远小于 2^32 的种子空间）

| 目标组合 | 概率 | 预期搜索次数 |
|----------|------|-------------|
| Legendary + Shiny | 1/10,000 | ~10,000 |
| 特定物种 + Legendary + Shiny | 1/180,000 | ~180,000 |
| 特定物种 + 特定帽子 + Legendary + Shiny | 1/1,440,000 | ~1,440,000 |

由于输入空间 2^256 远大于输出空间，每个输出组合都有近乎无穷多个输入映射到它。暴力搜索极其有效。

## API 参考

### @companion-engine/core

```typescript
// 核心生成
function roll(userId: string, salt?: string): CompanionBones
function rollFromSeed(seedString: string): CompanionBones

// 哈希函数
function hashString(str: string): number
function fnv1a(str: string): number

// PRNG
function mulberry32(seed: number): () => number

// 概率计算
function calculateProbability(criteria: SearchCriteria): {
  probability: number
  expectedAttempts: number
  description: string
}
```

### @companion-engine/sprites

```typescript
// 渲染
function renderSprite(bones: CompanionBones, frame?: number): string[]
function renderCard(bones: CompanionBones, soul?: CompanionSoul): string
function renderFace(bones: CompanionBones): string

// 动画
function createAnimator(bones: CompanionBones): Animator
```

### @companion-engine/searcher

```typescript
// 搜索
function search(criteria: SearchCriteria, options?: SearchOptions): SearchResult | null
function searchAsync(criteria: SearchCriteria, options?: SearchOptions): Promise<SearchResult | null>

// 信息
function getSearchInfo(criteria: SearchCriteria): SearchInfo
```

## 物种图鉴

| 物种 | 描述 |
|------|------|
| duck | 可爱的小鸭子 |
| goose | 高贵的鹅 |
| blob | 软绵绵的团子 |
| cat | 傲娇的猫咪 |
| dragon | 威严的龙 |
| octopus | 聪明的章鱼 |
| owl | 智慧的猫头鹰 |
| penguin | 优雅的企鹅 |
| turtle | 稳重的乌龟 |
| snail | 慢吞吞的蜗牛 |
| ghost | 神秘的幽灵 |
| axolotl | 可爱的蝾螈 |
| capybara | 佛系的水豚 |
| cactus | 坚韧的仙人掌 |
| robot | 科幻的机器人 |
| rabbit | 活泼的兔子 |
| mushroom | 魔法的蘑菇 |
| chonk | 圆润的胖猫 |

## 技术亮点

### 1. String.fromCharCode 编码绕过构建检测

源码中的 `cat` 物种使用 `String.fromCharCode(0x63, 0x61, 0x74)` 编码，因为 `"cat"` 字符串与某些构建检测的 canary 关键字冲突。检测扫描构建产物而非源码，运行时构造可以绕过。

### 2. Wyhash 在 JS 中的 BigInt 精确复刻

完整复刻了 Wyhash 算法，使用 BigInt 模拟 64 位无符号整数运算，包括 128 位乘法和 48 字节块处理。

### 3. Mulberry32 PRNG

这是一个 32 位 seeded PRNG，具有确定性、快速和良好分布的特点。通过 TestU01 的 SmallCrush 测试。

## 贡献指南

欢迎贡献！请查看 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 致谢

本项目的算法设计灵感来源于 Claude Code (Anthropic) 的 Buddy System。本项目是独立的开源实现，与 Anthropic 无关。

## License

MIT
