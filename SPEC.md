# GitHub Repos · 产品规格（v1）

> 一个装在 DeepSeek Harness 侧边栏的仓库收藏与选型工具。
> 你往里放的是 GitHub 仓库主页链接，它给你的是**按需求排序的候选**。

---

## 1. 定位

**不是书签夹，是选型记忆。**

用户的问题永远是同一句变形：*「我要做 X，用哪个库？」*
GitHub 搜索按 star 排序，awesome-list 按名字排列，书签夹按时间排列——**没有一种按"能不能解决我的问题"排列**。

本产品只做两件事：

1. **收录**：给一个仓库主页链接，抓它主页上的 README，编译成一份可决策的档案。
2. **推荐**：输入一句需求，从库里找出真正匹配的仓库，并说清**为什么匹配**、**哪里可能不匹配**。

明确不做（v1）：

- ❌ 不走 GitHub API，只抓仓库主页 HTML（README 是唯一信息来源）
- ❌ 不做深度 Agent 研究（不 clone、不跑测试）
- ❌ 不做个人使用轨迹（状态机、评分、私笔记）
- ❌ 不做向量检索 / 全文索引（几百条规模，纯文本 + 模型判断足够）
- ❌ 不做知识图谱、定时巡检、MCP 服务

---

## 2. 两个核心循环

### 循环 A · 收录

```
仓库主页 URL
  → 抓 HTML（15s 超时）
  → 提取 README 正文（GitHub 会把它渲染在主页里）
  → 落库（状态 pending）
  → 后台调用宿主模型，把 README 编译成档案
  → 状态转为 ready，面板自动刷新
```

编译目标字段（README 是唯一输入）：

| 字段 | 要求 |
|---|---|
| `summary` | 一句话，说清它是什么，不超过 40 字 |
| `goodFor[]` | 3–5 条，**需求句式**（"想把 X 转成 Y 时"），不是功能列表 |
| `notIdealFor[]` | 2–4 条，已知限制、风险、不适用场景 |
| `keywords[]` | 8–14 个中英检索词，含同义词 |
| `tags[]` | 1–3 个分类，从固定词表选 |

> 编译走宿主的 `ctx.llm`：一次结构化调用，不开 agent 会话。失败不清空数据，保留 README 原文，详情页可重试。

### 循环 B · 推荐

```
用户问题
  → 词面召回：分子后按字段权重打分，取前 16 条（不发模型，毫秒级）
  → 一次模型调用：候选压缩签名（id / 一句话 / 前两条 goodFor / 分类）
  → 模型返回：排好序的 id + 每条的 why / against + 一句整体说明
  → 校验：只接受召回集合内的 id，最多 5 条
  → 输出：候选卡（为什么匹配 / 哪里不合适）
```

召回是机械的，判断是模型的。**不用向量检索**：几百条规模下，模型读 16 条签名比 embedding 更准，也更容易解释。

**兜底**：模型不可用或返回异常时，回退到词面排序，并在结果上方注明，不静默降级。

**诚实**：模型判定「没有合适的」时直接返回空，并说明缺的是什么，不会硬凑。

---

## 3. 数据模型

```ts
interface Repo {
  id: string            // owner/repo
  owner: string
  name: string
  url: string           // 规范主页地址
  summary: string
  goodFor: string[]
  notIdealFor: string[]
  keywords: string[]
  tags: string[]
  language?: string
  license?: string
  stars?: number
  lastPush?: string     // 从页面读到则填，读不到留空
  readmeText?: string   // 原文，供重新编译
  fetchedAt: string
  status: 'ready' | 'pending' | 'failed'
  error?: string
}
```

存储：v1 骨架用插件自有 JSON 文件；v1.1 迁到 `storageDomain`（zod 校验的 KV）。

---

## 4. Agent 接口

一个能力，两个调用方——UI 与工具走同一份 Host 方法。

| 工具 | 作用 |
|---|---|
| `repo_recommend(question)` | 按需求推荐，返回候选 + 理由 + 风险 |
| `repo_search(query)` | 按关键词/名字查找 |
| `repo_get(id)` | 读完整档案 |
| `repo_add(url)` | 抓主页 → 编译 → 入库 |

- `repo_recommend` 与 `repo_search` 注册 `tool.call.toolview`，结果在聊天里渲染成卡片。
- 注册 `repo-shelf` 技能：教 Agent 何时查库、如何引用、无匹配时如何兜底。
- 斜杠命令：`/save <url>`、`/find <需求>`。

---

## 5. 界面规格

**形态**：`sidebar.panellist` 图标 + `main` 全页面板（一个 id 连两个 slot）。

**视觉基调**：编辑式目录（catalog），不是卡片墙。
用发丝分隔线、严格栅格、等宽字体的仓库名、tabular-nums 的数字。颜色只走主题 token，强调色只给主操作与选中态。

### 5.1 页头

```
GitHub Repos                                        + 添加
24 个仓库 · 最近更新 3 天前
```

- 字标 30px / 600 / -0.03em
- 副行 13px，`·` 分隔，不用 chip
- 仅一个主按钮

### 5.2 提问框（产品第一屏的主角）

- 全宽、56px 高、15px 文本
- 回车即推荐；`⌘K` 聚焦；`Esc` 清空
- 聚焦：1px 品牌色边 + 极淡品牌晕
- 下方一行 13px 提示：`试试「浏览器里把 markdown 表格转成 Excel」`

### 5.3 分类与视图

- 分类用**下划线 tab**（全部 / 前端 / 工具链 / 数据 / …），不用 chip
- 右侧：分段控件切「网格 / 列表」，`<select>` 排序

### 5.4 网格

- 3 列（≥1080px）/ 2 列（≥720px）/ 1 列
- 发丝线由 `gap:1px` 背景色实现，无卡片阴影
- 单元格内容：
  ```
  owner/repo                     (mono 13.5px)
  一句话定位                      (14.5px)
  ✓ 适合 …                       (13px, 成功色 78% 混墨)
  ✗ 风险 …                       (13px, 警告色 78% 混墨)
  TypeScript · MIT · 51k         (12.5px, tabular-nums)
  ```

### 5.5 推荐结果

- 顶部把问题原文作为大标题引述（22px）
- 结果按行展示，全宽：仓库名 / 定位 / ✓理由 / ✗风险 / 元数据
- 无结果：说明原因 + 最接近的候选差在哪

### 5.6 详情

- 整页替换网格（不是抽屉），左文右事实栏
- 正文 65ch；事实栏 240px：语言、协议、Star、最近提交、来源、抓取时间
- 顶部返回「← 全部仓库」，`Esc` 返回

### 5.7 空态

- 大字标 + 提问框 + 三个示例问题 + 「粘贴仓库链接」
- 不给插画

### 5.8 动效

- 140–240ms，`cubic-bezier(0.22,1,0.36,1)`
- 只动 `opacity` / `transform`
- 结果卡依次上浮（stagger），尊重 `prefers-reduced-motion`

---

## 6. 技术架构

```
┌ Host (index.js) ────────────────────────────────┐
│ webServer 路由  POST /repo-bookmarks/api        │
│   list / recommend / add / delete               │
│ 存储：JSON 文件（后续 storageDomain）            │
│ 抓取：fetch 主页 → 提取 README                   │
└──────────────────────────────────────────────────┘
                    ▲ 同源 fetch
┌ Client (client.js, 零构建，window.__ModuleLoader__) ┐
│ slots: main(key=repo-bookmarks)                     │
│        sidebar.panellist(id=repo-bookmarks)         │
│ React 由宿主模块表提供，不打包                       │
└─────────────────────────────────────────────────────┘
```

- 零构建：无 JSX、无打包器，`client.js` 直接用 `React.createElement`。
- 文案走 `ctx.locale`，`locale/en.json` + `locale/zh.json` 提供 `meta.title` / `meta.description`。
- 图标 `icon.svg`（36×36 网格，≤256 KiB）。

---

## 7. 里程碑

| 阶段 | 交付 | 验收 |
|---|---|---|
| **v1.0 骨架**（本次） | 页面 + 22 条示例数据 + 真实文本推荐 + 添加流程 | 侧栏能看到入口，点开能看到完整界面，提问有结果 |
| v1.1 ✅ | 接入 `ctx.llm` 编译档案（已完成）；换 `storageDomain` 待办 | 新加的仓库自动生成 goodFor / notIdealFor |
| v1.2 ✅ | 模型判断推荐（已完成）；Agent 工具 + 聊天卡片待办 | 提问返回模型排序的候选与理由 |
| v1.3 | 编辑、删除、重新抓取、导出 | 数据可维护 |

---

## 8. 验收清单（v1.0）

- [ ] 侧边栏出现「GitHub Repos」图标，点开进入面板
- [ ] 不依赖会话，空会话状态下也能打开
- [ ] 22 条示例数据正常渲染，无横向滚动
- [ ] 输入问题回车，出现带 ✓ / ✗ 的候选
- [ ] 点任意条目进入详情，`Esc` 返回
- [ ] 「+ 添加」粘贴仓库主页链接，能抓到 README 并入库
- [ ] 浏览器 console 无 `slot entry crashed`
- [ ] 明暗两种主题下都可读
