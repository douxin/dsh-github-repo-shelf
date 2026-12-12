# GitHub Repos

一个装在 DeepSeek Harness 侧边栏的仓库书架：把 GitHub 仓库主页收进来，用一句话描述你要解决的问题，它给你**按需求排序的候选**，并说清为什么匹配、哪里可能不合适。

A DeepSeek Harness sidebar plugin: keep a shelf of GitHub repositories, then ask for the right one.

---

## 它解决什么

收藏夹的三种死法，这个插件各解一个：

| 问题 | 做法 |
|---|---|
| 存的时候只存了链接 | 抓仓库主页的 README，编译成一份可决策的档案 |
| 找的时候按名字找，但需求是按「要解决什么」来的 | 用一句话描述需求，词面召回后交给模型判断排序 |
| 存完就不管 | 每条候选都给「为什么匹配」和「哪里可能不合适」 |

## 安装

**方式一：DSH 插件页面**

1. 打开 **插件** → **安装**
2. 粘贴仓库地址：`https://github.com/douxin/dsh-github-repo-shelf`
3. 确认后重启或刷新

**方式二：命令行**

```sh
dsh plugin add https://github.com/douxin/dsh-github-repo-shelf
```

## 使用

1. 左侧栏点 **GitHub Repos** 图标
2. 右上角 **+ 添加仓库**，粘贴仓库主页链接（如 `https://github.com/pmndrs/zustand`）
3. 抓完 README 后会自动用模型编译档案，几秒钟完成
4. 顶部输入框写需求，回车：

   - 浏览器里把 markdown 表格转成 Excel
   - 本地跑模型但不能联网
   - 想在终端里做交互式 rebase

每条结果都带匹配理由和风险，点开可以看完整档案。

## 它是怎么工作的

```
添加仓库
  抓主页 HTML → 提取 README → 落库（pending）
  → 宿主模型读 README，生成 summary / 适合 / 风险 / 检索词
  → 状态转为 ready

提问
  分词 → 字段加权打分，取前 16 条（不发模型）
  → 把 16 条压缩签名交给模型
  → 模型返回排序 + 每条的理由与风险
```

**不做向量检索**：几百条规模下，让模型读 16 条签名比 embedding 更准，也更容易解释。

## 环境要求

- DeepSeek Harness `>=0.2.2-rc.5 <0.3.0`
- **一个已配置的模型**（设置 → 模型）。没有模型时：仓库会停在「编译中」，提问会退化为纯词面排序并在界面上注明

## 数据与隐私

- 仓库档案保存在 `~/.dsh/repo-shelf/repos.json`，**卸载插件不会删除**，需要清理时手动删
- 添加仓库时，本机会去抓取你粘贴的那个主页地址
- 编译档案和判断推荐都会调用宿主的模型，消耗你自己的 token
- 没有遥测，没有外部服务

## 已知限制

- 只读主页上渲染的 README，不读源码、issue、构建配置，档案深度受 README 质量影响
- 推荐依赖词面召回，问题里的否定词（「不要 Python 的」）目前不起作用
- 没有评分、使用状态、私人笔记

## 开发

零构建、零运行时依赖：

| 文件 | 职责 |
|---|---|
| `index.js` | Host 半侧：HTTP 路由、存储、词面召回与排序编排 |
| `client.js` | Client 半侧：React 面板，由宿主的模块表提供 React |
| `compile.js` | README → 档案的提示词与字段清洗 |
| `rank.js` | 推荐重排的提示词与结果校验 |
| `model.js` | 统一的模型调用与 JSON 解析 |
| `readme.js` | 主页 HTML → README 文本 |
| `seed.js` | 可选的示例数据 |

插件通过 `cordis.patch.yml` 挂载，配置项：

```yaml
- insert:
    - id: repo-shelf
      name: 'dsh-github-repo-shelf'
      config:
        seedDemo: false   # 首次启动是否塞入示例数据
        ranking: model    # 设为 lexical 则跳过模型判断
```

## 许可

[MIT](LICENSE)
