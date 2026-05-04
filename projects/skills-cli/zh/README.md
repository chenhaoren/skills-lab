# Skills CLI 中文指南

`npx skills` 是 [Agent Skills](https://skills.sh/) 的包管理器，类似于 npm 但专为 AI 代理技能生态而设计。Skills 是可模块化的包，能够为 AI 编码代理提供专业知识、工作流和工具支持。

目前支持 **50 多种 AI 编码代理**，包括 Claude Code、Cursor、Windsurf、GitHub Copilot、Cline、Amazon Q Developer 等主流工具。

---

## 快速安装

安装一个技能非常简单：

```bash
npx skills add owner/repo
```

例如：

```bash
npx skills add vercel-labs/agent-skills@react-best-practices
```

---

## 全部命令

| 命令 | 说明 |
|------|------|
| `npx skills add <pkg>` | 安装技能（支持 GitHub 简写、完整 URL、本地路径） |
| `npx skills list` | 列出已安装技能（别名：`ls`） |
| `npx skills find [query]` | 搜索技能（交互式或按关键字） |
| `npx skills remove [skills]` | 移除技能（别名：`rm`） |
| `npx skills update [skills]` | 更新技能到最新版本 |
| `npx skills init [name]` | 创建新的 SKILL.md 模板 |

---

## 安装范围

| 范围 | 标志 | 安装位置 | 适用场景 |
|------|------|----------|----------|
| **项目级** | （默认） | `./<agent>/skills/` | 提交到 Git，与团队共享 |
| **全局** | `-g` | `~/<agent>/skills/` | 所有项目可用 |

注意：不同代理的技能目录不同——Claude Code 用 `.claude/skills/`，Cursor/Copilot/Codex 用 `.agents/skills/`，Cline 用 `.cline/skills/`。Skills CLI 会自动检测你安装了哪些代理。

---

## 安装方式

| 方式 | 标志 | 说明 |
|------|------|------|
| **符号链接（推荐）** | （默认） | 从每个代理创建符号链接指向技能副本。单一事实来源，更新方便。 |
| **复制** | `--copy` | 为每个代理创建独立副本。在不支持符号链接的环境中使用。 |

---

## 支持的代理

Skills CLI 自动检测本机安装的编码代理，涵盖 50+ 种，包括：

- **Claude Code** — `.claude/skills/`
- **Cursor** — `.agents/skills/`（共享通用目录）
- **GitHub Copilot** — `.agents/skills/`
- **Codex** — `.agents/skills/`
- **Gemini CLI** — `.agents/skills/`
- **Windsurf** — `.windsurf/skills/`
- **Cline** — `.agents/skills/`
- 以及 OpenCode、Roo Code、Kiro CLI、Qwen Code、Augment、Trae 等

完整列表：https://github.com/vercel-labs/skills#supported-agents

---

## 创建自己的技能

技能就是一个包含 `SKILL.md` 文件的目录。使用以下命令初始化：

```bash
npx skills init my-skill
```

`SKILL.md` 格式（YAML frontmatter + Markdown 正文）：

```markdown
---
name: my-skill
description: 何时使用这个技能（触发条件）
---

# 我的技能

技能的指令内容，AI 代理会遵循这些指令。
```

### 必填字段
- `name`：唯一标识符（小写、可用连字符）
- `description`：描述何时触发该技能（用第三人称）

### 技能存储位置

在仓库中，技能可以从以下位置被发现：
- 根目录（如果有 `SKILL.md`）
- `skills/` 目录及其子目录
- `.claude/skills/`、`.agents/skills/` 等代理配置目录
- 插件清单（`.claude-plugin/marketplace.json`）

---

## 更多信息

- **技能市场：** https://skills.sh/
- **规范文档：** https://agentskills.io
- **GitHub 仓库：** https://github.com/vercel-labs/skills
