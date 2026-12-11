import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { seedRepos } from './seed.js'
import { deriveFacts, deriveSummary, extractReadme, isMarkdownResponse, parseTarget } from './readme.js'
import { buildRequest, normalizeProfile } from './compile.js'
import { callModel, parseJsonObject } from './model.js'
import { buildRankRequest, parseRanking } from './rank.js'

export const name = 'repo-shelf'
export const inject = ['webServer']

const API_PATH = '/repo-shelf/api'
const MAX_BODY = 64 * 1024
const FETCH_TIMEOUT_MS = 20_000
const README_LIMIT = 200_000

/* ------------------------------------------------------------------ store */

function dataFile() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  return path.join(home, 'repo-shelf', 'repos.json')
}

function normalize(record) {
  return {
    id: String(record.id || ''),
    owner: String(record.owner || record.id?.split('/')[0] || ''),
    name: String(record.name || record.id?.split('/')[1] || ''),
    url: String(record.url || ''),
    category: String(record.category || '未分类'),
    summary: String(record.summary || ''),
    goodFor: Array.isArray(record.goodFor) ? record.goodFor.filter(Boolean).map(String) : [],
    notIdealFor: Array.isArray(record.notIdealFor) ? record.notIdealFor.filter(Boolean).map(String) : [],
    keywords: Array.isArray(record.keywords) ? record.keywords.filter(Boolean).map(String) : [],
    language: record.language ? String(record.language) : '',
    license: record.license ? String(record.license) : '',
    stars: Number.isFinite(record.stars) ? Number(record.stars) : 0,
    lastPush: record.lastPush ? String(record.lastPush) : '',
    source: record.source ? String(record.source) : 'homepage',
    readmeText: record.readmeText ? String(record.readmeText).slice(0, README_LIMIT) : '',
    fetchedAt: record.fetchedAt || new Date().toISOString(),
    status: record.status === 'pending' || record.status === 'failed' ? record.status : 'ready',
    error: record.error ? String(record.error) : '',
  }
}

class Shelf {
  constructor(hostCtx, config) {
    this.ctx = hostCtx
    this.config = config || {}
    this.repos = []
    this.compileQueue = Promise.resolve()
    this.loading = this.#load()
  }

  async #load() {
    try {
      const raw = await readFile(dataFile(), 'utf8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.repos)) this.repos = parsed.repos.map(normalize).filter((repo) => repo.id)
    } catch {
      // No file yet; fall through to seeding.
    }
    if (!this.repos.length && this.config.seedDemo !== false) {
      const now = Date.now()
      this.repos = seedRepos.map((repo, index) =>
        normalize({
          ...repo,
          url: `https://github.com/${repo.id}`,
          source: 'demo',
          fetchedAt: new Date(now - index * 2 * 86_400_000).toISOString(),
        }),
      )
      await this.#persist()
    }
    this.#reindex()
  }

  async ready() {
    await this.loading
  }

  #reindex() {
    for (const repo of this.repos) {
      repo._index = {
        keywords: repo.keywords.join(' '),
        goodFor: repo.goodFor.join(' '),
        notIdealFor: repo.notIdealFor.join(' '),
        category: repo.category,
        summary: repo.summary,
        id: `${repo.id} ${repo.owner} ${repo.name}`,
      }
    }
  }

  async #persist() {
    const file = dataFile()
    await mkdir(path.dirname(file), { recursive: true })
    const payload = { version: 1, savedAt: new Date().toISOString(), repos: this.repos.map(storedRepo) }
    await writeFile(file, JSON.stringify(payload, null, 2), 'utf8')
  }

  list() {
    return {
      demo: this.config.seedDemo !== false && this.repos.some((repo) => repo.source === 'demo'),
      repos: this.repos.map(publicRepo).sort((a, b) => b.fetchedAt.localeCompare(a.fetchedAt)),
      categories: categoryCounts(this.repos),
    }
  }

  async recommend(question) {
    const tokens = tokenize(question)
    if (!tokens.length) {
      return { question, results: [], note: 'empty', rankedBy: 'lexical', summary: '' }
    }

    const scored = this.repos
      .map((repo) => ({ repo, score: scoreRepo(repo, tokens) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)

    const nearest = () =>
      scored.filter((item) => item.score > 0.03).slice(0, 1).map((item) => publicRepo(item.repo))

    const lexical = (summary) => {
      const hits = scored.filter((item) => item.score >= 0.06).slice(0, 6)
      if (!hits.length) {
        return { question, results: [], note: 'none', rankedBy: 'lexical', summary, nearest: nearest() }
      }
      return {
        question,
        results: hits.map(({ repo, score }) => ({
          repo: publicRepo(repo),
          score,
          matched: pickMatches(repo, tokens),
          mismatch: repo.notIdealFor[0] || '',
        })),
        note: 'ok',
        rankedBy: 'lexical',
        summary,
      }
    }

    if (!scored.length) {
      return { question, results: [], note: 'none', rankedBy: 'lexical', summary: '', nearest: [] }
    }
    if (this.config.ranking === 'lexical') return lexical('')

    const candidates = scored.slice(0, 16)
    const repos = candidates.map((item) => item.repo)
    const { system, user } = buildRankRequest(question, repos)
    const { text, error } = await callModel(this.ctx, { system, user, timeoutMs: 20_000 })
    const ranked = text ? parseRanking(text, repos) : null

    if (!ranked) {
      return lexical(
        error
          ? `模型判断不可用（${error}），以下是按词面匹配排序的结果。`
          : '模型返回异常，以下是按词面匹配排序的结果。',
      )
    }

    const byId = new Map(candidates.map((item) => [item.repo.id, item]))
    const results = ranked.results
      .map((entry) => {
        const hit = byId.get(entry.id)
        if (!hit) return null
        return {
          repo: publicRepo(hit.repo),
          score: hit.score,
          matched: entry.why ? [entry.why] : hit.repo.goodFor.slice(0, 1),
          mismatch: entry.against || '',
        }
      })
      .filter(Boolean)

    return {
      question,
      results,
      note: results.length ? 'ok' : 'none',
      rankedBy: 'model',
      summary: ranked.note || '',
      // The model already explained what is missing; a lexical "closest" would
      // contradict it.
      nearest: [],
    }
  }

  search(query) {
    const tokens = tokenize(query)
    if (!tokens.length) return this.list().repos
    return this.repos
      .map((repo) => ({ repo, score: scoreRepo(repo, tokens) }))
      .filter((item) => item.score > 0.05)
      .sort((a, b) => b.score - a.score)
      .map((item) => publicRepo(item.repo))
  }

  async add(input) {
    const target = parseTarget(input)
    if (!target) throw apiError('invalid_url', '这个链接看起来不是仓库主页，请检查后重试。')

    const response = await timedFetch(target.url)
    if (!response.ok) {
      throw apiError(
        'fetch_failed',
        response.status === 404
          ? '这个页面不存在（404），请确认仓库主页地址。'
          : `抓取主页失败（HTTP ${response.status}）。`,
      )
    }
    const contentType = response.headers.get('content-type') || ''
    const body = await response.text()

    const asMarkdown = isMarkdownResponse(contentType, response.url)
    const readme = asMarkdown ? body : extractReadme(body)
    if (!readme || readme.trim().length < 60) {
      throw apiError('no_readme', '没能在这个页面上读到 README，可能仓库主页结构不同，或该页面需要登录。')
    }

    const facts = asMarkdown ? {} : deriveFacts(body)
    const id = target.owner && target.name ? `${target.owner}/${target.name}` : new URL(target.url).pathname
    const existing = this.repos.find((repo) => repo.id === id)
    const record = normalize({
      id,
      owner: target.owner,
      name: target.name,
      url: target.url,
      category: existing?.category || '未分类',
      summary: existing?.summary || deriveSummary(readme),
      goodFor: existing?.goodFor || [],
      notIdealFor: existing?.notIdealFor || [],
      keywords: existing?.keywords || [],
      language: facts.language || existing?.language || '',
      license: existing?.license || '',
      stars: facts.stars || existing?.stars || 0,
      lastPush: existing?.lastPush || '',
      source: 'homepage',
      readmeText: readme,
      fetchedAt: new Date().toISOString(),
      status: existing?.status === 'ready' ? 'ready' : 'pending',
      error: '',
    })

    if (existing) {
      const index = this.repos.indexOf(existing)
      this.repos[index] = record
    } else {
      this.repos.push(record)
    }
    this.#reindex()
    await this.#persist()
    this.scheduleCompile(record.id)
    return { repo: publicRepo(record), updated: Boolean(existing) }
  }

  /** Compile one repository after the current one finishes. */
  scheduleCompile(id) {
    this.compileQueue = this.compileQueue
      .then(() => this.compile(id))
      .catch((error) => {
        console.warn('[repo-shelf] compile failed', error?.message || error)
      })
  }

  async compile(id) {
    const record = this.repos.find((repo) => repo.id === id)
    if (!record || !record.readmeText) return
    if (record.status === 'ready' && !record.error) return

    record.error = ''
    const { system, user } = buildRequest(record)
    const { text, error } = await callModel(this.ctx, { system, user, timeoutMs: 120_000 })

    const target = this.repos.find((repo) => repo.id === id)
    if (!target) return

    if (!text.trim()) {
      target.error = error || '模型没有返回内容。'
      await this.#persist()
      return
    }

    const profile = normalizeProfile(parseJsonObject(text))
    if (!profile) {
      target.error = '模型返回的内容不是预期的 JSON，已保留原文，可重试。'
      await this.#persist()
      return
    }

    target.summary = profile.summary
    target.category = profile.category
    target.language = profile.language || target.language
    target.goodFor = profile.goodFor
    target.notIdealFor = profile.notIdealFor
    target.keywords = profile.keywords
    target.status = 'ready'
    target.error = ''
    target.compiledAt = new Date().toISOString()
    this.#reindex()
    await this.#persist()
  }

  async remove(id) {
    const before = this.repos.length
    this.repos = this.repos.filter((repo) => repo.id !== id)
    if (this.repos.length === before) return false
    this.#reindex()
    await this.#persist()
    return true
  }
}

/* -------------------------------------------------------------- retrieval */

const FIELDS = [
  ['keywords', 5],
  ['goodFor', 4],
  ['category', 3],
  ['summary', 2.5],
  ['id', 2],
  ['notIdealFor', 1],
]
const WEIGHT_SUM = FIELDS.reduce((sum, [, weight]) => sum + weight, 0)

const STOPWORDS = new Set([
  '的', '了', '要', '能', '个', '我', '你', '有', '是', '在', '和', '一', '不', '就', '也', '这', '那',
  '把', '想', '用', '做', '什么', '怎么', '如何', '里', '中', '上', '到', '给', '被', '让', '吗', '呢',
  '吧', '啊', '很', '更', '最', '还', '都', '一个', '可以', '需要', '有没有', '哪个', '帮我', '推荐',
  'the', 'a', 'an', 'to', 'for', 'of', 'and', 'or', 'in', 'on', 'with', 'i', 'want', 'need',
])

function tokenize(text) {
  const source = String(text || '').toLowerCase()
  const tokens = new Set()
  for (const match of source.matchAll(/[a-z][a-z0-9.+#-]{1,}/g)) {
    const word = match[0]
    if (!STOPWORDS.has(word)) tokens.add(word)
  }
  for (const run of source.match(/[\u4e00-\u9fff]+/g) || []) {
    for (let i = 0; i < run.length; i += 1) {
      const char = run[i]
      if (!STOPWORDS.has(char)) tokens.add(char)
      if (i + 1 < run.length) tokens.add(run.slice(i, i + 2))
      if (i + 2 < run.length) tokens.add(run.slice(i, i + 3))
    }
  }
  return [...tokens].slice(0, 80)
}

function weightOf(token) {
  return token.length >= 2 ? 1 : 0.45
}

function scoreRepo(repo, tokens) {
  const index = repo._index || {}
  let total = 0
  for (const [field, weight] of FIELDS) {
    const haystack = index[field] || ''
    if (!haystack) continue
    let hit = 0
    let possible = 0
    for (const token of tokens) {
      const value = weightOf(token)
      possible += value
      if (haystack.includes(token)) hit += value
    }
    if (possible > 0) total += weight * (hit / possible)
  }
  return Math.round((total / WEIGHT_SUM) * 1000) / 1000
}

function pickMatches(repo, tokens) {
  const strong = tokens.filter((token) => token.length >= 2)
  const hits = repo.goodFor.filter((line) => {
    const lower = line.toLowerCase()
    return strong.some((token) => lower.includes(token))
  })
  return (hits.length ? hits : repo.goodFor).slice(0, 2)
}

function categoryCounts(repos) {
  const counts = new Map()
  for (const repo of repos) counts.set(repo.category, (counts.get(repo.category) || 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh'))
    .map(([name, count]) => ({ name, count }))
}

function storedRepo(repo) {
  const { _index, ...rest } = repo
  return rest
}

function publicRepo(repo) {
  return {
    id: repo.id,
    owner: repo.owner,
    name: repo.name,
    url: repo.url,
    category: repo.category,
    summary: repo.summary,
    goodFor: repo.goodFor,
    notIdealFor: repo.notIdealFor,
    keywords: repo.keywords,
    language: repo.language,
    license: repo.license,
    stars: repo.stars,
    lastPush: repo.lastPush,
    source: repo.source,
    readmeLength: repo.readmeText ? repo.readmeText.length : 0,
    fetchedAt: repo.fetchedAt,
    status: repo.status,
    error: repo.error,
  }
}

/* ------------------------------------------------------------------ http */

function apiError(code, message, status = 400) {
  const error = new Error(message)
  error.code = code
  error.status = status
  return error
}

async function timedFetch(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    return await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) RepoShelf/0.1',
        accept: 'text/html,application/xhtml+xml,text/markdown,text/plain;q=0.9,*/*;q=0.8',
        'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw apiError('timeout', '抓取超时，请稍后重试。', 504)
    throw apiError('network', `抓取失败：${error?.message || '网络错误'}`, 502)
  } finally {
    clearTimeout(timer)
  }
}

function sameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

function sendJson(res, status, value) {
  if (res.writableEnded) return
  const body = JSON.stringify(value)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(apiError('payload_too_large', '请求体过大。', 413))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function createHandler(shelf) {
  return async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { 'access-control-allow-origin': req.headers.origin || 'null', 'access-control-allow-headers': 'content-type', vary: 'origin' })
      res.end()
      return
    }
    if (req.method !== 'POST') {
      sendJson(res, 405, { ok: false, error: { code: 'method_not_allowed', message: '只接受 POST。' } })
      return
    }
    if (!sameOrigin(req)) {
      sendJson(res, 403, { ok: false, error: { code: 'forbidden', message: '只接受同源请求。' } })
      return
    }

    let payload = {}
    try {
      const raw = await readBody(req)
      payload = raw ? JSON.parse(raw) : {}
    } catch (error) {
      sendJson(res, error?.status || 400, {
        ok: false,
        error: { code: error?.code || 'bad_request', message: error?.message || '请求格式不正确。' },
      })
      return
    }

    try {
      await shelf.ready()
      const op = String(payload.op || '')
      if (op === 'list') {
        sendJson(res, 200, { ok: true, result: shelf.list() })
        return
      }
      if (op === 'recommend') {
        sendJson(res, 200, { ok: true, result: await shelf.recommend(String(payload.question || '')) })
        return
      }
      if (op === 'search') {
        sendJson(res, 200, { ok: true, result: { repos: shelf.search(String(payload.query || '')) } })
        return
      }
      if (op === 'add') {
        const result = await shelf.add(String(payload.url || ''))
        sendJson(res, 200, { ok: true, result })
        return
      }
      if (op === 'compile') {
        const id = String(payload.id || '')
        const record = shelf.repos.find((repo) => repo.id === id)
        if (!record) {
          sendJson(res, 404, { ok: false, error: { code: 'not_found', message: '仓库不存在。' } })
          return
        }
        record.status = 'pending'
        record.error = ''
        shelf.scheduleCompile(id)
        sendJson(res, 200, { ok: true, result: { repo: publicRepo(record) } })
        return
      }
      if (op === 'delete') {
        const removed = await shelf.remove(String(payload.id || ''))
        sendJson(res, 200, { ok: true, result: { removed } })
        return
      }
      sendJson(res, 400, { ok: false, error: { code: 'unknown_op', message: `未知操作：${op}` } })
    } catch (error) {
      sendJson(res, error?.status || 500, {
        ok: false,
        error: { code: error?.code || 'internal_error', message: error?.message || '服务异常。' },
      })
    }
  }
}

/* --------------------------------------------------------------- plugin */

export function apply(ctx, config) {
  const shelf = new Shelf(ctx, config)
  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: 'exact',
      path: API_PATH,
      handler: createHandler(shelf),
    })
    return () => dispose()
  }, 'repo-shelf: api')

  console.info('[repo-shelf] active')
}
