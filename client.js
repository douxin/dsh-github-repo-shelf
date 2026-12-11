window.__ModuleLoader__.load({
  id: '@local/repo-shelf',
  factory(require) {
    'use strict'

    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    /* ------------------------------------------------------------ copy */

    const MESSAGES = {
      zh: {
        title: 'GitHub Repos',
        subtitle: '{repos} 个仓库 · {tags} 个分类 · 最近收录 {when}',
        add: '+ 添加仓库',
        addTitle: '添加仓库',
        addBody: '粘贴 GitHub 仓库主页链接。只读取页面上渲染的 README，不抓取仓库里的其他文件。',
        addPlaceholder: 'https://github.com/owner/repo',
        addSubmit: '抓取并收录',
        addBusy: '正在抓取…',
        cancel: '取消',
        askPlaceholder: '我要一个能……',
        askSubmit: '推荐',
        askBusy: '检索中',
        askHint: '试试',
        all: '全部',
        sortRecent: '最近收录',
        sortStars: '星标最多',
        sortName: '按名称排列',
        grid: '网格',
        list: '列表',
        cta: '推荐结果',
        candidates: '{n} 个候选，按匹配度排序',
        noneTitle: '没有找到合适的仓库',
        noneBody: '「{q}」在书架的 {n} 个仓库里没有匹配项。',
        nearest: '最接近的是 ',
        back: '全部仓库',
        best: '最匹配',
        goodFor: '适合用来做',
        notIdealFor: '不适合 / 风险',
        keywords: '关键词',
        factLanguage: '语言',
        factLicense: '协议',
        factStars: '星标',
        factPush: '最近提交',
        factSource: '来源',
        factFetched: '收录',
        factStatus: '状态',
        statusReady: '已收录',
        statusPending: '编译中',
        compiling: '正在用模型读 README，生成档案…',
        compileFailed: '编译失败',
        retryCompile: '重新编译',
        delete: '删除',
        deleteConfirm: '确认删除',
        emptyTitle: '书架还是空的',
        emptyBody: '粘贴一个仓库主页链接，或者先问一句。',
        added: '已收录 {id}',
        updated: '已更新 {id}',
        deleted: '已删除 {id}',
        failed: '操作失败',
        loading: '正在读取书架…',
        retry: '重试',
        demo: '示例数据',
        open: '打开主页',
      },
      en: {
        title: 'GitHub Repos',
        subtitle: '{repos} repositories · {tags} categories · last added {when}',
        add: '+ Add repository',
        addTitle: 'Add repository',
        addBody: 'Paste a repository homepage link. Only the README rendered on that page is read.',
        addPlaceholder: 'https://github.com/owner/repo',
        addSubmit: 'Fetch and add',
        addBusy: 'Fetching…',
        cancel: 'Cancel',
        askPlaceholder: 'I need something that…',
        askSubmit: 'Recommend',
        askBusy: 'Searching',
        askHint: 'Try',
        all: 'All',
        sortRecent: 'Recently added',
        sortStars: 'Most stars',
        sortName: 'By name',
        grid: 'Grid',
        list: 'List',
        cta: 'Recommendations',
        candidates: '{n} candidates, best match first',
        noneTitle: 'Nothing fits yet',
        noneBody: 'No repository in the shelf matches "{q}" ({n} total).',
        nearest: 'Closest: ',
        back: 'All repositories',
        best: 'Best match',
        goodFor: 'Good for',
        notIdealFor: 'Risks and limits',
        keywords: 'Keywords',
        factLanguage: 'Language',
        factLicense: 'License',
        factStars: 'Stars',
        factPush: 'Last push',
        factSource: 'Source',
        factFetched: 'Added',
        factStatus: 'Status',
        statusReady: 'Ready',
        statusPending: 'Compiling',
        compiling: 'Reading the README with the model…',
        compileFailed: 'Compile failed',
        retryCompile: 'Compile again',
        delete: 'Delete',
        deleteConfirm: 'Confirm delete',
        emptyTitle: 'The shelf is empty',
        emptyBody: 'Paste a repository homepage link, or ask a question first.',
        added: 'Added {id}',
        updated: 'Updated {id}',
        deleted: 'Deleted {id}',
        failed: 'Something went wrong',
        loading: 'Reading the shelf…',
        retry: 'Retry',
        demo: 'Demo data',
        open: 'Open homepage',
      },
    }

    let translate = (key) => MESSAGES.zh[key] || key
    const t = (key) => translate(key)
    const fill = (template, vars) =>
      String(template || '').replace(/\{(\w+)\}/g, (_match, name) => (vars && name in vars ? String(vars[name]) : ''))

    /* ------------------------------------------------------------- api */

    const API_PATH = '/repo-shelf/api'

    async function callApi(op, payload, timeoutMs = 30_000) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeoutMs)
      try {
        const response = await fetch(API_PATH, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ op, ...(payload || {}) }),
          signal: controller.signal,
        })
        const text = await response.text()
        let data
        try {
          data = JSON.parse(text)
        } catch {
          throw new Error(`服务返回了非 JSON 响应（HTTP ${response.status}）`)
        }
        if (!data || !data.ok) {
          const error = new Error(data?.error?.message || `请求失败（HTTP ${response.status}）`)
          error.code = data?.error?.code
          throw error
        }
        return data.result
      } catch (error) {
        if (error && error.name === 'AbortError') throw new Error('请求超时，请重试。')
        throw error
      } finally {
        clearTimeout(timer)
      }
    }

    /* --------------------------------------------------------- helpers */

    function since(iso) {
      const time = Date.parse(String(iso || ''))
      if (!Number.isFinite(time)) return ''
      const days = Math.floor((Date.now() - time) / 86_400_000)
      if (days <= 0) return '今天'
      if (days === 1) return '昨天'
      if (days < 30) return `${days} 天前`
      if (days < 365) return `${Math.floor(days / 30)} 个月前`
      return `${Math.floor(days / 365)} 年前`
    }

    function formatStars(value) {
      const number = Number(value || 0)
      if (!number) return ''
      if (number < 1000) return String(number)
      const k = number / 1000
      return `${k >= 100 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')}k`
    }

    function factsOf(repo) {
      const parts = []
      if (repo.language) parts.push(repo.language)
      if (repo.license) parts.push(repo.license)
      const stars = formatStars(repo.stars)
      if (stars) parts.push(stars)
      return parts.join(' · ')
    }

    function slugOf(repo) {
      if (repo.owner && repo.name) return { owner: `${repo.owner}/`, name: repo.name }
      return { owner: '', name: repo.id }
    }

    function cellDelay(index) {
      return { '--i': String(Math.min(index, 14)) }
    }

    /* -------------------------------------------------------- components */

    function ShelfIcon({ size = 20, active = false }) {
      const edge = Math.max(16, Math.round(size))
      const rail = [
        ['0%', '#FF4B4F'],
        ['34%', '#FF8E36'],
        ['50%', '#FCAE41'],
        ['66%', '#A7B661'],
        ['81%', '#2ED488'],
        ['100%', '#06D18C'],
      ]
      return h(
        'span',
        {
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: size,
            height: size,
            opacity: active ? 1 : 0.88,
          },
          'aria-hidden': 'true',
        },
        h(
          'svg',
          { width: edge, height: edge, viewBox: '0 0 36 36', fill: 'none' },
          h(
            'defs',
            null,
            h(
              'linearGradient',
              { id: 'rs-sb-rail', x1: 3.4, y1: 24.2, x2: 32.6, y2: 24.2, gradientUnits: 'userSpaceOnUse' },
              rail.map(([offset, color]) => h('stop', { key: offset, offset, stopColor: color })),
            ),
            h(
              'linearGradient',
              { id: 'rs-sb-branch', x1: 18, y1: 24.2, x2: 23.6, y2: 13.2, gradientUnits: 'userSpaceOnUse' },
              h('stop', { offset: '0', stopColor: '#FF8A3A' }),
              h('stop', { offset: '0.55', stopColor: '#C02BE0' }),
              h('stop', { offset: '1', stopColor: '#7A18F0' }),
            ),
            h(
              'linearGradient',
              { id: 'rs-sb-node', x1: 23.6, y1: 8.5, x2: 23.6, y2: 17.9, gradientUnits: 'userSpaceOnUse' },
              h('stop', { offset: '0', stopColor: '#4A22D8' }),
              h('stop', { offset: '1', stopColor: '#3340B6' }),
            ),
          ),
          h('path', {
            d: 'M3.4 24.2h29.2',
            stroke: 'url(#rs-sb-rail)',
            strokeWidth: 1.9,
            strokeLinecap: 'round',
          }),
          h('path', {
            d: 'M18 24.2 23.6 13.2',
            stroke: 'url(#rs-sb-branch)',
            strokeWidth: 2.6,
            strokeLinecap: 'round',
          }),
          // Rings read as mud at 20px, so the small optical size keeps flat fills.
          h('circle', { cx: 8.2, cy: 24.2, r: 3.15, fill: '#FD4C63' }),
          h('circle', { cx: 18, cy: 24.2, r: 3.15, fill: '#FDB03F' }),
          h('circle', { cx: 27.8, cy: 24.2, r: 3.15, fill: '#22C194' }),
          h('circle', { cx: 23.6, cy: 13.2, r: 4.7, fill: 'url(#rs-sb-node)' }),
        ),
      )
    }

    function Slug({ repo }) {
      const slug = slugOf(repo)
      return h(
        'span',
        { className: 'rb-slug' },
        slug.owner ? h('span', { className: 'rb-slug-owner' }, slug.owner) : null,
        h('span', { className: 'rb-slug-name' }, slug.name),
      )
    }

    function StatusDot({ repo }) {
      if (repo.status !== 'pending') return null
      if (repo.error) return h('span', { className: 'rb-status' }, t('compileFailed'))
      return h('span', { className: 'rb-status is-live' }, t('statusPending'))
    }

    function WhyRows({ good, bad, limit = 1 }) {
      const rows = []
      const yes = (good || []).slice(0, limit)
      const no = (bad || []).slice(0, limit)
      yes.forEach((line, index) => {
        rows.push(
          h(
            'span',
            { className: 'rb-why rb-yes', key: `y${index}` },
            h('span', { className: 'rb-mark', 'aria-hidden': 'true' }, '✓'),
            h('span', null, line),
          ),
        )
      })
      no.forEach((line, index) => {
        rows.push(
          h(
            'span',
            { className: 'rb-why rb-no', key: `n${index}` },
            h('span', { className: 'rb-mark', 'aria-hidden': 'true' }, '✗'),
            h('span', null, line),
          ),
        )
      })
      return rows.length ? h('span', { className: 'rb-why-set' }, rows) : null
    }

    function Cell({ repo, index, onOpen }) {
      return h(
        'button',
        {
          type: 'button',
          className: 'rb-cell',
          style: cellDelay(index),
          onClick: () => onOpen(repo),
        },
        h(
          'span',
          { className: 'rb-cell-head' },
          h(Slug, { repo }),
          h(StatusDot, { repo }),
        ),
        h('span', { className: 'rb-summary' }, repo.summary || t('statusPending')),
        h(WhyRows, { good: repo.goodFor, bad: repo.notIdealFor }),
        h('span', { className: 'rb-facts' }, factsOf(repo)),
      )
    }

    function Row({ repo, index, onOpen }) {
      return h(
        'button',
        {
          type: 'button',
          className: 'rb-row',
          style: cellDelay(index),
          onClick: () => onOpen(repo),
        },
        h(
          'span',
          { className: 'rb-row-main' },
          h(
            'span',
            { className: 'rb-row-head' },
            h(Slug, { repo }),
            h(StatusDot, { repo }),
          ),
          h('span', { className: 'rb-summary' }, repo.summary || ''),
        ),
        h('span', { className: 'rb-row-why' }, h(WhyRows, { good: repo.goodFor, bad: repo.notIdealFor })),
        h('span', { className: 'rb-facts rb-row-facts' }, factsOf(repo)),
      )
    }

    function RecommendRow({ entry, index, onOpen }) {
      const repo = entry.repo
      return h(
        'button',
        {
          type: 'button',
          className: 'rb-result',
          style: cellDelay(index),
          onClick: () => onOpen(repo),
        },
        h(
          'span',
          { className: 'rb-result-head' },
          h(Slug, { repo }),
          index === 0 ? h('span', { className: 'rb-best' }, t('best')) : null,
        ),
        h('span', { className: 'rb-result-summary' }, repo.summary || ''),
        h(
          'span',
          { className: 'rb-why-set' },
          (entry.matched || []).map((line, position) =>
            h(
              'span',
              { className: 'rb-why rb-yes', key: `m${position}` },
              h('span', { className: 'rb-mark', 'aria-hidden': 'true' }, '✓'),
              h('span', null, line),
            ),
          ),
          entry.mismatch
            ? h(
                'span',
                { className: 'rb-why rb-no' },
                h('span', { className: 'rb-mark', 'aria-hidden': 'true' }, '✗'),
                h('span', null, entry.mismatch),
              )
            : null,
        ),
        h('span', { className: 'rb-facts' }, factsOf(repo)),
      )
    }

    function Masthead({ total, categories, latest, demo, onAdd }) {
      return h(
        'header',
        { className: 'rb-masthead' },
        h(
          'div',
          { className: 'rb-masthead-text' },
          h('h1', { className: 'rb-wordmark' }, t('title')),
          h(
            'p',
            { className: 'rb-subtitle' },
            fill(t('subtitle'), { repos: total, tags: categories, when: latest || '—' }),
            demo ? h('span', { className: 'rb-demo' }, ' · ', t('demo')) : null,
          ),
        ),
        h('button', { type: 'button', className: 'rb-primary', onClick: onAdd }, t('add')),
      )
    }

    function AskBar({ value, onChange, onSubmit, busy, inputRef }) {
      return h(
        'form',
        {
          className: 'rb-ask',
          onSubmit: (event) => {
            event.preventDefault()
            onSubmit()
          },
        },
        h('span', { className: 'rb-ask-glyph', 'aria-hidden': 'true' }, '›'),
        h('input', {
          ref: inputRef,
          className: 'rb-ask-input',
          type: 'text',
          value,
          placeholder: t('askPlaceholder'),
          'aria-label': t('askPlaceholder'),
          autoComplete: 'off',
          spellCheck: false,
          onChange: (event) => onChange(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Escape') onChange('')
          },
        }),
        h(
          'button',
          {
            type: 'submit',
            className: busy ? 'rb-ask-go is-busy' : 'rb-ask-go',
            disabled: busy || !value.trim(),
          },
          busy ? t('askBusy') : t('askSubmit'),
        ),
      )
    }

    function Toolbar({ categories, active, onCategory, sort, onSort, layout, onLayout, total }) {
      const tabs = [{ name: '__all__', count: total }, ...categories]
      return h(
        'div',
        { className: 'rb-bar' },
        h(
          'nav',
          { className: 'rb-tabs', 'aria-label': t('all') },
          tabs.map((tab) =>
            h(
              'button',
              {
                key: tab.name,
                type: 'button',
                className: active === tab.name ? 'rb-tab is-on' : 'rb-tab',
                'aria-pressed': active === tab.name,
                onClick: () => onCategory(tab.name),
              },
              tab.name === '__all__' ? t('all') : tab.name,
              h('span', { className: 'rb-tab-count' }, tab.count),
            ),
          ),
        ),
        h(
          'div',
          { className: 'rb-controls' },
          h(
            'select',
            {
              className: 'rb-select',
              value: sort,
              'aria-label': t('sortRecent'),
              onChange: (event) => onSort(event.target.value),
            },
            h('option', { value: 'recent' }, t('sortRecent')),
            h('option', { value: 'stars' }, t('sortStars')),
            h('option', { value: 'name' }, t('sortName')),
          ),
          h(
            'div',
            { className: 'rb-seg', role: 'group' },
            h(
              'button',
              {
                type: 'button',
                className: layout === 'grid' ? 'rb-seg-btn is-on' : 'rb-seg-btn',
                'aria-pressed': layout === 'grid',
                onClick: () => onLayout('grid'),
              },
              t('grid'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: layout === 'list' ? 'rb-seg-btn is-on' : 'rb-seg-btn',
                'aria-pressed': layout === 'list',
                onClick: () => onLayout('list'),
              },
              t('list'),
            ),
          ),
        ),
      )
    }

    function DetailPage({ repo, onBack, onDeleted, onRetry, backLabel }) {
      const [confirming, setConfirming] = useState(false)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')

      const retry = useCallback(async () => {
        setBusy(true)
        setError('')
        try {
          await callApi('compile', { id: repo.id }, 20_000)
          onRetry()
        } catch (problem) {
          setError(problem.message)
          setBusy(false)
        }
      }, [repo, onRetry])

      const remove = useCallback(async () => {
        setBusy(true)
        try {
          await callApi('delete', { id: repo.id })
          onDeleted(repo)
        } catch (problem) {
          setError(problem.message)
          setBusy(false)
        }
      }, [repo, onDeleted])

      const facts = [
        [t('factLanguage'), repo.language],
        [t('factLicense'), repo.license],
        [t('factStars'), repo.stars ? repo.stars.toLocaleString('en-US') : ''],
        [t('factPush'), repo.lastPush],
        [t('factSource'), repo.source === 'demo' ? t('demo') : 'README'],
        [t('factFetched'), since(repo.fetchedAt)],
        [t('factStatus'), repo.status === 'pending' ? t('statusPending') : t('statusReady')],
      ].filter(([, value]) => value)

      return h(
        'article',
        { className: 'rb-detail' },
        h(
          'div',
          { className: 'rb-detail-top' },
          h('button', { type: 'button', className: 'rb-back', onClick: onBack }, `← ${backLabel || t('back')}`),
          h(
            'div',
            { className: 'rb-detail-actions' },
            repo.url
              ? h(
                  'a',
                  { className: 'rb-link', href: repo.url, target: '_blank', rel: 'noreferrer' },
                  `${t('open')} ↗`,
                )
              : null,
            confirming
              ? h(
                  'button',
                  { type: 'button', className: 'rb-danger', disabled: busy, onClick: remove },
                  t('deleteConfirm'),
                )
              : h(
                  'button',
                  { type: 'button', className: 'rb-text-btn', onClick: () => setConfirming(true) },
                  t('delete'),
                ),
          ),
        ),
        h('h1', { className: 'rb-detail-title' }, h(Slug, { repo })),
        repo.summary ? h('p', { className: 'rb-detail-summary' }, repo.summary) : null,
        error ? h('p', { className: 'rb-error' }, error) : null,
        h(
          'div',
          { className: 'rb-detail-cols' },
          h(
            'div',
            { className: 'rb-detail-main' },
            repo.goodFor.length
              ? h(
                  'section',
                  { className: 'rb-section' },
                  h('h2', null, t('goodFor')),
                  h(
                    'ul',
                    { className: 'rb-list' },
                    repo.goodFor.map((line, index) => h('li', { key: `g${index}` }, line)),
                  ),
                )
              : null,
            repo.notIdealFor.length
              ? h(
                  'section',
                  { className: 'rb-section' },
                  h('h2', null, t('notIdealFor')),
                  h(
                    'ul',
                    { className: 'rb-list' },
                    repo.notIdealFor.map((line, index) => h('li', { key: `n${index}` }, line)),
                  ),
                )
              : null,
            repo.status === 'pending'
              ? h(
                  'section',
                  { className: 'rb-section' },
                  h('p', { className: repo.error ? 'rb-note rb-note-error' : 'rb-note' },
                    repo.error || t('compiling')),
                  repo.error
                    ? h(
                        'button',
                        { type: 'button', className: 'rb-ghost', disabled: busy, onClick: retry },
                        t('retryCompile'),
                      )
                    : null,
                )
              : null,
            repo.keywords.length
              ? h(
                  'section',
                  { className: 'rb-section' },
                  h('h2', null, t('keywords')),
                  h(
                    'p',
                    { className: 'rb-keywords' },
                    repo.keywords.map((word, index) =>
                      h('span', { key: `k${index}` }, index ? ' · ' : '', word),
                    ),
                  ),
                )
              : null,
          ),
          h(
            'aside',
            { className: 'rb-detail-facts' },
            h(
              'dl',
              null,
              facts.map(([label, value]) =>
                h(
                  'div',
                  { className: 'rb-fact', key: label },
                  h('dt', null, label),
                  h('dd', null, String(value)),
                ),
              ),
            ),
          ),
        ),
      )
    }

    function AddDialog({ onClose, onAdded }) {
      const [url, setUrl] = useState('')
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const inputRef = useRef(null)

      useEffect(() => {
        if (inputRef.current) inputRef.current.focus()
      }, [])

      const submit = useCallback(async () => {
        const value = url.trim()
        if (!value || busy) return
        setBusy(true)
        setError('')
        try {
          const result = await callApi('add', { url: value }, 40_000)
          onAdded(result)
        } catch (problem) {
          setError(problem.message)
          setBusy(false)
        }
      }, [url, busy, onAdded])

      return h(
        'div',
        {
          className: 'rb-scrim',
          onClick: (event) => {
            if (event.target === event.currentTarget && !busy) onClose()
          },
        },
        h(
          'div',
          { className: 'rb-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rb-add-title' },
          h('h2', { id: 'rb-add-title', className: 'rb-dialog-title' }, t('addTitle')),
          h('p', { className: 'rb-dialog-body' }, t('addBody')),
          h(
            'form',
            {
              onSubmit: (event) => {
                event.preventDefault()
                submit()
              },
            },
            h('input', {
              ref: inputRef,
              className: 'rb-input',
              type: 'text',
              value: url,
              placeholder: t('addPlaceholder'),
              spellCheck: false,
              autoComplete: 'off',
              disabled: busy,
              onChange: (event) => setUrl(event.target.value),
            }),
            error ? h('p', { className: 'rb-error' }, error) : null,
            h(
              'div',
              { className: 'rb-dialog-actions' },
              h(
                'button',
                { type: 'button', className: 'rb-ghost', disabled: busy, onClick: onClose },
                t('cancel'),
              ),
              h(
                'button',
                { type: 'submit', className: 'rb-primary', disabled: busy || !url.trim() },
                busy ? t('addBusy') : t('addSubmit'),
              ),
            ),
          ),
        ),
      )
    }

    function EmptyState({ onExample }) {
      const examples = ['浏览器里把 markdown 表格转成 Excel', '本地跑模型但不能联网', '在终端里做交互式 rebase']
      return h(
        'div',
        { className: 'rb-empty' },
        h('h2', null, t('emptyTitle')),
        h('p', null, t('emptyBody')),
        h(
          'div',
          { className: 'rb-examples' },
          examples.map((example) =>
            h('button', { key: example, type: 'button', className: 'rb-example', onClick: () => onExample(example) }, example),
          ),
        ),
      )
    }

    function Loading() {
      return h(
        'div',
        { className: 'rb-skeleton' },
        Array.from({ length: 6 }, (_item, index) => h('div', { className: 'rb-skeleton-cell', key: index })),
      )
    }

    /* ------------------------------------------------------------ panel */

    function Panel() {
      const [phase, setPhase] = useState('loading')
      const [error, setError] = useState('')
      const [repos, setRepos] = useState([])
      const [demo, setDemo] = useState(false)
      const [view, setView] = useState('browse')
      const [detail, setDetail] = useState(null)
      const [detailFrom, setDetailFrom] = useState('browse')
      const [category, setCategory] = useState('__all__')
      const [layout, setLayout] = useState('grid')
      const [sort, setSort] = useState('recent')
      const [query, setQuery] = useState('')
      const [answer, setAnswer] = useState(null)
      const [asking, setAsking] = useState(false)
      const [addOpen, setAddOpen] = useState(false)
      const [notice, setNotice] = useState(null)
      const inputRef = useRef(null)
      const shellRef = useRef(null)

      const load = useCallback(async () => {
        setPhase((current) => (current === 'ready' ? 'ready' : 'loading'))
        setError('')
        try {
          const result = await callApi('list')
          setRepos(result.repos || [])
          setDemo(Boolean(result.demo))
          setPhase('ready')
        } catch (problem) {
          setError(problem.message)
          setPhase('error')
        }
      }, [])

      useEffect(() => {
        load()
      }, [load])

      const flash = useCallback((text, tone) => {
        setNotice({ text, tone: tone || 'ok' })
      }, [])

      useEffect(() => {
        if (!notice) return undefined
        const timer = setTimeout(() => setNotice(null), 4200)
        return () => clearTimeout(timer)
      }, [notice])

      useEffect(() => {
        const onKey = (event) => {
          const meta = event.metaKey || event.ctrlKey
          if (meta && (event.key === 'k' || event.key === 'K')) {
            event.preventDefault()
            if (inputRef.current) inputRef.current.focus()
          }
          if (event.key === 'Escape') {
            if (addOpen) setAddOpen(false)
            else if (view === 'detail') closeDetail()
            else if (view === 'results') setView('browse')
          }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [addOpen, view, detailFrom])

      const scrollTop = useCallback(() => {
        const root = shellRef.current ? shellRef.current.closest('.rb') : null
        if (root) root.scrollTo({ top: 0, behavior: 'smooth' })
      }, [])

      const openDetail = useCallback(
        (repo, from) => {
          setDetail(repo)
          setDetailFrom(from || (view === 'results' ? 'results' : 'browse'))
          setView('detail')
          scrollTop()
        },
        [view, scrollTop],
      )

      const closeDetail = useCallback(() => {
        setView(detailFrom === 'results' && answer ? 'results' : 'browse')
        setDetail(null)
        scrollTop()
      }, [detailFrom, answer, scrollTop])

      const ask = useCallback(async () => {
        const question = query.trim()
        if (!question || asking) return
        setAsking(true)
        try {
          const result = await callApi('recommend', { question })
          setAnswer(result)
          setView('results')
          scrollTop()
        } catch (problem) {
          flash(problem.message, 'error')
        } finally {
          setAsking(false)
        }
      }, [query, asking, flash, scrollTop])

      const onAdded = useCallback(
        (result) => {
          setAddOpen(false)
          setRepos((current) => {
            const next = current.filter((repo) => repo.id !== result.repo.id)
            return [result.repo, ...next]
          })
          load()
          flash(fill(result.updated ? t('updated') : t('added'), { id: result.repo.id }))
          openDetail(result.repo, 'browse')
        },
        [flash, load, openDetail],
      )

      const onDeleted = useCallback(
        (repo) => {
          setRepos((current) => current.filter((item) => item.id !== repo.id))
          setDetail(null)
          setView('browse')
          flash(fill(t('deleted'), { id: repo.id }))
        },
        [flash],
      )

      const visible = useMemo(() => {
        let list = repos
        if (category !== '__all__') list = list.filter((repo) => repo.category === category)
        const needle = query.trim().toLowerCase()
        if (needle) {
          list = list.filter((repo) =>
            `${repo.id} ${repo.summary} ${repo.keywords.join(' ')} ${repo.goodFor.join(' ')}`
              .toLowerCase()
              .includes(needle),
          )
        }
        const sorted = [...list]
        if (sort === 'stars') sorted.sort((a, b) => (b.stars || 0) - (a.stars || 0))
        else if (sort === 'name') sorted.sort((a, b) => a.id.localeCompare(b.id))
        else sorted.sort((a, b) => String(b.fetchedAt).localeCompare(String(a.fetchedAt)))
        return sorted
      }, [repos, category, query, sort])

      const categories = useMemo(() => {
        const counts = new Map()
        for (const repo of repos) {
          const name = repo.category || '未分类'
          counts.set(name, (counts.get(name) || 0) + 1)
        }
        return [...counts.entries()]
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh'))
          .map(([name, count]) => ({ name, count }))
      }, [repos])

      // A category tab disappears with its last repository; fall back to the full list.
      useEffect(() => {
        if (category !== '__all__' && !categories.some((entry) => entry.name === category)) {
          setCategory('__all__')
        }
      }, [categories, category])

      const compiling = useMemo(
        () => repos.some((repo) => repo.status === 'pending' && !repo.error),
        [repos],
      )

      useEffect(() => {
        if (!compiling) return undefined
        const timer = setInterval(() => {
          load()
        }, 2500)
        return () => clearInterval(timer)
      }, [compiling, load])

      const detailRepo = useMemo(
        () => (detail ? repos.find((repo) => repo.id === detail.id) || detail : null),
        [detail, repos],
      )

      const latest = useMemo(() => {
        if (!repos.length) return ''
        const newest = repos.reduce((best, repo) => (String(repo.fetchedAt) > String(best) ? repo.fetchedAt : best), '')
        return since(newest)
      }, [repos])

      let body = null
      if (phase === 'loading') {
        body = h(Loading, null)
      } else if (phase === 'error') {
        body = h(
          'div',
          { className: 'rb-empty' },
          h('h2', null, t('failed')),
          h('p', null, error),
          h('button', { type: 'button', className: 'rb-primary', onClick: load }, t('retry')),
        )
      } else if (!repos.length) {
        body = h(EmptyState, {
          onExample: (example) => {
            setQuery(example)
            if (inputRef.current) inputRef.current.focus()
          },
        })
      } else if (view === 'detail' && detail) {
        body = h(DetailPage, {
          repo: detailRepo,
          onBack: closeDetail,
          onDeleted,
          onRetry: () => load(),
          backLabel: detailFrom === 'results' ? t('cta') : t('back'),
        })
      } else if (view === 'results' && answer) {
        const entries = answer.results || []
        body = h(
          'section',
          { className: 'rb-results' },
          h('button', { type: 'button', className: 'rb-back', onClick: () => setView('browse') }, `← ${t('back')}`),
          h('h2', { className: 'rb-question' }, answer.question),
          entries.length
            ? h(
                'div',
                { className: 'rb-meta-block' },
                h('p', { className: 'rb-meta' }, fill(t('candidates'), { n: entries.length })),
                answer.summary ? h('p', { className: 'rb-meta rb-meta-note' }, answer.summary) : null,
              )
            : h(
                'div',
                { className: 'rb-none' },
                h('h3', null, t('noneTitle')),
                h('p', null, answer.summary || fill(t('noneBody'), { q: answer.question, n: repos.length })),
                answer.nearest && answer.nearest.length
                  ? h(
                      'p',
                      { className: 'rb-note' },
                      t('nearest'),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'rb-inline-link',
                          onClick: () => openDetail(answer.nearest[0], 'results'),
                        },
                        answer.nearest[0].id,
                      ),
                      answer.nearest[0].summary ? `，${answer.nearest[0].summary}` : '',
                    )
                  : null,
              ),
          entries.length
            ? h(
                'div',
                { className: 'rb-results-list' },
                entries.map((entry, index) =>
                  h(RecommendRow, {
                    key: entry.repo.id,
                    entry,
                    index,
                    onOpen: (repo) => openDetail(repo, 'results'),
                  }),
                ),
              )
            : null,
        )
      } else if (layout === 'grid') {
        body = h(
          'div',
          { className: 'rb-grid' },
          visible.map((repo, index) =>
            h(Cell, { key: repo.id, repo, index, onOpen: (item) => openDetail(item, 'browse') }),
          ),
        )
      } else {
        body = h(
          'div',
          { className: 'rb-rows' },
          visible.map((repo, index) =>
            h(Row, { key: repo.id, repo, index, onOpen: (item) => openDetail(item, 'browse') }),
          ),
        )
      }

      const showToolbar = phase === 'ready' && repos.length > 0 && view === 'browse'

      return h(
        'div',
        { className: 'rb' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'rb-shell', ref: shellRef },
          h(Masthead, {
            total: repos.length,
            categories: categories.length,
            latest,
            demo,
            onAdd: () => setAddOpen(true),
          }),
          h(
            'div',
            { className: 'rb-sticky' },
            h(AskBar, {
              value: query,
              onChange: setQuery,
              onSubmit: ask,
              busy: asking,
              inputRef,
            }),
            !query.trim() && view === 'browse'
              ? h(
                  'p',
                  { className: 'rb-hint' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'rb-hint-btn',
                      onClick: () => {
                        setQuery('浏览器里把 markdown 表格转成 Excel')
                        if (inputRef.current) inputRef.current.focus()
                      },
                    },
                    `${t('askHint')}「浏览器里把 markdown 表格转成 Excel」`,
                  ),
                )
              : null,
          ),
          notice
            ? h(
                'div',
                { className: `rb-notice is-${notice.tone}`, role: 'status', 'aria-live': 'polite' },
                notice.text,
              )
            : null,
          showToolbar
            ? h(Toolbar, {
                categories,
                active: category,
                onCategory: setCategory,
                sort,
                onSort: setSort,
                layout,
                onLayout: setLayout,
                total: repos.length,
              })
            : null,
          h('div', { className: 'rb-body' }, body),
        ),
        addOpen ? h(AddDialog, { onClose: () => setAddOpen(false), onAdded }) : null,
      )
    }

    /* -------------------------------------------------------------- css */

    const CSS = `
.rb {
  --rb-bg: var(--dsw-alias-bg-base, #ffffff);
  --rb-surface: var(--dsw-alias-bg-layer-1, #ffffff);
  --rb-sunk: var(--dsw-alias-bg-layer-2, #f4f4f6);
  --rb-fg: var(--dsw-alias-label-primary, #1b1c1f);
  --rb-muted: var(--dsw-alias-label-secondary, #6a6e76);
  --rb-line: color-mix(in srgb, var(--rb-fg) 11%, transparent);
  --rb-line-strong: color-mix(in srgb, var(--rb-fg) 20%, transparent);
  --rb-brand: var(--dsw-alias-brand-primary, #2f6feb);
  --rb-brand-soft: color-mix(in srgb, var(--rb-brand) 12%, transparent);
  --rb-ok: color-mix(in srgb, var(--dsw-alias-state-success-primary, #15803d) 86%, var(--rb-fg));
  --rb-warn: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #9a5b00) 88%, var(--rb-fg));
  --rb-danger: var(--dsw-alias-state-error-primary, #c02a20);
  --rb-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --rb-fs-display: 30px;
  --rb-fs-body: 14.5px;
  --rb-fs-small: 13px;
  --rb-mono: ui-monospace, SFMono-Regular, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;

  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--rb-bg);
  color: var(--rb-fg);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  font-size: var(--rb-fs-body);
  line-height: 1.62;
  letter-spacing: -0.004em;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.rb *, .rb *::before, .rb *::after { box-sizing: border-box; }
/* :where() keeps every reset at zero specificity so component rules always win. */
.rb :where(h1, h2, h3, p, ul, li, dl, dd, dt, form, header, section, nav, aside, article) { margin: 0; padding: 0; }
.rb :where(ul) { list-style: none; }
.rb :where(button) { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.rb :where(input, select) { font: inherit; color: inherit; }
.rb button:focus-visible, .rb a:focus-visible, .rb input:focus-visible, .rb select:focus-visible {
  outline: 2px solid var(--rb-brand);
  outline-offset: 2px;
  border-radius: 4px;
}

.rb-shell {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 40px 64px;
}

/* masthead */
.rb-masthead {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding: 40px 0 0;
}
.rb-wordmark {
  font-size: var(--rb-fs-display);
  font-weight: 620;
  line-height: 1.1;
  letter-spacing: -0.022em;
}
.rb-subtitle {
  margin-top: 8px;
  font-size: var(--rb-fs-small);
  color: var(--rb-muted);
  font-variant-numeric: tabular-nums;
}
.rb-demo { color: var(--rb-muted); }

/* buttons */
.rb-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  padding: 0 14px;
  border-radius: 8px;
  background: var(--rb-fg);
  color: var(--rb-bg);
  font-size: var(--rb-fs-small);
  font-weight: 560;
  white-space: nowrap;
  transition: transform 160ms var(--rb-ease), opacity 160ms var(--rb-ease);
}
.rb-primary:hover { transform: translateY(-1px); }
.rb-primary:active { transform: translateY(0); }
.rb-primary:disabled { opacity: 0.45; cursor: default; transform: none; }
.rb-ghost {
  height: 34px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid var(--rb-line-strong);
  font-size: var(--rb-fs-small);
  transition: border-color 160ms var(--rb-ease), background-color 160ms var(--rb-ease);
}
.rb-ghost:hover { background: var(--rb-sunk); }
.rb-text-btn {
  font-size: var(--rb-fs-small);
  color: var(--rb-muted);
  transition: color 160ms var(--rb-ease);
}
.rb-text-btn:hover { color: var(--rb-danger); }
.rb-danger {
  height: 30px;
  padding: 0 12px;
  border-radius: 7px;
  border: 1px solid var(--rb-danger);
  color: var(--rb-danger);
  font-size: var(--rb-fs-small);
  font-weight: 550;
}
.rb-link {
  font-size: var(--rb-fs-small);
  color: var(--rb-muted);
  text-decoration: none;
  transition: color 160ms var(--rb-ease);
}
.rb-link:hover { color: var(--rb-brand); }

/* sticky ask */
.rb-sticky {
  position: sticky;
  top: 0;
  z-index: 20;
  padding: 26px 0 12px;
  background: var(--rb-bg);
  border-bottom: 1px solid var(--rb-line);
}
.rb-ask {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 56px;
  padding: 0 10px 0 18px;
  border: 1px solid var(--rb-line-strong);
  border-radius: 12px;
  background: var(--rb-surface);
  transition: border-color 180ms var(--rb-ease), box-shadow 180ms var(--rb-ease);
}
.rb-ask:focus-within {
  border-color: var(--rb-brand);
  box-shadow: 0 0 0 4px var(--rb-brand-soft);
}
.rb-ask-glyph {
  font-family: var(--rb-mono);
  font-size: 19px;
  line-height: 1;
  color: var(--rb-brand);
  opacity: 0.9;
  transform: translateY(-1px);
}
.rb-ask-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 15px;
  letter-spacing: -0.006em;
}
.rb-ask-input::placeholder { color: var(--rb-muted); opacity: 0.78; }
.rb-ask-go {
  height: 34px;
  padding: 0 13px;
  border-radius: 8px;
  background: var(--rb-sunk);
  color: var(--rb-muted);
  font-size: var(--rb-fs-small);
  font-weight: 550;
  transition: background-color 160ms var(--rb-ease), color 160ms var(--rb-ease);
}
.rb-ask:focus-within .rb-ask-go { background: var(--rb-fg); color: var(--rb-bg); }
.rb-ask-go:disabled { opacity: 0.6; cursor: default; }
.rb-hint {
  margin-top: 10px;
  font-size: var(--rb-fs-small);
  color: var(--rb-muted);
}
.rb-hint-btn {
  font-size: inherit;
  color: var(--rb-muted);
  text-align: left;
  transition: color 160ms var(--rb-ease);
}
.rb-hint-btn:hover { color: var(--rb-fg); }

/* toolbar */
.rb-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-top: 18px;
  border-bottom: 1px solid var(--rb-line);
}
.rb-tabs { display: flex; gap: 22px; overflow-x: auto; scrollbar-width: none; }
.rb-tabs::-webkit-scrollbar { display: none; }
.rb-tab {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 0 0 11px;
  font-size: var(--rb-fs-small);
  color: var(--rb-muted);
  white-space: nowrap;
  transition: color 160ms var(--rb-ease);
}
.rb-tab::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: transparent;
  transition: background-color 160ms var(--rb-ease);
}
.rb-tab:hover { color: var(--rb-fg); }
.rb-tab.is-on { color: var(--rb-fg); font-weight: 560; }
.rb-tab.is-on::after { background: var(--rb-brand); }
.rb-tab-count { font-size: 13px; color: var(--rb-muted); font-variant-numeric: tabular-nums; opacity: 0.62; }
.rb-controls { display: flex; align-items: center; gap: 10px; padding-bottom: 8px; }
.rb-select {
  height: 28px;
  padding: 0 26px 0 8px;
  border: 1px solid var(--rb-line);
  border-radius: 6px;
  background: transparent;
  font-size: 13px;
  color: var(--rb-muted);
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position: calc(100% - 13px) 12px, calc(100% - 9px) 12px;
  background-size: 4px 4px, 4px 4px;
  background-repeat: no-repeat;
}
.rb-seg { display: inline-flex; padding: 2px; border-radius: 7px; background: color-mix(in srgb, var(--rb-fg) 7%, transparent); }
.rb-seg-btn {
  height: 24px;
  padding: 0 10px;
  border-radius: 5px;
  font-size: 13px;
  color: var(--rb-muted);
  transition: color 160ms var(--rb-ease), background-color 160ms var(--rb-ease);
}
.rb-seg-btn.is-on { background: var(--rb-surface); color: var(--rb-fg); font-weight: 540; box-shadow: 0 1px 2px color-mix(in srgb, var(--rb-fg) 10%, transparent); }

/* grid */
.rb-body { padding-top: 2px; }
.rb-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 22px;
  border-top: 1px solid var(--rb-line);
  border-left: 1px solid var(--rb-line);
}
.rb-cell {
  border-right: 1px solid var(--rb-line);
  border-bottom: 1px solid var(--rb-line);
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-height: 188px;
  padding: 20px 20px 18px;
  text-align: left;
  background: var(--rb-bg);
  transition: background-color 170ms var(--rb-ease);
  animation: rb-rise 320ms var(--rb-ease) both;
  animation-delay: calc(var(--i, 0) * 22ms);
}
.rb-cell:hover { background: var(--rb-surface); }
.rb-cell-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.rb-slug { font-family: var(--rb-mono); font-size: 13.5px; letter-spacing: -0.01em; }
.rb-slug-owner { color: var(--rb-muted); }
.rb-slug-name { font-weight: 560; }
.rb-status { font-size: 13px; color: var(--rb-muted); white-space: nowrap; }
.rb-status.is-live { animation: rb-pulse 1.9s ease-in-out infinite; }
.rb-summary { display: block; font-size: var(--rb-fs-body); line-height: 1.55; color: var(--rb-fg); }
.rb-why-set { display: flex; flex-direction: column; gap: 5px; }
.rb-why { display: flex; gap: 7px; font-size: var(--rb-fs-small); line-height: 1.5; color: var(--rb-muted); }
.rb-why > span:last-child { min-width: 0; }
.rb-mark { flex: none; font-size: 11px; line-height: 1.7; }
.rb-yes .rb-mark { color: var(--rb-ok); }
.rb-no .rb-mark { color: var(--rb-warn); }
.rb-facts {
  margin-top: auto;
  font-size: 13px;
  color: var(--rb-muted);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.01em;
}

/* list */
.rb-rows { margin-top: 22px; border-top: 1px solid var(--rb-line); }
.rb-row {
  display: grid;
  grid-template-columns: minmax(220px, 1.1fr) minmax(0, 1.8fr) auto;
  gap: 28px;
  align-items: start;
  width: 100%;
  padding: 16px 6px;
  text-align: left;
  border-bottom: 1px solid var(--rb-line);
  transition: background-color 170ms var(--rb-ease);
  animation: rb-rise 320ms var(--rb-ease) both;
  animation-delay: calc(var(--i, 0) * 18ms);
}
.rb-row:hover { background: var(--rb-surface); }
.rb-row-main { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.rb-row-head { display: flex; align-items: baseline; gap: 10px; }
.rb-row .rb-summary { font-size: var(--rb-fs-small); color: var(--rb-muted); }
.rb-row-facts { margin: 0; white-space: nowrap; text-align: right; }

/* results */
.rb-results { padding-top: 26px; }
.rb-back {
  font-size: var(--rb-fs-small);
  color: var(--rb-muted);
  margin-bottom: 18px;
  transition: color 160ms var(--rb-ease);
}
.rb-back:hover { color: var(--rb-fg); }
.rb-question {
  font-size: 22px;
  font-weight: 580;
  line-height: 1.34;
  letter-spacing: -0.015em;
  max-width: 40ch;
  text-wrap: balance;
}
.rb-meta { margin-top: 10px; font-size: var(--rb-fs-small); color: var(--rb-muted); }
.rb-meta-block { margin-top: 10px; }
.rb-meta-block .rb-meta { margin-top: 0; }
.rb-meta-note { margin-top: 4px !important; }
.rb-results-list { margin-top: 26px; max-width: 860px; border-top: 1px solid var(--rb-line); }
.rb-result {
  display: flex;
  flex-direction: column;
  gap: 9px;
  width: 100%;
  padding: 22px 4px 20px;
  text-align: left;
  border-bottom: 1px solid var(--rb-line);
  transition: background-color 170ms var(--rb-ease);
  animation: rb-rise 320ms var(--rb-ease) both;
  animation-delay: calc(var(--i, 0) * 24ms);
}
.rb-result:hover { background: var(--rb-surface); }
.rb-result-head { display: flex; align-items: baseline; gap: 12px; }
.rb-result .rb-slug { font-size: 15px; }
.rb-best { font-size: 13px; color: var(--rb-brand); }
.rb-result-summary { font-size: var(--rb-fs-body); }
.rb-result .rb-why { font-size: 13.5px; }

/* empty + none */
.rb-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 76px 0 40px;
  max-width: 52ch;
}
.rb-empty h2 { font-size: 19px; font-weight: 580; letter-spacing: -0.02em; }
.rb-empty h3 { font-size: 17px; font-weight: 570; }
.rb-empty p { color: var(--rb-muted); font-size: var(--rb-fs-small); }
.rb-examples { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.rb-example {
  text-align: left;
  font-size: var(--rb-fs-small);
  color: var(--rb-muted);
  padding: 2px 0;
  border-bottom: 1px dashed var(--rb-line);
  transition: color 160ms var(--rb-ease), border-color 160ms var(--rb-ease);
}
.rb-example:hover { color: var(--rb-fg); border-color: var(--rb-line-strong); }
.rb-none { display: flex; flex-direction: column; gap: 10px; padding: 56px 0 24px; max-width: 56ch; }
.rb-none h3 { font-size: 19px; font-weight: 570; }
.rb-none p { color: var(--rb-muted); font-size: var(--rb-fs-small); }
.rb-note { color: var(--rb-muted); font-size: var(--rb-fs-small); }
.rb-note-error { color: var(--rb-danger); }
.rb-section .rb-ghost { margin-top: 14px; }
.rb-inline-link {
  font-family: var(--rb-mono);
  font-size: 13px;
  color: var(--rb-fg);
  border-bottom: 1px solid var(--rb-line-strong);
}

/* detail */
.rb-detail { padding-top: 26px; max-width: 980px; }
.rb-detail-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 26px; }
.rb-detail-actions { display: flex; align-items: center; gap: 16px; }
.rb-detail-title { font-family: var(--rb-mono); font-size: 24px; font-weight: 560; letter-spacing: -0.02em; }
.rb-detail-title .rb-slug-owner { color: var(--rb-muted); }
.rb-detail-summary { margin-top: 12px; font-size: 15px; line-height: 1.66; max-width: 62ch; }
.rb-detail-cols {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 220px;
  gap: 56px;
  margin-top: 34px;
}
.rb-section { padding-top: 22px; border-top: 1px solid var(--rb-line); margin-bottom: 22px; }
.rb-section h2 {
  font-size: var(--rb-fs-small);
  font-weight: 600;
  color: var(--rb-muted);
  margin-bottom: 12px;
  letter-spacing: 0.01em;
}
.rb-list { display: flex; flex-direction: column; gap: 8px; max-width: 62ch; }
.rb-list li {
  position: relative;
  padding-left: 16px;
  font-size: var(--rb-fs-body);
  line-height: 1.6;
}
.rb-list li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.72em;
  width: 6px;
  height: 1px;
  background: var(--rb-line-strong);
}
.rb-keywords { font-size: var(--rb-fs-small); color: var(--rb-muted); max-width: 62ch; }
.rb-detail-facts { padding-top: 22px; border-top: 1px solid var(--rb-line); }
.rb-fact { display: flex; justify-content: space-between; gap: 14px; padding: 7px 0; border-bottom: 1px solid var(--rb-line); }
.rb-fact:last-child { border-bottom: 0; }
.rb-fact dt { font-size: 13px; color: var(--rb-muted); }
.rb-fact dd { font-size: 13px; font-variant-numeric: tabular-nums; text-align: right; }
.rb-error { color: var(--rb-danger); font-size: var(--rb-fs-small); margin-top: 10px; }

/* notice */
.rb-notice {
  margin-top: 14px;
  padding: 9px 12px;
  border-radius: 7px;
  font-size: var(--rb-fs-small);
  background: var(--rb-sunk);
  border-left: 2px solid var(--rb-line-strong);
  animation: rb-rise 200ms var(--rb-ease) both;
}
.rb-notice.is-ok { border-left-color: var(--rb-ok); }
.rb-notice.is-error { border-left-color: var(--rb-danger); color: var(--rb-danger); }

/* dialog */
.rb-scrim {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 12vh 20px 20px;
  background: color-mix(in srgb, var(--rb-fg) 28%, transparent);
  animation: rb-fade 180ms var(--rb-ease) both;
}
.rb-dialog {
  width: min(520px, 100%);
  padding: 24px 24px 20px;
  border-radius: 14px;
  background: var(--rb-surface);
  border: 1px solid var(--rb-line);
  box-shadow: 0 24px 70px color-mix(in srgb, var(--rb-fg) 22%, transparent);
  animation: rb-pop 200ms var(--rb-ease) both;
}
.rb-dialog-title { font-size: 19px; font-weight: 590; letter-spacing: -0.02em; }
.rb-dialog-body { margin-top: 8px; font-size: var(--rb-fs-small); color: var(--rb-muted); line-height: 1.6; }
.rb-input {
  width: 100%;
  height: 42px;
  margin-top: 16px;
  padding: 0 12px;
  border: 1px solid var(--rb-line-strong);
  border-radius: 8px;
  background: var(--rb-bg);
  font-size: var(--rb-fs-body);
  outline: 0;
  transition: border-color 160ms var(--rb-ease), box-shadow 160ms var(--rb-ease);
}
.rb-input:focus { border-color: var(--rb-brand); box-shadow: 0 0 0 4px var(--rb-brand-soft); }
.rb-dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }

/* skeleton */
.rb-skeleton { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 22px; border-top: 1px solid var(--rb-line); border-left: 1px solid var(--rb-line); }
.rb-skeleton-cell { height: 170px; background: var(--rb-bg); border-right: 1px solid var(--rb-line); border-bottom: 1px solid var(--rb-line); }
.rb-skeleton-cell::after {
  content: "";
  display: block;
  height: 100%;
  background: linear-gradient(90deg, transparent, var(--rb-sunk), transparent);
  background-size: 200% 100%;
  animation: rb-sweep 1.3s linear infinite;
  opacity: 0.7;
}
@keyframes rb-rise {
  from { opacity: 0; transform: translateY(7px); }
  to { opacity: 1; transform: none; }
}
@keyframes rb-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes rb-pop { from { opacity: 0; transform: translateY(8px) scale(0.99); } to { opacity: 1; transform: none; } }
@keyframes rb-sweep { from { background-position: 200% 0; } to { background-position: -200% 0; } }
@keyframes rb-pulse { 0%, 100% { opacity: 0.42; } 50% { opacity: 0.95; } }

@media (max-width: 1080px) {
  .rb-shell { padding: 0 28px 56px; }
  .rb-grid, .rb-skeleton { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .rb-detail-cols { grid-template-columns: minmax(0, 1fr) 190px; gap: 36px; }
}
@media (max-width: 760px) {
  .rb-shell { padding: 0 18px 48px; }
  .rb-masthead { flex-direction: column; align-items: flex-start; gap: 14px; padding-top: 26px; }
  .rb-wordmark { font-size: 26px; }
  .rb-grid, .rb-skeleton { grid-template-columns: minmax(0, 1fr); }
  .rb-row { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .rb-row-facts { text-align: left; }
  .rb-bar { flex-direction: column; align-items: stretch; gap: 12px; }
  .rb-controls { padding-bottom: 10px; }
  .rb-detail-cols { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .rb-question { font-size: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .rb-cell, .rb-row, .rb-result, .rb-notice, .rb-dialog, .rb-scrim { animation: none; }
  .rb-skeleton-cell::after { animation: none; }
  .rb-status.is-live { animation: none; opacity: 0.7; }
  .rb-primary, .rb-ask, .rb-cell, .rb-row, .rb-result { transition: none; }
}
`

    /* ------------------------------------------------------------ plugin */

    return {
      inject: ['slots'],
      apply(ctx) {
        const locale = typeof ctx.get === 'function' ? ctx.get('locale') : undefined
        if (locale && typeof locale.register === 'function' && typeof locale.bind === 'function') {
          try {
            locale.register('repo-shelf', 'zh', MESSAGES.zh)
            locale.register('repo-shelf', 'en', MESSAGES.en)
            const bound = locale.bind('repo-shelf')
            translate = (key) => bound(key)
          } catch {
            // Keep the built-in Chinese copy.
          }
        }

        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: 'repo-shelf' }, Panel),
        )
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: 'repo-shelf',
              order: 60,
              label: () => t('title'),
            },
            ShelfIcon,
          ),
        )
      },
    }
  },
})
