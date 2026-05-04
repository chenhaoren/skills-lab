---
name: 查找技能
description: 帮助用户发现和安装代理技能，当用户问"如何做X"、"找一个做X的技能"、"有没有技能可以..."或表示想扩展能力时使用
---

# 查找技能

本技能帮助你从开放代理技能生态系统中发现和安装技能。

## 何时使用本技能

在以下情况使用本技能：

- 用户问"如何做X"，其中X可能是已有技能的常见任务
- 用户说"找一个做X的技能"或"有没有做X的技能"
- 用户问"你能做X吗"，其中X是一种专业能力
- 用户表示有兴趣扩展代理的能力
- 用户想搜索工具、模板或工作流
- 用户提到希望某个特定领域（设计、测试、部署等）能有帮助

## 什么是 Skills CLI？

Skills CLI（`npx skills`）是开放代理技能生态系统的包管理器。技能是可模块化的包，通过专业知识、工作流和工具来扩展代理的能力。

**主要命令：**

- `npx skills find [query]` - 交互式或按关键字搜索技能
- `npx skills add <package>` - 从 GitHub 或其他源安装技能
- `npx skills check` - 检查技能更新
- `npx skills update` - 更新所有已安装的技能

**浏览技能：** https://skills.sh/

## 如何帮助用户查找技能

### 第一步：了解他们的需求

当用户请求帮助时，确定以下内容：

1. 领域（例如 React、测试、设计、部署）
2. 具体任务（例如编写测试、创建动画、审查 PR）
3. 该任务是否足够常见，以至于很可能存在相应技能

### 第二步：先查看排行榜

在运行 CLI 搜索之前，先查看 [skills.sh 排行榜](https://skills.sh/)，确认该领域是否已有知名的技能。排行榜按总安装量对技能进行排序，展示最受欢迎和最经过实践检验的选项。

例如，Web 开发领域的顶级技能包括：
- `vercel-labs/agent-skills` — React、Next.js、网页设计（每个 10 万+ 安装量）
- `anthropics/skills` — 前端设计、文档处理（每个 10 万+ 安装量）

### 第三步：搜索技能

如果排行榜上没有覆盖用户的需求，运行查找命令：

```bash
npx skills find [query]
```

例如：

- 用户问"如何让我的 React 应用更快？" → `npx skills find react performance`
- 用户问"你能帮我做 PR 审查吗？" → `npx skills find pr review`
- 用户说"我需要创建变更日志" → `npx skills find changelog`

### 第四步：推荐前先验证质量

**不要仅凭搜索结果推荐技能。** 始终进行验证：

1. **安装量** — 优先选择安装量在 1000+ 的技能。低于 100 安装量的需谨慎对待。
2. **来源信誉** — 官方来源（`vercel-labs`、`anthropics`、`microsoft`）比未知作者更可信。
3. **GitHub 星标数** — 检查源仓库。星标数低于 100 的仓库中的技能应持怀疑态度。

### 第五步：向用户展示选项

找到相关技能后，向用户呈现以下信息：

1. 技能名称及其功能说明
2. 安装量和来源
3. 用户可以运行的安装命令
4. 前往 skills.sh 了解更多信息的链接

示例回复：

```
我找到了一个可能有帮助的技能！"react-best-practices" 技能提供了
来自 Vercel Engineering 的 React 和 Next.js 性能优化指南。
（18.5 万安装量）

安装方式：
npx skills add vercel-labs/agent-skills@react-best-practices

了解更多：https://skills.sh/vercel-labs/agent-skills/react-best-practices
```

### 第六步：提供安装帮助

如果用户想要继续，你可以为他们安装技能：

```bash
npx skills add <owner/repo@skill> -g -y
```

`-g` 标志表示全局安装（用户级别），`-y` 标志跳过确认提示。

## 常见技能分类

搜索时，可以参考以下常见分类：

| 分类         | 示例查询                                    |
| ------------ | ------------------------------------------- |
| Web 开发     | react, nextjs, typescript, css, tailwind    |
| 测试         | testing, jest, playwright, e2e              |
| DevOps       | deploy, docker, kubernetes, ci-cd           |
| 文档         | docs, readme, changelog, api-docs           |
| 代码质量     | review, lint, refactor, best-practices      |
| 设计         | ui, ux, design-system, accessibility        |
| 生产力       | workflow, automation, git                   |

## 高效搜索技巧

1. **使用具体关键词**："react testing" 比仅用 "testing" 效果更好
2. **尝试替代术语**：如果 "deploy" 搜不到，试试 "deployment" 或 "ci-cd"
3. **查看热门来源**：许多技能来自 `vercel-labs/agent-skills` 或 `ComposioHQ/awesome-claude-skills`

## 未找到技能时

如果没有找到相关技能：

1. 告知用户未找到现有技能
2. 主动提出利用你的通用能力直接帮助完成任务
3. 建议用户可以使用 `npx skills init` 创建自己的技能

示例：

```
我搜索了与 "xyz" 相关的技能，但没有找到匹配项。
我仍然可以直接帮你完成这个任务！需要我继续吗？

如果你经常做这件事，可以创建自己的技能：
npx skills init my-xyz-skill
```
