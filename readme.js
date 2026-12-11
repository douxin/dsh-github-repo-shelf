/**
 * Homepage-only ingest: take a repository homepage URL, pull the README that
 * the page already renders, and turn it into plain Markdown-ish text.
 * Nothing else from the repository is fetched.
 */

const RESERVED = new Set([
  'orgs', 'users', 'topics', 'collections', 'features', 'about', 'pricing',
  'settings', 'notifications', 'marketplace', 'sponsors', 'login', 'explore',
  'search', 'trending', 'new', 'apps',
])

/** Normalize a pasted link into `{ owner, name, url }`, or a direct document. */
export function parseTarget(input) {
  const raw = String(input || '').trim()
  if (!raw) return null
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  let url
  try {
    url = new URL(withScheme)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\./i, '').toLowerCase()

  if (host === 'raw.githubusercontent.com') {
    const parts = url.pathname.split('/').filter(Boolean)
    if (parts.length < 3) return null
    return { kind: 'document', url: url.href, owner: parts[0], name: parts[1] }
  }

  if (host !== 'github.com' && host !== 'gist.github.com') {
    return { kind: 'document', url: url.href, owner: '', name: '' }
  }
  if (host === 'gist.github.com') {
    return { kind: 'document', url: url.href, owner: '', name: '' }
  }

  const parts = url.pathname.split('/').filter(Boolean)
  if (parts.length < 2) return null
  const [owner, name] = parts
  if (RESERVED.has(owner.toLowerCase())) return null
  if (!/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(name)) return null
  return { kind: 'repo', owner, name, url: `https://github.com/${owner}/${name}` }
}

/** True when the response already is markdown rather than a rendered page. */
export function isMarkdownResponse(contentType, finalUrl) {
  const type = String(contentType || '').toLowerCase()
  if (type.includes('markdown') || type.includes('text/plain')) return true
  return /\.(md|markdown|mdown|txt)(\?|#|$)/i.test(String(finalUrl || ''))
}

/** Extract the rendered README body from a repository homepage. */
export function extractReadme(html) {
  const source = String(html || '')
  const article = sliceElement(source, 'article', /<article\b[^>]*class="[^"]*markdown-body[^"]*"/i)
  const byId = article || sliceById(source, 'div', 'readme')
  if (!byId) return ''
  return htmlToText(byId)
}

/** Rough HTML -> text conversion that keeps headings, lists and links. */
export function htmlToText(html) {
  let s = String(html || '')
  s = s.replace(/<(script|style|svg|noscript|template)[\s\S]*?<\/\1>/gi, '')
  s = s.replace(/<!--[\s\S]*?-->/g, '')
  s = s.replace(/<img\b[^>]*>/gi, '')
  s = s.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href, text) => {
    const label = plain(text)
    return label ? `[${label}](${href})` : ''
  })
  s = s.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, level, text) => {
    const label = plain(text)
    return label ? `\n\n${'#'.repeat(Number(level))} ${label}\n\n` : '\n\n'
  })
  s = s.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_m, text) => {
    const label = plain(text)
    return label ? `- ${label}\n` : ''
  })
  s = s.replace(/<br\s*\/?>/gi, '\n')
  s = s.replace(/<\/(p|div|section|blockquote|tr|pre|table)>/gi, '\n\n')
  s = s.replace(/<[^>]+>/g, '')
  s = decodeEntities(s)
  s = s.replace(/[ \t\u00a0]+/g, ' ')
  s = s.replace(/ *\n */g, '\n')
  s = s.replace(/\n{3,}/g, '\n\n')
  return s.trim()
}

/** First readable sentence, used until the compiler fills in `goodFor`. */
export function deriveSummary(text) {
  const lines = String(text || '').split('\n')
  for (const line of lines) {
    const value = line.trim()
    if (!value) continue
    if (/^(#|!\[|\[!|\||>|<|[-*]\s)/.test(value)) continue
    if (/^https?:\/\//.test(value)) continue
    const clean = value
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`~]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (clean.length < 16) continue
    return clampSentence(clean, 96)
  }
  return ''
}

/**
 * Best-effort stars and language straight off the homepage markup.
 * GitHub renders either the legacy counter span or the embedded
 * `stargazerCount` field; both are read, and a miss is not an error.
 */
export function deriveFacts(html) {
  const source = String(html || '')
  const facts = {}
  const legacy = source.match(/id="repo-stars-counter-star"[^>]*title="([\d,]+)"/i)
  const embedded = source.match(/"stargazerCount":(\d+)/)
  const raw = legacy ? legacy[1].replace(/,/g, '') : embedded ? embedded[1] : ''
  const value = Number(raw)
  if (Number.isFinite(value) && value > 0) facts.stars = value

  const language =
    source.match(/itemprop="programmingLanguage"[^>]*>\s*([^<]+?)\s*</i) ||
    source.match(/"primaryLanguage":\{[^}]*?"name":"([^"]+)"/)
  if (language) facts.language = decodeEntities(language[1]).trim()
  return facts
}

function plain(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function clampSentence(text, max) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const stop = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('. '), cut.lastIndexOf('；'), cut.lastIndexOf(';'))
  if (stop > max * 0.5) return cut.slice(0, stop + 1).trim()
  return `${cut.trim()}…`
}

function sliceElement(source, tag, openingPattern) {
  const match = openingPattern.exec(source)
  if (!match) return ''
  const open = new RegExp(`<${tag}\\b`, 'gi')
  const close = new RegExp(`</${tag}\\s*>`, 'gi')
  open.lastIndex = match.index
  let depth = 0
  let cursor = match.index
  while (cursor < source.length) {
    open.lastIndex = cursor
    close.lastIndex = cursor
    const nextOpen = open.exec(source)
    const nextClose = close.exec(source)
    if (!nextClose) return ''
    if (nextOpen && nextOpen.index < nextClose.index) {
      depth += 1
      cursor = nextOpen.index + nextOpen[0].length
      continue
    }
    depth -= 1
    cursor = nextClose.index + nextClose[0].length
    if (depth === 0) return source.slice(match.index, cursor)
  }
  return ''
}

function sliceById(source, tag, id) {
  const pattern = new RegExp(`<${tag}\\b[^>]*id="${id}"`, 'i')
  return sliceElement(source, tag, pattern)
}

function decodeEntities(text) {
  return String(text)
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => safeChar(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, code) => safeChar(Number(code)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&hellip;/g, '…')
}

function safeChar(code) {
  if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return ''
  try {
    return String.fromCodePoint(code)
  } catch {
    return ''
  }
}
