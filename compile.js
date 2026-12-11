/**
 * README → profile. One deterministic extraction, no tool use, so it runs as a
 * single model call through the Host `llm` service rather than an agent session.
 */

export const CATEGORIES = ['前端', '工具链', '数据', 'AI', '可视化', '编辑器', '运行时', '未分类']

const SYSTEM = [
  '你是一个仓库档案的编辑。你只依据给定的 README 文本工作，README 没有写的东西一律不要编造。',
  '',
  '写作要求：',
  '- summary：一句话，不超过 40 个汉字，说清这个仓库是什么、给谁用。不要用"强大""优雅""一站式"这类营销词。',
  '- goodFor：3 到 5 条。每条是一个使用场景，以"想……""需要……"的句式开头，描述用户要解决的问题，不要罗列功能。',
  '- notIdealFor：0 到 4 条。只写 README 里读得到的限制：不支持的平台、必须依赖的外部服务、许可证约束、实验性或未完成状态。README 没提就少写或不写，宁可不写也不要猜。',
  '- keywords：8 到 14 个，中英文混合，包含同义词和开发者常用的口语说法（例如 xlsx 也要写 excel、表格），用于检索召回。',
  `- category：只能是以下之一：${CATEGORIES.join('、')}。`,
  '- language：从 README 的代码块和安装方式推断主要语言（如 TypeScript、Python、Rust）；判断不了就留空字符串。',
  '',
  '只输出一个 JSON 对象，不要代码块，不要解释，不要换行前缀：',
  '{"summary":"","category":"","goodFor":[],"notIdealFor":[],"keywords":[],"language":""}',
].join('\n')

const HEAD_LIMIT = 9_000
const TAIL_LIMIT = 3_000

/** Trim a long README around its two informative ends. */
function trimReadme(text) {
  const source = String(text || '').replace(/\r\n/g, '\n').trim()
  if (source.length <= HEAD_LIMIT + TAIL_LIMIT) return source
  return `${source.slice(0, HEAD_LIMIT)}\n\n[... README 中间部分省略 ...]\n\n${source.slice(-TAIL_LIMIT)}`
}

export function buildRequest(record) {
  const user = [
    `仓库：${record.id}`,
    `主页：${record.url}`,
    '',
    '以下是该仓库主页上渲染出来的 README 文本（已去除 HTML）：',
    '"""',
    trimReadme(record.readmeText),
    '"""',
    '',
    '按系统提示的字段要求输出 JSON。',
  ].join('\n')
  return { system: SYSTEM, user }
}

const cleanLine = (value) =>
  String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/^[-*·•]\s*/, '')
    .trim()

/** Cut at a clause boundary so a line never ends mid-word. */
function shorten(line, limit) {
  if (line.length <= limit) return line
  const cut = line.slice(0, limit)
  const stop = Math.max(
    cut.lastIndexOf('，'),
    cut.lastIndexOf('。'),
    cut.lastIndexOf('；'),
    cut.lastIndexOf(','),
    cut.lastIndexOf(';'),
    cut.lastIndexOf(' '),
  )
  return stop > limit * 0.5 ? cut.slice(0, stop) : `${cut.trim()}…`
}

const cleanList = (value, max, lengthLimit) => {
  const source = Array.isArray(value) ? value : []
  const seen = new Set()
  const out = []
  for (const item of source) {
    const line = shorten(cleanLine(item), lengthLimit)
    if (line.length < 4) continue
    const key = line.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(line)
    if (out.length >= max) break
  }
  return out
}

/** Coerce model output into the exact shape the shelf stores. */
export function normalizeProfile(value) {
  if (!value || typeof value !== 'object') return null
  const summary = cleanLine(value.summary).slice(0, 80)
  if (!summary) return null
  const category = CATEGORIES.includes(value.category) ? value.category : '未分类'
  const language = /^[\w+#.\s-]{1,24}$/.test(String(value.language || '').trim())
    ? String(value.language).trim()
    : ''
  return {
    summary,
    category,
    language,
    goodFor: cleanList(value.goodFor, 5, 60),
    notIdealFor: cleanList(value.notIdealFor, 4, 60),
    keywords: cleanList(value.keywords, 14, 18),
  }
}
