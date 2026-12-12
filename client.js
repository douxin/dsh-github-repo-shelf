window.__ModuleLoader__.load({
  id: 'dsh-github-repo-shelf',
  factory(require) {
    'use strict'

    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    /* ------------------------------------------------------------ copy */

    const MESSAGES = {
      zh: {
        title: 'GitHub Repos',
        subtitle: '{repos} 个仓库 · {tags} 个分类 · 更新于 {when}',
        subtitleEmpty: '暂无仓库 · 准备收录',
        compilingBanner: '正在编译 {n} 个仓库',
        add: '添加仓库',
        addTitle: '添加仓库',
        addBody: '粘贴 GitHub 仓库链接，或直接输入 owner/repo。只读取主页渲染的 README。',
        addPlaceholder: 'owner/repo 或 https://github.com/owner/repo',
        addPreview: '将抓取：{url}',
        addSubmit: '抓取并收录',
        addBusy: '正在抓取…',
        cancel: '取消',
        close: '关闭',
        clear: '清空',
        askPlaceholder: '输入需求按 Enter 让 AI 推荐，或直接输入关键词筛选仓库…',
        askSubmit: 'AI 推荐',
        askBusy: '分析中',
        askHint: '试试提问：',
        ex1: '浏览器里把 markdown 表格转成 Excel',
        ex2: '本地跑开源模型但不能联网',
        ex3: '在终端里做交互式 git rebase',
        all: '全部',
        filterCount: '筛选 {shown} / {total}',
        sortRecent: '最近收录',
        sortStars: '星标最多',
        sortName: '按名称排列',
        grid: '网格',
        list: '列表',
        cta: '推荐结果',
        back: '返回全部仓库',
        rankedModel: 'AI 深度排序',
        rankedLexical: '词面匹配排序',
        thinkingTitle: '正在结合仓库档案分析最匹配的方案…',
        candidates: '找到 {n} 个候选，按匹配度从高到低排序',
        noneTitle: '没有找到真正合适的仓库',
        noneBody: '在已收录的 {n} 个仓库里，没有找到能解决「{q}」的项目。',
        nearest: '最接近的是 ',
        best: '最佳匹配',
        bridgeTitle: '当前列表没有找到包含「{q}」的仓库',
        bridgeBody: '列表筛选按字面关键词匹配；你可以交给 AI 按语义理解需求并推荐仓库。',
        bridgeAsk: '让 AI 推荐「{q}」',
        bridgeReset: '清空筛选',
        bridgeAllCats: '在全部分类中筛选',
        goodFor: '适合用来做',
        notIdealFor: '不适合 / 风险',
        keywords: '检索关键词',
        factsTitle: '仓库信息',
        factLanguage: '语言',
        factLicense: '协议',
        factStars: '星标',
        factPush: '最近提交',
        factSource: '来源',
        factFetched: '收录时间',
        factStatus: '档案状态',
        sourceReadme: '主页 README',
        statusReady: '已就绪',
        statusPending: '编译中',
        compiling: '正在用模型读取 README 生成选型档案，完成后自动更新…',
        compileFailed: '编译失败',
        retryCompile: '重新编译',
        recompile: '重新编译档案',
        recompiling: '正在提交重新编译…',
        recompileQueued: '已提交 {id} 重新编译',
        copySlug: '复制仓库名',
        copiedSlug: '已复制',
        prevRepo: '上一个仓库',
        nextRepo: '下一个仓库',
        delete: '删除仓库',
        deleteConfirm: '确认删除',
        emptyTitle: '书架还是空的',
        emptyBody: '添加一个 GitHub 仓库开始积累你的选型记忆，或者先试试下方的场景问题。',
        added: '已收录 {id}',
        updated: '已更新 {id}',
        deleted: '已删除 {id}',
        failed: '读取书架失败',
        loading: '正在读取书架…',
        retry: '重试',
        demo: '示例数据',
        open: '打开主页',
        openGithub: '打开 GitHub',
        sinceToday: '今天',
        sinceYesterday: '昨天',
        sinceDays: '{n} 天前',
        sinceMonths: '{n} 个月前',
        sinceYears: '{n} 年前',
        errNonJson: '服务返回了非 JSON 响应（HTTP {status}）',
        errHttp: '请求失败（HTTP {status}）',
        errTimeout: '请求超时，请重试。',
      },
      en: {
        title: 'GitHub Repos',
        subtitle: '{repos} repos · {tags} categories · updated {when}',
        subtitleEmpty: 'No repositories yet',
        compilingBanner: 'Compiling {n} repos',
        add: 'Add repo',
        addTitle: 'Add repository',
        addBody: 'Paste a GitHub repository URL or type owner/repo. Only the rendered README is read.',
        addPlaceholder: 'owner/repo or https://github.com/owner/repo',
        addPreview: 'Target: {url}',
        addSubmit: 'Fetch and add',
        addBusy: 'Fetching…',
        cancel: 'Cancel',
        close: 'Close',
        clear: 'Clear',
        askPlaceholder: 'Describe what you need for AI ranking, or type keywords to filter…',
        askSubmit: 'Recommend',
        askBusy: 'Ranking',
        askHint: 'Try asking:',
        ex1: 'Convert markdown tables to Excel in the browser',
        ex2: 'Run open models locally without internet access',
        ex3: 'Interactive git rebase inside the terminal',
        all: 'All',
        filterCount: '{shown} of {total}',
        sortRecent: 'Recently added',
        sortStars: 'Most stars',
        sortName: 'By name',
        grid: 'Grid',
        list: 'List',
        cta: 'Recommendations',
        back: 'All repositories',
        rankedModel: 'AI ranked',
        rankedLexical: 'Lexical match',
        thinkingTitle: 'Evaluating repository profiles for your request…',
        candidates: '{n} candidates, ordered by fit',
        noneTitle: 'No matching repository found',
        noneBody: 'None of the {n} saved repositories fit "{q}".',
        nearest: 'Closest match: ',
        best: 'Best fit',
        bridgeTitle: 'No literal match for "{q}" in this view',
        bridgeBody: 'Inline filtering matches exact text. Ask AI to evaluate your intent across repository profiles.',
        bridgeAsk: 'Ask AI for "{q}"',
        bridgeReset: 'Clear filter',
        bridgeAllCats: 'Filter across all categories',
        goodFor: 'Good for',
        notIdealFor: 'Risks and limits',
        keywords: 'Keywords',
        factsTitle: 'Metadata',
        factLanguage: 'Language',
        factLicense: 'License',
        factStars: 'Stars',
        factPush: 'Last push',
        factSource: 'Source',
        factFetched: 'Added',
        factStatus: 'Status',
        sourceReadme: 'Homepage README',
        statusReady: 'Ready',
        statusPending: 'Compiling',
        compiling: 'Reading README with the model to build a decision profile…',
        compileFailed: 'Compile failed',
        retryCompile: 'Compile again',
        recompile: 'Recompile profile',
        recompiling: 'Queuing recompile…',
        recompileQueued: 'Queued recompile for {id}',
        copySlug: 'Copy slug',
        copiedSlug: 'Copied',
        prevRepo: 'Previous repository',
        nextRepo: 'Next repository',
        delete: 'Delete repository',
        deleteConfirm: 'Confirm delete',
        emptyTitle: 'The shelf is empty',
        emptyBody: 'Add a GitHub repository to start building your selection memory, or try a prompt below.',
        added: 'Added {id}',
        updated: 'Updated {id}',
        deleted: 'Deleted {id}',
        failed: 'Failed to load shelf',
        loading: 'Reading the shelf…',
        retry: 'Retry',
        demo: 'Demo data',
        open: 'Open homepage',
        openGithub: 'Open on GitHub',
        sinceToday: 'today',
        sinceYesterday: 'yesterday',
        sinceDays: '{n}d ago',
        sinceMonths: '{n}mo ago',
        sinceYears: '{n}y ago',
        errNonJson: 'Non-JSON response from server (HTTP {status})',
        errHttp: 'Request failed (HTTP {status})',
        errTimeout: 'Request timed out. Please try again.',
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
          throw new Error(fill(t('errNonJson'), { status: response.status }))
        }
        if (!data || !data.ok) {
          const error = new Error(data?.error?.message || fill(t('errHttp'), { status: response.status }))
          error.code = data?.error?.code
          throw error
        }
        return data.result
      } catch (error) {
        if (error && error.name === 'AbortError') throw new Error(t('errTimeout'))
        throw error
      } finally {
        clearTimeout(timer)
      }
    }

    /* --------------------------------------------------------- helpers */

    const LANG_COLORS = {
      TypeScript: '#3178c6',
      JavaScript: '#e8d44d',
      Rust: '#dea584',
      Python: '#3572a5',
      Go: '#00add8',
      'C++': '#f34b7d',
      C: '#64748b',
      Zig: '#ec915c',
      Lua: '#3b5bdb',
      Java: '#b07219',
      Swift: '#f05138',
      Kotlin: '#a97bff',
      Ruby: '#b91c1c',
      Shell: '#3fb950',
      HTML: '#e34c26',
      CSS: '#663399',
      Vue: '#41b883',
      Svelte: '#ff3e00',
    }

    function since(iso) {
      const time = Date.parse(String(iso || ''))
      if (!Number.isFinite(time)) return ''
      const days = Math.floor((Date.now() - time) / 86_400_000)
      if (days <= 0) return t('sinceToday')
      if (days === 1) return t('sinceYesterday')
      if (days < 30) return fill(t('sinceDays'), { n: days })
      if (days < 365) return fill(t('sinceMonths'), { n: Math.floor(days / 30) })
      return fill(t('sinceYears'), { n: Math.floor(days / 365) })
    }

    function formatStars(value) {
      const number = Number(value || 0)
      if (!number) return ''
      if (number < 1000) return String(number)
      const k = number / 1000
      return `${k >= 100 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')}k`
    }

    function slugOf(repo) {
      if (repo.owner && repo.name) return { owner: `${repo.owner}/`, name: repo.name }
      return { owner: '', name: repo.id }
    }

    function normalizeRepoInput(raw) {
      const text = String(raw || '').trim()
      if (!text) return { normalized: '', label: '' }
      const short = text.match(/^([a-zA-Z0-9._-]+)\/([a-zA-Z0-9._-]+)$/)
      if (short) {
        const slug = `${short[1]}/${short[2]}`
        return { normalized: `https://github.com/${slug}`, label: slug }
      }
      const gh = text.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9._-]+)\/([a-zA-Z0-9._-]+?)(?:\.git)?(?:[/?#].*)?$/i)
      if (gh) {
        const slug = `${gh[1]}/${gh[2]}`
        const normalized = /^https?:\/\//i.test(text) ? text : `https://${text}`
        return { normalized, label: slug }
      }
      return { normalized: text, label: '' }
    }

    function cellDelay(index) {
      return { '--i': String(Math.min(index, 12)) }
    }

    function onCardKeyDown(event, handler) {
      if (event.target !== event.currentTarget) return
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        handler()
      }
    }

    /* ----------------------------------------------------------- icons */

    function Icon({ name, size = 15, className = '' }) {
      const props = {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        className: className ? `rb-ico ${className}` : 'rb-ico',
        'aria-hidden': 'true',
      }
      switch (name) {
        case 'plus':
          return h('svg', props, h('path', { d: 'M12 5v14M5 12h14' }))
        case 'sparkle':
          return h(
            'svg',
            props,
            h('path', {
              d: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z',
            }),
          )
        case 'close':
          return h('svg', props, h('path', { d: 'M18 6L6 18M6 6l12 12' }))
        case 'grid':
          return h(
            'svg',
            props,
            h('rect', { x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.5 }),
            h('rect', { x: 13.5, y: 3.5, width: 7, height: 7, rx: 1.5 }),
            h('rect', { x: 3.5, y: 13.5, width: 7, height: 7, rx: 1.5 }),
            h('rect', { x: 13.5, y: 13.5, width: 7, height: 7, rx: 1.5 }),
          )
        case 'list':
          return h(
            'svg',
            props,
            h('path', { d: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01' }),
          )
        case 'star':
          return h(
            'svg',
            props,
            h('path', {
              d: 'M12 3.2l2.65 5.36 5.92.86-4.28 4.18 1.01 5.9L12 16.71 6.7 19.5l1.01-5.9-4.28-4.18 5.92-.86L12 3.2z',
            }),
          )
        case 'check':
          return h('svg', props, h('path', { d: 'M5 12.5l4.2 4.2L19 7' }))
        case 'alert':
          return h(
            'svg',
            props,
            h('path', { d: 'M12 9v4M12 17h.01' }),
            h('path', {
              d: 'M10.3 3.9L2.4 17.5a1.9 1.9 0 001.65 2.85h15.9a1.9 1.9 0 001.65-2.85L13.7 3.9a1.9 1.9 0 00-3.4 0z',
            }),
          )
        case 'external':
          return h(
            'svg',
            props,
            h('path', { d: 'M14 5h5v5M10 14L19 5M19 13v5a1.5 1.5 0 01-1.5 1.5H6.5A1.5 1.5 0 015 18V6.5A1.5 1.5 0 016.5 5h5' }),
          )
        case 'arrowLeft':
          return h('svg', props, h('path', { d: 'M19 12H5M11 6l-6 6 6 6' }))
        case 'chevronLeft':
          return h('svg', props, h('path', { d: 'M15 6l-6 6 6 6' }))
        case 'chevronRight':
          return h('svg', props, h('path', { d: 'M9 6l6 6-6 6' }))
        case 'copy':
          return h(
            'svg',
            props,
            h('rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }),
            h('path', { d: 'M5 15H4.5A1.5 1.5 0 013 13.5v-9A1.5 1.5 0 014.5 3h9A1.5 1.5 0 0115 4.5V5' }),
          )
        case 'refresh':
          return h(
            'svg',
            props,
            h('path', { d: 'M20 4v5h-5M4 20v-5h5' }),
            h('path', { d: 'M18.4 9A7 7 0 006.3 6.7L4 9M5.6 15a7 7 0 0012.1 2.3L20 15' }),
          )
        case 'trash':
          return h(
            'svg',
            props,
            h('path', { d: 'M4 7h16M10 11v6M14 11v6M9 7V4.5a1 1 0 011-1h4a1 1 0 011 1V7M6 7l1 12.5a1.5 1.5 0 001.5 1.5h7a1.5 1.5 0 001.5-1.5L18 7' }),
          )
        case 'link':
          return h(
            'svg',
            props,
            h('path', { d: 'M10 13a5 5 0 007.07 0l2.83-2.83a5 5 0 10-7.07-7.07L11.2 4.7' }),
            h('path', { d: 'M14 11a5 5 0 00-7.07 0L4.1 13.83a5 5 0 007.07 7.07l1.62-1.6' }),
          )
        case 'spinner':
          return h(
            'svg',
            { ...props, className: `rb-ico rb-spin ${className}`.trim() },
            h('path', { d: 'M12 3a9 9 0 109 9', strokeWidth: 2 }),
          )
        default:
          return null
      }
    }

    /* -------------------------------------------------------- components */

    function ShelfIcon({ size = 20, active = false, uid = 'sb' }) {
      const edge = Math.max(16, Math.round(size))
      const railId = `rs-${uid}-rail`
      const branchId = `rs-${uid}-branch`
      const nodeId = `rs-${uid}-node`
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
            flex: 'none',
            opacity: active ? 1 : 0.9,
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
              { id: railId, x1: 3.4, y1: 24.2, x2: 32.6, y2: 24.2, gradientUnits: 'userSpaceOnUse' },
              rail.map(([offset, color]) => h('stop', { key: offset, offset, stopColor: color })),
            ),
            h(
              'linearGradient',
              { id: branchId, x1: 18, y1: 24.2, x2: 23.6, y2: 13.2, gradientUnits: 'userSpaceOnUse' },
              h('stop', { offset: '0', stopColor: '#FF8A3A' }),
              h('stop', { offset: '0.55', stopColor: '#C02BE0' }),
              h('stop', { offset: '1', stopColor: '#7A18F0' }),
            ),
            h(
              'linearGradient',
              { id: nodeId, x1: 23.6, y1: 8.5, x2: 23.6, y2: 17.9, gradientUnits: 'userSpaceOnUse' },
              h('stop', { offset: '0', stopColor: '#4A22D8' }),
              h('stop', { offset: '1', stopColor: '#3340B6' }),
            ),
          ),
          h('path', {
            d: 'M3.4 24.2h29.2',
            stroke: `url(#${railId})`,
            strokeWidth: 2,
            strokeLinecap: 'round',
          }),
          h('path', {
            d: 'M18 24.2 23.6 13.2',
            stroke: `url(#${branchId})`,
            strokeWidth: 2.6,
            strokeLinecap: 'round',
          }),
          h('circle', { cx: 8.2, cy: 24.2, r: 3.15, fill: '#FD4C63' }),
          h('circle', { cx: 18, cy: 24.2, r: 3.15, fill: '#FDB03F' }),
          h('circle', { cx: 27.8, cy: 24.2, r: 3.15, fill: '#22C194' }),
          h('circle', { cx: 23.6, cy: 13.2, r: 4.7, fill: `url(#${nodeId})` }),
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

    function LangDot({ language }) {
      if (!language) return null
      const color = LANG_COLORS[language] || 'var(--rb-muted)'
      return h(
        'span',
        { className: 'rb-lang' },
        h('span', { className: 'rb-lang-dot', style: { backgroundColor: color }, 'aria-hidden': 'true' }),
        h('span', null, language),
      )
    }

    function StatusTag({ repo }) {
      if (repo.status !== 'pending') return null
      if (repo.error) {
        return h(
          'span',
          { className: 'rb-status is-err' },
          h(Icon, { name: 'alert', size: 13 }),
          h('span', null, t('compileFailed')),
        )
      }
      return h(
        'span',
        { className: 'rb-status is-live' },
        h(Icon, { name: 'spinner', size: 13 }),
        h('span', null, t('statusPending')),
      )
    }

    function WhyRows({ good, bad, limit = 1, clamp = true }) {
      const rows = []
      const yes = (good || []).slice(0, limit)
      const no = (bad || []).slice(0, limit)
      yes.forEach((line, index) => {
        rows.push(
          h(
            'div',
            { className: clamp ? 'rb-why rb-yes is-clamped' : 'rb-why rb-yes', key: `y${index}` },
            h('span', { className: 'rb-mark' }, h(Icon, { name: 'check', size: 14 })),
            h('span', { className: 'rb-why-text' }, line),
          ),
        )
      })
      no.forEach((line, index) => {
        rows.push(
          h(
            'div',
            { className: clamp ? 'rb-why rb-no is-clamped' : 'rb-why rb-no', key: `n${index}` },
            h('span', { className: 'rb-mark' }, h(Icon, { name: 'alert', size: 13 })),
            h('span', { className: 'rb-why-text' }, line),
          ),
        )
      })
      return rows.length ? h('div', { className: 'rb-why-set' }, rows) : null
    }

    function RepoMetaLine({ repo, showCategory = false }) {
      const stars = formatStars(repo.stars)
      const extras = []
      if (repo.license) extras.push(repo.license)
      if (showCategory && repo.category) extras.push(repo.category)

      return h(
        'div',
        { className: 'rb-card-foot' },
        h(
          'div',
          { className: 'rb-foot-left' },
          h(LangDot, { language: repo.language }),
          extras.length
            ? h('span', { className: 'rb-foot-extra' }, repo.language ? `· ${extras.join(' · ')}` : extras.join(' · '))
            : null,
        ),
        stars
          ? h(
              'span',
              { className: 'rb-stars' },
              h(Icon, { name: 'star', size: 13 }),
              h('span', null, stars),
            )
          : null,
      )
    }

    function Cell({ repo, index, onOpen, showCategory }) {
      return h(
        'article',
        {
          role: 'button',
          tabIndex: 0,
          className: 'rb-card',
          style: cellDelay(index),
          onClick: () => onOpen(repo),
          onKeyDown: (event) => onCardKeyDown(event, () => onOpen(repo)),
        },
        h(
          'div',
          { className: 'rb-card-head' },
          h(Slug, { repo }),
          h(
            'div',
            { className: 'rb-card-head-right' },
            h(StatusTag, { repo }),
            repo.url
              ? h(
                  'a',
                  {
                    className: 'rb-ext-icon',
                    href: repo.url,
                    target: '_blank',
                    rel: 'noreferrer',
                    title: t('openGithub'),
                    'aria-label': `${t('openGithub')} ${repo.id}`,
                    onClick: (event) => event.stopPropagation(),
                  },
                  h(Icon, { name: 'external', size: 14 }),
                )
              : null,
          ),
        ),
        h('p', { className: 'rb-card-summary' }, repo.summary || t('compiling')),
        h(WhyRows, { good: repo.goodFor, bad: repo.notIdealFor, limit: 1, clamp: true }),
        h(RepoMetaLine, { repo, showCategory }),
      )
    }

    function Row({ repo, index, onOpen, showCategory }) {
      const stars = formatStars(repo.stars)
      const extras = []
      if (repo.license) extras.push(repo.license)
      if (showCategory && repo.category) extras.push(repo.category)

      return h(
        'article',
        {
          role: 'button',
          tabIndex: 0,
          className: 'rb-row',
          style: cellDelay(index),
          onClick: () => onOpen(repo),
          onKeyDown: (event) => onCardKeyDown(event, () => onOpen(repo)),
        },
        h(
          'div',
          { className: 'rb-row-main' },
          h(
            'div',
            { className: 'rb-row-head' },
            h(Slug, { repo }),
            h(StatusTag, { repo }),
          ),
          h('p', { className: 'rb-row-summary' }, repo.summary || t('compiling')),
        ),
        h('div', { className: 'rb-row-why' }, h(WhyRows, { good: repo.goodFor, bad: repo.notIdealFor, limit: 1, clamp: true })),
        h(
          'div',
          { className: 'rb-row-right' },
          h(
            'div',
            { className: 'rb-row-meta' },
            h(LangDot, { language: repo.language }),
            extras.length ? h('span', { className: 'rb-foot-extra' }, extras.join(' · ')) : null,
            stars
              ? h(
                  'span',
                  { className: 'rb-stars' },
                  h(Icon, { name: 'star', size: 13 }),
                  h('span', null, stars),
                )
              : null,
          ),
          repo.url
            ? h(
                'a',
                {
                  className: 'rb-ext-icon',
                  href: repo.url,
                  target: '_blank',
                  rel: 'noreferrer',
                  title: t('openGithub'),
                  'aria-label': `${t('openGithub')} ${repo.id}`,
                  onClick: (event) => event.stopPropagation(),
                },
                h(Icon, { name: 'external', size: 14 }),
              )
            : null,
        ),
      )
    }

    function RecommendCard({ entry, index, onOpen }) {
      const repo = entry.repo
      const isBest = index === 0
      const stars = formatStars(repo.stars)
      return h(
        'article',
        {
          role: 'button',
          tabIndex: 0,
          className: isBest ? 'rb-result is-best' : 'rb-result',
          style: cellDelay(index),
          onClick: () => onOpen(repo),
          onKeyDown: (event) => onCardKeyDown(event, () => onOpen(repo)),
        },
        h(
          'div',
          { className: 'rb-result-top' },
          h(
            'div',
            { className: 'rb-result-id' },
            h(Slug, { repo }),
            isBest
              ? h(
                  'span',
                  { className: 'rb-best-label' },
                  h(Icon, { name: 'sparkle', size: 13 }),
                  h('span', null, t('best')),
                )
              : null,
          ),
          h(
            'div',
            { className: 'rb-result-meta' },
            h(LangDot, { language: repo.language }),
            repo.license ? h('span', { className: 'rb-foot-extra' }, repo.license) : null,
            stars
              ? h(
                  'span',
                  { className: 'rb-stars' },
                  h(Icon, { name: 'star', size: 13 }),
                  h('span', null, stars),
                )
              : null,
            repo.url
              ? h(
                  'a',
                  {
                    className: 'rb-ext-icon',
                    href: repo.url,
                    target: '_blank',
                    rel: 'noreferrer',
                    title: t('openGithub'),
                    'aria-label': `${t('openGithub')} ${repo.id}`,
                    onClick: (event) => event.stopPropagation(),
                  },
                  h(Icon, { name: 'external', size: 14 }),
                )
              : null,
          ),
        ),
        repo.summary ? h('p', { className: 'rb-result-summary' }, repo.summary) : null,
        h(
          'div',
          { className: 'rb-compare' },
          (entry.matched || []).map((line, position) =>
            h(
              'div',
              { className: 'rb-why rb-yes', key: `m${position}` },
              h('span', { className: 'rb-mark' }, h(Icon, { name: 'check', size: 14 })),
              h('span', { className: 'rb-why-text' }, line),
            ),
          ),
          entry.mismatch
            ? h(
                'div',
                { className: 'rb-why rb-no' },
                h('span', { className: 'rb-mark' }, h(Icon, { name: 'alert', size: 13 })),
                h('span', { className: 'rb-why-text' }, entry.mismatch),
              )
            : null,
        ),
      )
    }

    function Masthead({ total, categories, latest, demo, pendingCount, onAdd }) {
      const subText = total
        ? fill(t('subtitle'), { repos: total, tags: categories, when: latest || t('sinceToday') })
        : t('subtitleEmpty')

      return h(
        'header',
        { className: 'rb-masthead' },
        h(
          'div',
          { className: 'rb-masthead-brand' },
          h(ShelfIcon, { size: 28, active: true, uid: 'hd' }),
          h(
            'div',
            { className: 'rb-masthead-text' },
            h('h1', { className: 'rb-wordmark' }, t('title')),
            h(
              'p',
              { className: 'rb-subtitle' },
              subText,
              demo && total ? h('span', { className: 'rb-demo' }, ` · ${t('demo')}`) : null,
              pendingCount > 0
                ? h(
                    'span',
                    { className: 'rb-compiling-note' },
                    ' · ',
                    h(Icon, { name: 'spinner', size: 12 }),
                    ' ',
                    fill(t('compilingBanner'), { n: pendingCount }),
                  )
                : null,
            ),
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'rb-primary', onClick: onAdd },
          h(Icon, { name: 'plus', size: 15 }),
          h('span', null, t('add')),
        ),
      )
    }

    function AskBar({ value, onChange, onClear, onSubmit, busy, inputRef }) {
      const hasValue = Boolean(value.trim())
      return h(
        'form',
        {
          className: 'rb-ask',
          onSubmit: (event) => {
            event.preventDefault()
            onSubmit()
          },
        },
        h(
          'span',
          { className: 'rb-ask-lead', 'aria-hidden': 'true' },
          h(Icon, { name: busy ? 'spinner' : 'sparkle', size: 16 }),
        ),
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
            if (event.key === 'Escape' && value) {
              event.preventDefault()
              event.stopPropagation()
              onClear()
            }
          },
        }),
        value
          ? h(
              'button',
              {
                type: 'button',
                className: 'rb-ask-clear',
                title: t('clear'),
                'aria-label': t('clear'),
                onClick: onClear,
              },
              h(Icon, { name: 'close', size: 14 }),
            )
          : h('kbd', { className: 'rb-kbd', 'aria-hidden': 'true' }, '⌘K'),
        h(
          'button',
          {
            type: 'submit',
            className: hasValue ? 'rb-ask-go is-ready' : 'rb-ask-go',
            disabled: busy || !hasValue,
          },
          busy ? t('askBusy') : t('askSubmit'),
        ),
      )
    }

    function Toolbar({
      categories,
      active,
      onCategory,
      sort,
      onSort,
      layout,
      onLayout,
      total,
      shownCount,
      isFiltered,
    }) {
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
              h('span', null, tab.name === '__all__' ? t('all') : tab.name),
              h('span', { className: 'rb-tab-count' }, tab.count),
            ),
          ),
        ),
        h(
          'div',
          { className: 'rb-controls' },
          isFiltered
            ? h('span', { className: 'rb-filter-count' }, fill(t('filterCount'), { shown: shownCount, total }))
            : null,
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
              h(Icon, { name: 'grid', size: 13 }),
              h('span', null, t('grid')),
            ),
            h(
              'button',
              {
                type: 'button',
                className: layout === 'list' ? 'rb-seg-btn is-on' : 'rb-seg-btn',
                'aria-pressed': layout === 'list',
                onClick: () => onLayout('list'),
              },
              h(Icon, { name: 'list', size: 13 }),
              h('span', null, t('list')),
            ),
          ),
        ),
      )
    }

    function DetailDrawer({
      repo,
      list,
      onSelect,
      onClose,
      onDeleted,
      onRecompile,
      onKeyword,
      confirming,
      setConfirming,
    }) {
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const [copied, setCopied] = useState(false)

      useEffect(() => {
        setConfirming(false)
        setError('')
        setCopied(false)
        setBusy(false)
      }, [repo.id])

      const currentIndex = useMemo(
        () => list.findIndex((item) => item.id === repo.id),
        [list, repo.id],
      )
      const hasPrev = currentIndex > 0
      const hasNext = currentIndex >= 0 && currentIndex < list.length - 1

      const goPrev = useCallback(() => {
        if (hasPrev) onSelect(list[currentIndex - 1])
      }, [hasPrev, list, currentIndex, onSelect])

      const goNext = useCallback(() => {
        if (hasNext) onSelect(list[currentIndex + 1])
      }, [hasNext, list, currentIndex, onSelect])

      const recompile = useCallback(async () => {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          await callApi('compile', { id: repo.id }, 20_000)
          onRecompile(repo)
        } catch (problem) {
          setError(problem.message)
        } finally {
          setBusy(false)
        }
      }, [repo, busy, onRecompile])

      const remove = useCallback(async () => {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          await callApi('delete', { id: repo.id })
          onDeleted(repo)
        } catch (problem) {
          setError(problem.message)
          setBusy(false)
        }
      }, [repo, busy, onDeleted])

      const copySlug = useCallback(async () => {
        let ok = false
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(repo.id)
            ok = true
          }
        } catch {
          // Fall back to textarea selection when clipboard API is blocked.
        }
        if (!ok && typeof document !== 'undefined') {
          try {
            const ta = document.createElement('textarea')
            ta.value = repo.id
            ta.setAttribute('readonly', '')
            ta.style.position = 'fixed'
            ta.style.opacity = '0'
            document.body.appendChild(ta)
            ta.select()
            ok = document.execCommand('copy')
            document.body.removeChild(ta)
          } catch {
            ok = false
          }
        }
        if (ok) {
          setCopied(true)
          setTimeout(() => setCopied(false), 1800)
        }
      }, [repo.id])

      const facts = [
        [t('factLanguage'), repo.language ? h(LangDot, { language: repo.language }) : ''],
        [t('factStars'), repo.stars ? repo.stars.toLocaleString('en-US') : ''],
        [t('factLicense'), repo.license],
        [t('factPush'), repo.lastPush],
        [t('factFetched'), since(repo.fetchedAt)],
        [t('factSource'), repo.source === 'demo' ? t('demo') : t('sourceReadme')],
        [t('factStatus'), repo.status === 'pending' ? (repo.error ? t('compileFailed') : t('statusPending')) : t('statusReady')],
      ].filter(([, value]) => Boolean(value))

      const canRecompile = repo.readmeLength > 0 && !(repo.status === 'pending' && !repo.error)

      return h(
        'div',
        {
          className: 'rb-drawer-scrim',
          onClick: (event) => {
            if (event.target === event.currentTarget) onClose()
          },
        },
        h(
          'aside',
          {
            className: 'rb-drawer',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'rb-drawer-title',
          },
          h(
            'div',
            { className: 'rb-drawer-bar' },
            h(
              'div',
              { className: 'rb-drawer-nav' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'rb-icon-btn',
                  disabled: !hasPrev,
                  title: t('prevRepo'),
                  'aria-label': t('prevRepo'),
                  onClick: goPrev,
                },
                h(Icon, { name: 'chevronLeft', size: 16 }),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'rb-icon-btn',
                  disabled: !hasNext,
                  title: t('nextRepo'),
                  'aria-label': t('nextRepo'),
                  onClick: goNext,
                },
                h(Icon, { name: 'chevronRight', size: 16 }),
              ),
              currentIndex >= 0
                ? h('span', { className: 'rb-drawer-pos' }, `${currentIndex + 1} / ${list.length}`)
                : null,
              repo.category ? h('span', { className: 'rb-drawer-cat' }, `· ${repo.category}`) : null,
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'rb-icon-btn',
                title: t('close'),
                'aria-label': t('close'),
                onClick: onClose,
              },
              h(Icon, { name: 'close', size: 16 }),
            ),
          ),
          h(
            'div',
            { className: 'rb-drawer-scroll' },
            h('h2', { id: 'rb-drawer-title', className: 'rb-drawer-title' }, h(Slug, { repo })),
            repo.summary ? h('p', { className: 'rb-drawer-summary' }, repo.summary) : null,
            h(
              'div',
              { className: 'rb-drawer-actions' },
              repo.url
                ? h(
                    'a',
                    { className: 'rb-btn-brand-soft', href: repo.url, target: '_blank', rel: 'noreferrer' },
                    h('span', null, t('openGithub')),
                    h(Icon, { name: 'external', size: 14 }),
                  )
                : null,
              h(
                'button',
                { type: 'button', className: 'rb-ghost', onClick: copySlug },
                h(Icon, { name: copied ? 'check' : 'copy', size: 14 }),
                h('span', null, copied ? t('copiedSlug') : t('copySlug')),
              ),
            ),
            error ? h('p', { className: 'rb-error-banner' }, error) : null,
            repo.status === 'pending'
              ? h(
                  'div',
                  { className: repo.error ? 'rb-compile-box is-err' : 'rb-compile-box' },
                  h(
                    'div',
                    { className: 'rb-compile-msg' },
                    h(Icon, { name: repo.error ? 'alert' : 'spinner', size: 15 }),
                    h('span', null, repo.error || t('compiling')),
                  ),
                  repo.error
                    ? h(
                        'button',
                        { type: 'button', className: 'rb-ghost', disabled: busy, onClick: recompile },
                        h(Icon, { name: 'refresh', size: 14 }),
                        h('span', null, t('retryCompile')),
                      )
                    : null,
                )
              : null,
            facts.length
              ? h(
                  'section',
                  { className: 'rb-dsec' },
                  h('h3', { className: 'rb-dsec-title' }, t('factsTitle')),
                  h(
                    'dl',
                    { className: 'rb-facts-grid' },
                    facts.map(([label, value]) =>
                      h(
                        'div',
                        { className: 'rb-fact-cell', key: label },
                        h('dt', null, label),
                        h('dd', null, typeof value === 'string' ? value : value),
                      ),
                    ),
                  ),
                )
              : null,
            repo.goodFor.length
              ? h(
                  'section',
                  { className: 'rb-dsec' },
                  h('h3', { className: 'rb-dsec-title' }, t('goodFor')),
                  h(
                    'ul',
                    { className: 'rb-dlist' },
                    repo.goodFor.map((line, index) =>
                      h(
                        'li',
                        { key: `g${index}`, className: 'rb-yes' },
                        h('span', { className: 'rb-mark' }, h(Icon, { name: 'check', size: 14 })),
                        h('span', null, line),
                      ),
                    ),
                  ),
                )
              : null,
            repo.notIdealFor.length
              ? h(
                  'section',
                  { className: 'rb-dsec' },
                  h('h3', { className: 'rb-dsec-title' }, t('notIdealFor')),
                  h(
                    'ul',
                    { className: 'rb-dlist' },
                    repo.notIdealFor.map((line, index) =>
                      h(
                        'li',
                        { key: `n${index}`, className: 'rb-no' },
                        h('span', { className: 'rb-mark' }, h(Icon, { name: 'alert', size: 13 })),
                        h('span', null, line),
                      ),
                    ),
                  ),
                )
              : null,
            repo.keywords.length
              ? h(
                  'section',
                  { className: 'rb-dsec' },
                  h('h3', { className: 'rb-dsec-title' }, t('keywords')),
                  h(
                    'div',
                    { className: 'rb-kw-list' },
                    repo.keywords.map((word, index) =>
                      h(
                        'button',
                        {
                          key: `k${index}`,
                          type: 'button',
                          className: 'rb-kw-btn',
                          onClick: () => onKeyword(word),
                        },
                        word,
                      ),
                    ),
                  ),
                )
              : null,
          ),
          h(
            'div',
            { className: 'rb-drawer-foot' },
            h(
              'div',
              { className: 'rb-drawer-foot-left' },
              canRecompile
                ? h(
                    'button',
                    { type: 'button', className: 'rb-ghost', disabled: busy, onClick: recompile },
                    h(Icon, { name: busy ? 'spinner' : 'refresh', size: 14 }),
                    h('span', null, busy ? t('recompiling') : t('recompile')),
                  )
                : null,
            ),
            h(
              'div',
              { className: 'rb-drawer-foot-right' },
              confirming
                ? h(
                    'div',
                    { className: 'rb-confirm-pair' },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'rb-ghost',
                        disabled: busy,
                        onClick: () => setConfirming(false),
                      },
                      t('cancel'),
                    ),
                    h(
                      'button',
                      { type: 'button', className: 'rb-danger', disabled: busy, onClick: remove },
                      busy ? h(Icon, { name: 'spinner', size: 13 }) : null,
                      h('span', null, t('deleteConfirm')),
                    ),
                  )
                : h(
                    'button',
                    { type: 'button', className: 'rb-text-danger', onClick: () => setConfirming(true) },
                    h(Icon, { name: 'trash', size: 14 }),
                    h('span', null, t('delete')),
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

      const parsed = useMemo(() => normalizeRepoInput(url), [url])

      const submit = useCallback(async () => {
        if (!parsed.normalized || busy) return
        setBusy(true)
        setError('')
        try {
          const result = await callApi('add', { url: parsed.normalized }, 40_000)
          onAdded(result)
        } catch (problem) {
          setError(problem.message)
          setBusy(false)
        }
      }, [parsed.normalized, busy, onAdded])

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
          h(
            'div',
            { className: 'rb-dialog-head' },
            h('h2', { id: 'rb-add-title', className: 'rb-dialog-title' }, t('addTitle')),
            h(
              'button',
              {
                type: 'button',
                className: 'rb-icon-btn',
                disabled: busy,
                title: t('close'),
                'aria-label': t('close'),
                onClick: onClose,
              },
              h(Icon, { name: 'close', size: 16 }),
            ),
          ),
          h('p', { className: 'rb-dialog-body' }, t('addBody')),
          h(
            'form',
            {
              onSubmit: (event) => {
                event.preventDefault()
                submit()
              },
            },
            h(
              'div',
              { className: 'rb-input-wrap' },
              h('span', { className: 'rb-input-lead', 'aria-hidden': 'true' }, h(Icon, { name: 'link', size: 15 })),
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
            ),
            parsed.label
              ? h('p', { className: 'rb-input-preview' }, fill(t('addPreview'), { url: `https://github.com/${parsed.label}` }))
              : null,
            error ? h('p', { className: 'rb-error-banner' }, error) : null,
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
                { type: 'submit', className: 'rb-primary', disabled: busy || !parsed.normalized },
                busy ? h(Icon, { name: 'spinner', size: 14 }) : null,
                h('span', null, busy ? t('addBusy') : t('addSubmit')),
              ),
            ),
          ),
        ),
      )
    }

    function EmptyState({ onAdd, onExample }) {
      const examples = [t('ex1'), t('ex2'), t('ex3')]
      return h(
        'div',
        { className: 'rb-empty' },
        h('h2', null, t('emptyTitle')),
        h('p', null, t('emptyBody')),
        h(
          'div',
          { className: 'rb-empty-cta' },
          h(
            'button',
            { type: 'button', className: 'rb-primary', onClick: onAdd },
            h(Icon, { name: 'plus', size: 15 }),
            h('span', null, t('add')),
          ),
        ),
        h(
          'div',
          { className: 'rb-examples' },
          examples.map((example) =>
            h(
              'button',
              { key: example, type: 'button', className: 'rb-example', onClick: () => onExample(example) },
              h(Icon, { name: 'sparkle', size: 13 }),
              h('span', null, example),
            ),
          ),
        ),
      )
    }

    function FilterBridge({ query, hasCategory, onAsk, onReset, onAllCategories }) {
      return h(
        'div',
        { className: 'rb-bridge' },
        h('h2', null, fill(t('bridgeTitle'), { q: query.trim() })),
        h('p', null, t('bridgeBody')),
        h(
          'div',
          { className: 'rb-bridge-actions' },
          h(
            'button',
            { type: 'button', className: 'rb-primary', onClick: onAsk },
            h(Icon, { name: 'sparkle', size: 15 }),
            h('span', null, fill(t('bridgeAsk'), { q: query.trim() })),
          ),
          hasCategory
            ? h(
                'button',
                { type: 'button', className: 'rb-ghost', onClick: onAllCategories },
                t('bridgeAllCats'),
              )
            : null,
          h(
            'button',
            { type: 'button', className: 'rb-text-btn', onClick: onReset },
            t('bridgeReset'),
          ),
        ),
      )
    }

    function Loading() {
      return h(
        'div',
        { className: 'rb-skeleton', 'aria-label': t('loading') },
        Array.from({ length: 6 }, (_item, index) => h('div', { className: 'rb-skeleton-cell', key: index })),
      )
    }

    function ThinkingState({ question }) {
      return h(
        'section',
        { className: 'rb-results' },
        h('h2', { className: 'rb-question' }, question),
        h(
          'p',
          { className: 'rb-thinking-status' },
          h(Icon, { name: 'spinner', size: 14 }),
          h('span', null, t('thinkingTitle')),
        ),
        h(
          'div',
          { className: 'rb-results-skeleton' },
          Array.from({ length: 3 }, (_item, index) => h('div', { className: 'rb-skeleton-row', key: index })),
        ),
      )
    }

    function Toast({ notice, onDismiss }) {
      if (!notice) return null
      return h(
        'div',
        { className: `rb-toast is-${notice.tone}`, role: 'status', 'aria-live': 'polite' },
        h(Icon, { name: notice.tone === 'error' ? 'alert' : 'check', size: 15 }),
        h('span', { className: 'rb-toast-text' }, notice.text),
        h(
          'button',
          {
            type: 'button',
            className: 'rb-toast-close',
            'aria-label': t('close'),
            onClick: onDismiss,
          },
          h(Icon, { name: 'close', size: 14 }),
        ),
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
      const [drawerConfirming, setDrawerConfirming] = useState(false)
      const [category, setCategory] = useState('__all__')
      const [layout, setLayout] = useState('grid')
      const [sort, setSort] = useState('recent')
      const [query, setQuery] = useState('')
      const [askedQuestion, setAskedQuestion] = useState('')
      const [answer, setAnswer] = useState(null)
      const [asking, setAsking] = useState(false)
      const [addOpen, setAddOpen] = useState(false)
      const [notice, setNotice] = useState(null)
      const [stuck, setStuck] = useState(false)
      const inputRef = useRef(null)
      const shellRef = useRef(null)
      const sentinelRef = useRef(null)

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

      useEffect(() => {
        const sentinel = sentinelRef.current
        if (!sentinel || typeof IntersectionObserver !== 'function') return undefined
        const root = shellRef.current ? shellRef.current.closest('.rb') : null
        const observer = new IntersectionObserver(
          (entries) => {
            const entry = entries[0]
            if (entry) setStuck(!entry.isIntersecting)
          },
          { root, threshold: 0 },
        )
        observer.observe(sentinel)
        return () => observer.disconnect()
      }, [])

      const flash = useCallback((text, tone) => {
        setNotice({ text, tone: tone || 'ok' })
      }, [])

      useEffect(() => {
        if (!notice) return undefined
        const timer = setTimeout(() => setNotice(null), 4200)
        return () => clearTimeout(timer)
      }, [notice])

      const visible = useMemo(() => {
        let list = repos
        if (category !== '__all__') list = list.filter((repo) => repo.category === category)
        const needle = query.trim().toLowerCase()
        if (needle) {
          list = list.filter((repo) =>
            `${repo.id} ${repo.summary} ${repo.category} ${repo.language} ${repo.keywords.join(' ')} ${repo.goodFor.join(' ')}`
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

      const drawerList = useMemo(() => {
        if (detailFrom === 'results' && answer && Array.isArray(answer.results)) {
          return answer.results.map((entry) => entry.repo)
        }
        return visible
      }, [detailFrom, answer, visible])

      const detailRepo = useMemo(
        () => (detail ? repos.find((repo) => repo.id === detail.id) || detail : null),
        [detail, repos],
      )

      const scrollTop = useCallback(() => {
        const root = shellRef.current ? shellRef.current.closest('.rb') : null
        if (root) root.scrollTo({ top: 0, behavior: 'smooth' })
      }, [])

      const openDetail = useCallback(
        (repo, from) => {
          setDetail(repo)
          setDetailFrom(from || (view === 'results' ? 'results' : 'browse'))
        },
        [view],
      )

      const closeDetail = useCallback(() => {
        setDetail(null)
        setDrawerConfirming(false)
      }, [])

      const exitResults = useCallback(() => {
        setView('browse')
        setQuery('')
      }, [])

      useEffect(() => {
        const onKey = (event) => {
          const meta = event.metaKey || event.ctrlKey
          if (meta && (event.key === 'k' || event.key === 'K')) {
            event.preventDefault()
            if (addOpen) setAddOpen(false)
            if (detailRepo) closeDetail()
            if (inputRef.current) inputRef.current.focus()
            return
          }
          if (event.key === 'Escape') {
            if (addOpen) {
              setAddOpen(false)
            } else if (drawerConfirming) {
              setDrawerConfirming(false)
            } else if (detailRepo) {
              closeDetail()
            } else if (view === 'results') {
              exitResults()
            }
            return
          }
          if (!addOpen && detailRepo && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            const active = document.activeElement
            const tag = active ? active.tagName : ''
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active?.isContentEditable) return
            const index = drawerList.findIndex((item) => item.id === detailRepo.id)
            if (index < 0) return
            if (event.key === 'ArrowLeft' && index > 0) {
              event.preventDefault()
              setDetail(drawerList[index - 1])
            } else if (event.key === 'ArrowRight' && index < drawerList.length - 1) {
              event.preventDefault()
              setDetail(drawerList[index + 1])
            }
          }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [addOpen, drawerConfirming, detailRepo, view, drawerList, closeDetail, exitResults])

      const ask = useCallback(
        async (override) => {
          const question = (typeof override === 'string' ? override : query).trim()
          if (!question || asking) return
          setAskedQuestion(question)
          setAsking(true)
          setView('results')
          scrollTop()
          try {
            const result = await callApi('recommend', { question })
            setAnswer(result)
          } catch (problem) {
            flash(problem.message, 'error')
            setView('browse')
          } finally {
            setAsking(false)
          }
        },
        [query, asking, flash, scrollTop],
      )

      const clearQuery = useCallback(() => {
        setQuery('')
        if (view === 'results') setView('browse')
        if (inputRef.current) inputRef.current.focus()
      }, [view])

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
          setDrawerConfirming(false)
          flash(fill(t('deleted'), { id: repo.id }))
        },
        [flash],
      )

      const onRecompile = useCallback(
        (repo) => {
          setRepos((current) =>
            current.map((item) => (item.id === repo.id ? { ...item, status: 'pending', error: '' } : item)),
          )
          flash(fill(t('recompileQueued'), { id: repo.id }))
          load()
        },
        [flash, load],
      )

      const onKeyword = useCallback((word) => {
        setDetail(null)
        setDrawerConfirming(false)
        setView('browse')
        setCategory('__all__')
        setQuery(word)
      }, [])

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

      useEffect(() => {
        if (category !== '__all__' && !categories.some((entry) => entry.name === category)) {
          setCategory('__all__')
        }
      }, [categories, category])

      const pendingCount = useMemo(
        () => repos.filter((repo) => repo.status === 'pending' && !repo.error).length,
        [repos],
      )

      useEffect(() => {
        if (!pendingCount) return undefined
        const timer = setInterval(() => {
          load()
        }, 2500)
        return () => clearInterval(timer)
      }, [pendingCount, load])

      const latest = useMemo(() => {
        if (!repos.length) return ''
        const newest = repos.reduce((best, repo) => (String(repo.fetchedAt) > String(best) ? repo.fetchedAt : best), '')
        return since(newest)
      }, [repos])

      const starterPrompts = useMemo(() => [t('ex1'), t('ex2'), t('ex3')], [])

      let body = null
      if (phase === 'loading') {
        body = h(Loading, null)
      } else if (phase === 'error') {
        body = h(
          'div',
          { className: 'rb-empty' },
          h('h2', null, t('failed')),
          h('p', null, error),
          h(
            'button',
            { type: 'button', className: 'rb-primary', onClick: load },
            h(Icon, { name: 'refresh', size: 15 }),
            h('span', null, t('retry')),
          ),
        )
      } else if (!repos.length) {
        body = h(EmptyState, {
          onAdd: () => setAddOpen(true),
          onExample: (example) => {
            setQuery(example)
            if (inputRef.current) inputRef.current.focus()
          },
        })
      } else if (view === 'results' && asking) {
        body = h(ThinkingState, { question: askedQuestion || query })
      } else if (view === 'results' && answer) {
        const entries = answer.results || []
        const isModelRanked = answer.rankedBy === 'model'
        body = h(
          'section',
          { className: 'rb-results' },
          h(
            'div',
            { className: 'rb-results-bar' },
            h(
              'button',
              { type: 'button', className: 'rb-back', onClick: exitResults },
              h(Icon, { name: 'arrowLeft', size: 14 }),
              h('span', null, t('back')),
            ),
            h(
              'span',
              { className: isModelRanked ? 'rb-rank-source is-ai' : 'rb-rank-source' },
              isModelRanked ? h(Icon, { name: 'sparkle', size: 13 }) : null,
              h('span', null, isModelRanked ? t('rankedModel') : t('rankedLexical')),
            ),
          ),
          h('h2', { className: 'rb-question' }, answer.question),
          entries.length
            ? h(
                'div',
                { className: 'rb-meta-block' },
                h('p', { className: 'rb-meta' }, fill(t('candidates'), { n: entries.length })),
                answer.summary ? h('p', { className: 'rb-verdict' }, answer.summary) : null,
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
                      answer.nearest[0].summary ? `, ${answer.nearest[0].summary}` : '',
                    )
                  : null,
                h(
                  'div',
                  { className: 'rb-none-actions' },
                  h(
                    'button',
                    { type: 'button', className: 'rb-primary', onClick: () => setAddOpen(true) },
                    h(Icon, { name: 'plus', size: 15 }),
                    h('span', null, t('add')),
                  ),
                  h(
                    'button',
                    { type: 'button', className: 'rb-ghost', onClick: exitResults },
                    t('back'),
                  ),
                ),
              ),
          entries.length
            ? h(
                'div',
                { className: 'rb-results-list' },
                entries.map((entry, index) =>
                  h(RecommendCard, {
                    key: entry.repo.id,
                    entry,
                    index,
                    onOpen: (repo) => openDetail(repo, 'results'),
                  }),
                ),
              )
            : null,
        )
      } else if (visible.length === 0 && query.trim()) {
        body = h(FilterBridge, {
          query,
          hasCategory: category !== '__all__',
          onAsk: () => ask(),
          onReset: clearQuery,
          onAllCategories: () => setCategory('__all__'),
        })
      } else if (layout === 'grid') {
        body = h(
          'div',
          { className: 'rb-grid' },
          visible.map((repo, index) =>
            h(Cell, {
              key: repo.id,
              repo,
              index,
              showCategory: category === '__all__',
              onOpen: (item) => openDetail(item, 'browse'),
            }),
          ),
        )
      } else {
        body = h(
          'div',
          { className: 'rb-rows' },
          visible.map((repo, index) =>
            h(Row, {
              key: repo.id,
              repo,
              index,
              showCategory: category === '__all__',
              onOpen: (item) => openDetail(item, 'browse'),
            }),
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
            pendingCount,
            onAdd: () => setAddOpen(true),
          }),
          h('div', { className: 'rb-sentinel', ref: sentinelRef, 'aria-hidden': 'true' }),
          h(
            'div',
            { className: stuck ? 'rb-sticky is-stuck' : 'rb-sticky' },
            h(AskBar, {
              value: query,
              onChange: setQuery,
              onClear: clearQuery,
              onSubmit: () => ask(),
              busy: asking,
              inputRef,
            }),
            !query.trim() && view === 'browse' && repos.length > 0
              ? h(
                  'div',
                  { className: 'rb-prompts' },
                  h('span', { className: 'rb-prompts-label' }, t('askHint')),
                  starterPrompts.map((example) =>
                    h(
                      'button',
                      {
                        key: example,
                        type: 'button',
                        className: 'rb-prompt-link',
                        onClick: () => {
                          setQuery(example)
                          ask(example)
                        },
                      },
                      example,
                    ),
                  ),
                )
              : null,
          ),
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
                shownCount: visible.length,
                isFiltered: Boolean(query.trim()) || category !== '__all__',
              })
            : null,
          h('main', { className: 'rb-body' }, body),
        ),
        detailRepo
          ? h(DetailDrawer, {
              repo: detailRepo,
              list: drawerList,
              onSelect: (next) => setDetail(next),
              onClose: closeDetail,
              onDeleted,
              onRecompile,
              onKeyword,
              confirming: drawerConfirming,
              setConfirming: setDrawerConfirming,
            })
          : null,
        addOpen ? h(AddDialog, { onClose: () => setAddOpen(false), onAdded }) : null,
        h(Toast, { notice, onDismiss: () => setNotice(null) }),
      )
    }

    /* -------------------------------------------------------------- css */

    const CSS = `
.rb {
  --rb-bg: var(--dsw-alias-bg-base, #f6f7f9);
  --rb-surface: var(--dsw-alias-bg-layer-1, #ffffff);
  --rb-sunk: var(--dsw-alias-bg-layer-2, #eef0f4);
  --rb-fg: var(--dsw-alias-label-primary, #111827);
  --rb-muted: var(--dsw-alias-label-secondary, #5b6472);
  --rb-brand: var(--dsw-alias-brand-primary, #2563eb);
  --rb-on-brand: #ffffff;
  --rb-ok-raw: var(--dsw-alias-state-success-primary, #15803d);
  --rb-warn-raw: var(--dsw-alias-state-warn-primary, #b45309);
  --rb-danger: var(--dsw-alias-state-error-primary, #dc2626);

  --rb-line: color-mix(in srgb, var(--rb-fg) 10%, transparent);
  --rb-line-strong: color-mix(in srgb, var(--rb-fg) 18%, transparent);
  --rb-hover-surface: color-mix(in srgb, var(--rb-fg) 3.5%, var(--rb-surface));
  --rb-brand-soft: color-mix(in srgb, var(--rb-brand) 12%, transparent);
  --rb-brand-border: color-mix(in srgb, var(--rb-brand) 38%, transparent);
  --rb-brand-ink: color-mix(in srgb, var(--rb-brand) 88%, var(--rb-fg));
  --rb-ok: color-mix(in srgb, var(--rb-ok-raw) 88%, var(--rb-fg));
  --rb-ok-soft: color-mix(in srgb, var(--rb-ok-raw) 10%, transparent);
  --rb-warn: color-mix(in srgb, var(--rb-warn-raw) 88%, var(--rb-fg));
  --rb-warn-soft: color-mix(in srgb, var(--rb-warn-raw) 10%, transparent);
  --rb-danger-soft: color-mix(in srgb, var(--rb-danger) 10%, transparent);
  --rb-sticky-bg: color-mix(in srgb, var(--rb-bg) 84%, transparent);
  --rb-scrim: rgba(15, 23, 42, 0.42);
  --rb-shadow-card: 0 1px 2px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.03);
  --rb-shadow-card-hover: 0 8px 20px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04);
  --rb-shadow-elevated: 0 18px 48px rgba(0, 0, 0, 0.22), 0 4px 12px rgba(0, 0, 0, 0.12);

  --rb-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --rb-fs-heading: 18px;
  --rb-fs-body: 14.5px;
  --rb-fs-sm: 13px;
  --rb-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  --rb-mono: ui-monospace, SFMono-Regular, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;

  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--rb-bg);
  color: var(--rb-fg);
  font-family: var(--rb-sans);
  font-size: var(--rb-fs-body);
  line-height: 1.58;
  letter-spacing: -0.004em;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.rb *, .rb *::before, .rb *::after { box-sizing: border-box; }
.rb :where(h1, h2, h3, p, ul, li, dl, dd, dt, form, header, section, nav, aside, article, main) { margin: 0; padding: 0; }
.rb :where(ul) { list-style: none; }
.rb :where(button) { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.rb :where(input, select) { font: inherit; color: inherit; }
.rb :where(a) { color: inherit; text-decoration: none; }
.rb button:focus-visible, .rb a:focus-visible, .rb input:focus-visible, .rb select:focus-visible, .rb [role="button"]:focus-visible {
  outline: 2px solid var(--rb-brand);
  outline-offset: 2px;
  border-radius: 6px;
}
.rb .rb-ask-input:focus-visible,
.rb .rb-input:focus-visible {
  outline: none;
}

.rb-ico { flex: none; display: inline-block; vertical-align: middle; }
.rb-spin { animation: rb-spin 0.9s linear infinite; }

.rb-shell {
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 36px 72px;
}

/* masthead */
.rb-masthead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 24px 0 16px;
}
.rb-masthead-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.rb-masthead-text { min-width: 0; }
.rb-wordmark {
  font-size: 24px;
  font-weight: 650;
  line-height: 1.15;
  letter-spacing: -0.025em;
}
.rb-subtitle {
  margin-top: 3px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  font-variant-numeric: tabular-nums;
}
.rb-demo { color: var(--rb-muted); }
.rb-compiling-note {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--rb-brand-ink);
  font-weight: 520;
}

/* buttons */
.rb-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 15px;
  border-radius: 9px;
  background: var(--rb-brand);
  color: var(--rb-on-brand);
  font-size: var(--rb-fs-sm);
  font-weight: 560;
  white-space: nowrap;
  transition: transform 160ms var(--rb-ease), opacity 160ms var(--rb-ease), filter 160ms var(--rb-ease);
}
.rb-primary:hover { filter: brightness(1.06); transform: translateY(-1px); }
.rb-primary:active { transform: translateY(0); }
.rb-primary:disabled { opacity: 0.45; cursor: default; transform: none; filter: none; }

.rb-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 13px;
  border-radius: 8px;
  border: 1px solid var(--rb-line-strong);
  background: var(--rb-surface);
  font-size: var(--rb-fs-sm);
  font-weight: 520;
  white-space: nowrap;
  transition: border-color 160ms var(--rb-ease), background-color 160ms var(--rb-ease);
}
.rb-ghost:hover { background: var(--rb-hover-surface); border-color: var(--rb-muted); }
.rb-ghost:disabled { opacity: 0.45; cursor: default; }

.rb-btn-brand-soft {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 13px;
  border-radius: 8px;
  background: var(--rb-brand-soft);
  color: var(--rb-brand-ink);
  font-size: var(--rb-fs-sm);
  font-weight: 560;
  white-space: nowrap;
  transition: background-color 160ms var(--rb-ease);
}
.rb-btn-brand-soft:hover { background: color-mix(in srgb, var(--rb-brand) 18%, transparent); }

.rb-text-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 8px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  transition: color 160ms var(--rb-ease);
}
.rb-text-btn:hover { color: var(--rb-fg); }

.rb-text-danger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: var(--rb-fs-sm);
  color: color-mix(in srgb, var(--rb-danger) 78%, var(--rb-fg));
  transition: color 160ms var(--rb-ease), background-color 160ms var(--rb-ease);
}
.rb-text-danger:hover { color: var(--rb-danger); background: var(--rb-danger-soft); }

.rb-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 14px;
  border-radius: 8px;
  background: var(--rb-danger);
  color: var(--rb-on-brand);
  font-size: var(--rb-fs-sm);
  font-weight: 560;
  transition: filter 160ms var(--rb-ease);
}
.rb-danger:hover { filter: brightness(1.06); }
.rb-danger:disabled { opacity: 0.5; cursor: default; }

.rb-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 7px;
  color: var(--rb-muted);
  transition: background-color 150ms var(--rb-ease), color 150ms var(--rb-ease);
}
.rb-icon-btn:hover:not(:disabled) { background: var(--rb-sunk); color: var(--rb-fg); }
.rb-icon-btn:disabled { opacity: 0.32; cursor: default; }

/* sticky ask bar */
.rb-sentinel { height: 1px; width: 100%; pointer-events: none; }
.rb-sticky {
  position: sticky;
  top: 0;
  z-index: 20;
  margin: 0 -36px;
  padding: 8px 36px 12px;
  border-bottom: 1px solid transparent;
  transition: background-color 180ms var(--rb-ease), border-color 180ms var(--rb-ease), box-shadow 180ms var(--rb-ease);
}
.rb-sticky.is-stuck {
  background: var(--rb-sticky-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom-color: var(--rb-line);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

.rb-ask {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 8px 0 16px;
  border: 1px solid var(--rb-line-strong);
  border-radius: 12px;
  background: var(--rb-surface);
  box-shadow: var(--rb-shadow-card);
  transition: border-color 180ms var(--rb-ease), box-shadow 180ms var(--rb-ease);
}
.rb-ask:focus-within {
  border-color: var(--rb-brand);
  box-shadow: 0 0 0 4px var(--rb-brand-soft);
}
.rb-ask-lead {
  display: inline-flex;
  align-items: center;
  color: var(--rb-brand);
}
.rb-ask-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: var(--rb-fs-body);
}
.rb-ask-input::placeholder { color: var(--rb-muted); opacity: 0.82; }
.rb-kbd {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 7px;
  border-radius: 6px;
  border: 1px solid var(--rb-line);
  background: var(--rb-sunk);
  font-family: var(--rb-mono);
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  user-select: none;
}
.rb-ask-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  color: var(--rb-muted);
  transition: background-color 150ms var(--rb-ease), color 150ms var(--rb-ease);
}
.rb-ask-clear:hover { background: var(--rb-sunk); color: var(--rb-fg); }

.rb-ask-go {
  height: 36px;
  padding: 0 14px;
  border-radius: 8px;
  background: var(--rb-sunk);
  color: var(--rb-muted);
  font-size: var(--rb-fs-sm);
  font-weight: 560;
  white-space: nowrap;
  transition: background-color 160ms var(--rb-ease), color 160ms var(--rb-ease);
}
.rb-ask-go.is-ready {
  background: var(--rb-brand);
  color: var(--rb-on-brand);
}
.rb-ask-go:disabled { opacity: 0.55; cursor: default; }

.rb-prompts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  margin-top: 10px;
  padding-left: 2px;
  font-size: var(--rb-fs-sm);
}
.rb-prompts-label { color: var(--rb-muted); }
.rb-prompt-link {
  color: var(--rb-muted);
  border-bottom: 1px dashed var(--rb-line-strong);
  padding-bottom: 1px;
  transition: color 150ms var(--rb-ease), border-color 150ms var(--rb-ease);
}
.rb-prompt-link:hover { color: var(--rb-brand-ink); border-bottom-color: var(--rb-brand); }

/* toolbar */
.rb-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-top: 10px;
  border-bottom: 1px solid var(--rb-line);
}
.rb-tabs {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scrollbar-width: none;
}
.rb-tabs::-webkit-scrollbar { display: none; }
.rb-tab {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 6px 0 11px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  white-space: nowrap;
  transition: color 150ms var(--rb-ease);
}
.rb-tab::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: transparent;
  transition: background-color 160ms var(--rb-ease);
}
.rb-tab:hover { color: var(--rb-fg); }
.rb-tab.is-on { color: var(--rb-fg); font-weight: 600; }
.rb-tab.is-on::after { background: var(--rb-brand); }
.rb-tab-count {
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  font-variant-numeric: tabular-nums;
  opacity: 0.72;
}

.rb-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 8px;
  flex: none;
}
.rb-filter-count {
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.rb-select {
  height: 30px;
  padding: 0 28px 0 10px;
  border: 1px solid var(--rb-line);
  border-radius: 7px;
  background-color: var(--rb-surface);
  font-size: var(--rb-fs-sm);
  color: var(--rb-fg);
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
  background-image: linear-gradient(45deg, transparent 50%, var(--rb-muted) 50%), linear-gradient(135deg, var(--rb-muted) 50%, transparent 50%);
  background-position: calc(100% - 14px) 13px, calc(100% - 10px) 13px;
  background-size: 4px 4px, 4px 4px;
  background-repeat: no-repeat;
  transition: border-color 150ms var(--rb-ease);
}
.rb-select::picker-icon {
  display: none;
}
.rb-select:hover { border-color: var(--rb-line-strong); }

.rb-seg {
  display: inline-flex;
  padding: 2px;
  border-radius: 8px;
  background: var(--rb-sunk);
  border: 1px solid var(--rb-line);
}
.rb-seg-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border-radius: 6px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  transition: color 150ms var(--rb-ease), background-color 150ms var(--rb-ease);
}
.rb-seg-btn.is-on {
  background: var(--rb-surface);
  color: var(--rb-fg);
  font-weight: 560;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

/* shared card typography & signals */
.rb-slug {
  font-family: var(--rb-mono);
  font-size: var(--rb-fs-body);
  letter-spacing: -0.01em;
  word-break: break-word;
}
.rb-slug-owner { color: var(--rb-muted); }
.rb-slug-name { font-weight: 600; color: var(--rb-fg); }

.rb-lang {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.rb-lang-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  flex: none;
}
.rb-stars {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.rb-foot-extra {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rb-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-brand-ink);
  white-space: nowrap;
}
.rb-status.is-err { color: var(--rb-danger); }

.rb-ext-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  color: var(--rb-muted);
  opacity: 0;
  transition: opacity 160ms var(--rb-ease), background-color 150ms var(--rb-ease), color 150ms var(--rb-ease);
}
.rb-ext-icon:hover { background: var(--rb-sunk); color: var(--rb-brand-ink); }
.rb-card:hover .rb-ext-icon,
.rb-card:focus-within .rb-ext-icon,
.rb-row:hover .rb-ext-icon,
.rb-row:focus-within .rb-ext-icon,
.rb-result:hover .rb-ext-icon,
.rb-result:focus-within .rb-ext-icon {
  opacity: 1;
}

.rb-why-set {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.rb-why {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: var(--rb-fs-sm);
  line-height: 1.48;
  color: var(--rb-muted);
}
.rb-why.is-clamped .rb-why-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.rb-why-text { min-width: 0; flex: 1; }
.rb-mark {
  display: inline-flex;
  align-items: center;
  height: 20px;
  flex: none;
}
.rb-yes .rb-mark { color: var(--rb-ok); }
.rb-no .rb-mark { color: var(--rb-warn); }

/* grid cards */
.rb-body { padding-top: 20px; }
.rb-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.rb-card {
  display: flex;
  flex-direction: column;
  gap: 11px;
  min-height: 204px;
  padding: 18px 18px 14px;
  border-radius: 12px;
  border: 1px solid var(--rb-line);
  background: var(--rb-surface);
  box-shadow: var(--rb-shadow-card);
  cursor: pointer;
  transition: transform 180ms var(--rb-ease), border-color 180ms var(--rb-ease), box-shadow 180ms var(--rb-ease);
  animation: rb-rise 280ms var(--rb-ease) both;
  animation-delay: calc(var(--i, 0) * 20ms);
}
.rb-card:hover {
  transform: translateY(-2px);
  border-color: var(--rb-brand-border);
  box-shadow: var(--rb-shadow-card-hover);
}
.rb-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}
.rb-card-head-right {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  margin-top: -2px;
  margin-right: -4px;
}
.rb-card-summary {
  font-size: var(--rb-fs-body);
  line-height: 1.52;
  color: var(--rb-fg);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.rb-card-foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--rb-line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
}
.rb-foot-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

/* list rows */
.rb-rows {
  border-radius: 12px;
  border: 1px solid var(--rb-line);
  background: var(--rb-surface);
  box-shadow: var(--rb-shadow-card);
  overflow: hidden;
}
.rb-row {
  display: grid;
  grid-template-columns: minmax(220px, 1.05fr) minmax(0, 1.6fr) auto;
  gap: 24px;
  align-items: center;
  padding: 15px 18px;
  border-bottom: 1px solid var(--rb-line);
  cursor: pointer;
  transition: background-color 150ms var(--rb-ease);
  animation: rb-rise 260ms var(--rb-ease) both;
  animation-delay: calc(var(--i, 0) * 16ms);
}
.rb-row:last-child { border-bottom: 0; }
.rb-row:hover { background: var(--rb-hover-surface); }
.rb-row-main { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.rb-row-head { display: flex; align-items: baseline; gap: 10px; }
.rb-row-summary {
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.rb-row-right {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
}
.rb-row-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

/* results */
.rb-results { padding-top: 6px; max-width: 900px; }
.rb-results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.rb-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  transition: color 150ms var(--rb-ease);
}
.rb-back:hover { color: var(--rb-fg); }
.rb-rank-source {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
}
.rb-rank-source.is-ai { color: var(--rb-brand-ink); font-weight: 540; }
.rb-question {
  font-size: var(--rb-fs-heading);
  font-weight: 620;
  line-height: 1.38;
  letter-spacing: -0.015em;
  max-width: 48ch;
}
.rb-meta-block { margin-top: 8px; }
.rb-meta { font-size: var(--rb-fs-sm); color: var(--rb-muted); }
.rb-verdict {
  margin-top: 10px;
  padding: 10px 14px;
  border-left: 3px solid var(--rb-brand);
  border-radius: 0 8px 8px 0;
  background: var(--rb-sunk);
  font-size: var(--rb-fs-sm);
  color: var(--rb-fg);
  max-width: 65ch;
}
.rb-thinking-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-brand-ink);
}
.rb-results-skeleton {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 20px;
}
.rb-skeleton-row {
  height: 132px;
  border-radius: 12px;
  border: 1px solid var(--rb-line);
  background: var(--rb-surface);
  overflow: hidden;
  position: relative;
}
.rb-skeleton-row::after,
.rb-skeleton-cell::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, var(--rb-sunk), transparent);
  background-size: 200% 100%;
  animation: rb-sweep 1.25s linear infinite;
  opacity: 0.75;
}

.rb-results-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 20px;
}
.rb-result {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
  border-radius: 12px;
  border: 1px solid var(--rb-line);
  background: var(--rb-surface);
  box-shadow: var(--rb-shadow-card);
  cursor: pointer;
  transition: transform 180ms var(--rb-ease), border-color 180ms var(--rb-ease), box-shadow 180ms var(--rb-ease);
  animation: rb-rise 280ms var(--rb-ease) both;
  animation-delay: calc(var(--i, 0) * 24ms);
}
.rb-result:hover {
  transform: translateY(-1px);
  border-color: var(--rb-brand-border);
  box-shadow: var(--rb-shadow-card-hover);
}
.rb-result.is-best {
  border-left: 3px solid var(--rb-brand);
  border-color: var(--rb-brand-border);
}
.rb-result-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.rb-result-id {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.rb-best-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--rb-fs-sm);
  font-weight: 580;
  color: var(--rb-brand-ink);
}
.rb-result-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  flex: none;
}
.rb-result-summary {
  font-size: var(--rb-fs-body);
  color: var(--rb-fg);
}
.rb-compare {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 11px 13px;
  border-radius: 9px;
  background: var(--rb-sunk);
}

/* empty, filter bridge & none */
.rb-empty,
.rb-bridge,
.rb-none {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 36px 28px;
  border-radius: 12px;
  border: 1px solid var(--rb-line);
  background: var(--rb-surface);
  max-width: 620px;
}
.rb-none { margin-top: 18px; }
.rb-empty h2,
.rb-bridge h2,
.rb-none h3 {
  font-size: var(--rb-fs-heading);
  font-weight: 600;
  letter-spacing: -0.015em;
}
.rb-empty p,
.rb-bridge p,
.rb-none p {
  color: var(--rb-muted);
  font-size: var(--rb-fs-body);
  max-width: 56ch;
}
.rb-empty-cta,
.rb-bridge-actions,
.rb-none-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}
.rb-examples {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  margin-top: 8px;
}
.rb-example {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  padding: 4px 0;
  border-bottom: 1px dashed var(--rb-line-strong);
  transition: color 150ms var(--rb-ease), border-color 150ms var(--rb-ease);
}
.rb-example:hover { color: var(--rb-brand-ink); border-bottom-color: var(--rb-brand); }
.rb-note { color: var(--rb-muted); font-size: var(--rb-fs-sm); }
.rb-inline-link {
  font-family: var(--rb-mono);
  font-size: var(--rb-fs-sm);
  color: var(--rb-brand-ink);
  border-bottom: 1px solid var(--rb-brand-border);
}

/* slide-over detail drawer */
.rb-drawer-scrim {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: flex;
  justify-content: flex-end;
  background: var(--rb-scrim);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  animation: rb-fade 180ms var(--rb-ease) both;
}
.rb-drawer {
  display: flex;
  flex-direction: column;
  width: min(600px, 100vw);
  height: 100%;
  background: var(--rb-surface);
  border-left: 1px solid var(--rb-line);
  box-shadow: var(--rb-shadow-elevated);
  animation: rb-slide-in 220ms var(--rb-ease) both;
}
.rb-drawer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--rb-line);
  flex: none;
}
.rb-drawer-nav {
  display: flex;
  align-items: center;
  gap: 6px;
}
.rb-drawer-pos {
  margin-left: 4px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  font-variant-numeric: tabular-nums;
}
.rb-drawer-cat {
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
}
.rb-drawer-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 24px 26px 32px;
}
.rb-drawer-title {
  font-family: var(--rb-mono);
  font-size: var(--rb-fs-heading);
  font-weight: 620;
  letter-spacing: -0.02em;
  word-break: break-word;
}
.rb-drawer-summary {
  margin-top: 10px;
  font-size: var(--rb-fs-body);
  line-height: 1.62;
  color: var(--rb-fg);
  max-width: 60ch;
}
.rb-drawer-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
}
.rb-compile-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;
  padding: 12px 14px;
  border-radius: 9px;
  background: var(--rb-brand-soft);
  color: var(--rb-brand-ink);
  font-size: var(--rb-fs-sm);
}
.rb-compile-box.is-err {
  background: var(--rb-danger-soft);
  color: var(--rb-danger);
}
.rb-compile-msg {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.rb-error-banner {
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--rb-danger-soft);
  color: var(--rb-danger);
  font-size: var(--rb-fs-sm);
}

.rb-dsec {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--rb-line);
}
.rb-dsec-title {
  font-size: var(--rb-fs-sm);
  font-weight: 600;
  color: var(--rb-muted);
  margin-bottom: 12px;
}
.rb-facts-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px 18px;
}
.rb-fact-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.rb-fact-cell dt {
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
}
.rb-fact-cell dd {
  font-size: var(--rb-fs-sm);
  font-weight: 560;
  font-variant-numeric: tabular-nums;
  color: var(--rb-fg);
}
.rb-dlist {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.rb-dlist li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: var(--rb-fs-body);
  line-height: 1.56;
  color: var(--rb-fg);
}
.rb-kw-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.rb-kw-btn {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 11px;
  border-radius: 7px;
  border: 1px solid var(--rb-line);
  background: var(--rb-sunk);
  font-size: var(--rb-fs-sm);
  color: var(--rb-fg);
  transition: border-color 150ms var(--rb-ease), background-color 150ms var(--rb-ease), color 150ms var(--rb-ease);
}
.rb-kw-btn:hover {
  border-color: var(--rb-brand-border);
  background: var(--rb-brand-soft);
  color: var(--rb-brand-ink);
}

.rb-drawer-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px;
  border-top: 1px solid var(--rb-line);
  background: var(--rb-surface);
  flex: none;
}
.rb-confirm-pair {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

/* dialog */
.rb-scrim {
  position: fixed;
  inset: 0;
  z-index: 130;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 12vh 20px 20px;
  background: var(--rb-scrim);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  animation: rb-fade 180ms var(--rb-ease) both;
}
.rb-dialog {
  width: min(500px, 100%);
  padding: 22px 24px 20px;
  border-radius: 14px;
  background: var(--rb-surface);
  border: 1px solid var(--rb-line);
  box-shadow: var(--rb-shadow-elevated);
  animation: rb-pop 200ms var(--rb-ease) both;
}
.rb-dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.rb-dialog-title {
  font-size: var(--rb-fs-heading);
  font-weight: 600;
  letter-spacing: -0.015em;
}
.rb-dialog-body {
  margin-top: 8px;
  font-size: var(--rb-fs-sm);
  color: var(--rb-muted);
  line-height: 1.58;
}
.rb-input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 44px;
  margin-top: 16px;
  padding: 0 12px;
  border: 1px solid var(--rb-line-strong);
  border-radius: 9px;
  background: var(--rb-bg);
  transition: border-color 160ms var(--rb-ease), box-shadow 160ms var(--rb-ease);
}
.rb-input-wrap:focus-within {
  border-color: var(--rb-brand);
  box-shadow: 0 0 0 4px var(--rb-brand-soft);
}
.rb-input-lead {
  display: inline-flex;
  color: var(--rb-muted);
}
.rb-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-family: var(--rb-mono);
  font-size: var(--rb-fs-sm);
}
.rb-input::placeholder { color: var(--rb-muted); opacity: 0.78; }
.rb-input-preview {
  margin-top: 8px;
  font-family: var(--rb-mono);
  font-size: var(--rb-fs-sm);
  color: var(--rb-brand-ink);
  word-break: break-all;
}
.rb-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

/* floating toast */
.rb-toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 140;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  max-width: min(400px, calc(100vw - 32px));
  padding: 10px 12px 10px 14px;
  border-radius: 10px;
  border: 1px solid var(--rb-line);
  background: var(--rb-surface);
  box-shadow: var(--rb-shadow-elevated);
  font-size: var(--rb-fs-sm);
  color: var(--rb-fg);
  animation: rb-pop 200ms var(--rb-ease) both;
}
.rb-toast.is-ok .rb-ico:first-child { color: var(--rb-ok); }
.rb-toast.is-error { border-color: color-mix(in srgb, var(--rb-danger) 40%, transparent); }
.rb-toast.is-error .rb-ico:first-child { color: var(--rb-danger); }
.rb-toast-text { min-width: 0; }
.rb-toast-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  color: var(--rb-muted);
  flex: none;
  transition: background-color 150ms var(--rb-ease), color 150ms var(--rb-ease);
}
.rb-toast-close:hover { background: var(--rb-sunk); color: var(--rb-fg); }

/* skeleton */
.rb-skeleton {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.rb-skeleton-cell {
  position: relative;
  height: 204px;
  border-radius: 12px;
  border: 1px solid var(--rb-line);
  background: var(--rb-surface);
  overflow: hidden;
}

@keyframes rb-rise {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
@keyframes rb-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes rb-pop { from { opacity: 0; transform: translateY(8px) scale(0.985); } to { opacity: 1; transform: none; } }
@keyframes rb-slide-in { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: none; } }
@keyframes rb-sweep { from { background-position: 200% 0; } to { background-position: -200% 0; } }
@keyframes rb-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

@media (max-width: 1059px) {
  .rb-shell { padding: 0 24px 56px; }
  .rb-sticky { margin: 0 -24px; padding: 8px 24px 12px; }
  .rb-grid, .rb-skeleton { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 679px) {
  .rb-shell { padding: 0 16px 48px; }
  .rb-sticky { margin: 0 -16px; padding: 8px 16px 10px; }
  .rb-masthead { padding: 18px 0 12px; gap: 12px; }
  .rb-wordmark { font-size: 21px; }
  .rb-kbd { display: none; }
  .rb-grid, .rb-skeleton { grid-template-columns: minmax(0, 1fr); }
  .rb-row { grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 14px 14px; }
  .rb-row-right { justify-content: space-between; }
  .rb-bar { flex-direction: column; align-items: stretch; gap: 10px; }
  .rb-controls { justify-content: flex-end; padding-bottom: 10px; }
  .rb-result-top { flex-direction: column; align-items: flex-start; gap: 6px; }
  .rb-drawer-scroll { padding: 20px 18px 28px; }
  .rb-facts-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .rb-toast { right: 16px; left: 16px; bottom: 16px; max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .rb-card, .rb-row, .rb-result, .rb-toast, .rb-dialog, .rb-scrim, .rb-drawer, .rb-drawer-scrim { animation: none; }
  .rb-skeleton-cell::after, .rb-skeleton-row::after, .rb-spin { animation: none; }
  .rb-primary, .rb-ghost, .rb-ask, .rb-card, .rb-row, .rb-result, .rb-sticky { transition: none; }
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
