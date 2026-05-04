# skills-zh 项目逐文件导读

> 本文档逐文件讲解中文化后的 skills-zh 项目，让你彻底理解每个文件的运作机制。

---

## 项目概览

```
skills-zh/
├── README.md                      ← 中文版项目说明
└── skills/
    └── find-skills/
        └── SKILL.md               ← "查找技能" 技能
```

skills CLI 本身的源代码（`src/` 目录下的 TypeScript）不需要中文化。项目中文化只涉及：
1. **README.md** - 面向中文开发者的项目文档
2. **skills/find-skills/SKILL.md** - 内置的"查找技能"技能

---

## 文件 1: README.md（中文版项目说明）

**这是干什么的？**

一个面向中文开发者的 Skills CLI 使用手册。就像 npm 的中文文档一样，教你如何安装、管理和创建技能。

**运作模式：**

```
告诉用户:
  1. Skills CLI 是什么（Agent Skills 的包管理器）
  2. 安装命令格式: npx skills add owner/repo
  3. 7 个主要命令（add, list, find, remove, update, init）
  4. 两种安装范围（项目级 vs 全局）
  5. 两种安装方式（symlink vs copy）
  6. 50+ 支持哪些代理
  7. 如何创建自己的技能（SKILL.md 格式）
```

**关键信息：**

| 命令 | 功能 | 示例 |
|------|------|------|
| `npx skills add <pkg>` | 从 GitHub 等来源安装技能 | `npx skills add vercel-labs/agent-skills` |
| `npx skills list` | 列出已安装的技能 | `npx skills list -g`（查看全局） |
| `npx skills find [query]` | 搜索技能 | `npx skills find react` |
| `npx skills remove [skills]` | 移除技能 | `npx skills rm my-skill` |
| `npx skills update [skills]` | 更新技能 | `npx skills update -g` |
| `npx skills init [name]` | 创建新技能模板 | `npx skills init my-skill` |

**安装范围区别：**
- **项目级**（默认）：安装在当前项目目录，可提交到 Git 与团队共享
- **全局**（`-g` 标志）：安装在用户主目录，所有项目可用

**安装方式：**
- **Symlink**（推荐）：创建符号链接，单一事实来源，更新方便
- **Copy**（备选）：直接复制文件，兼容不支持符号链接的环境

---

## 文件 2: skills/find-skills/SKILL.md（查找技能）

**这是干什么的？**

这是一个"技能"，当用户说"帮我找个做 X 的技能"时触发。它让 AI 代理知道如何搜索和推荐其他技能。

**运作模式：**

这个技能定义了 **6 步流程**，AI 代理按顺序执行：

### 第一步：了解需求

```
用户说"如何做 X" → AI 确定:
  1. 这是哪个领域？（React？测试？部署？）
  2. 具体任务是什么？
  3. 有没有可能已经有现成的技能？
```

### 第二步：先查排行榜

```
AI 打开 skills.sh 排行榜
如果没有覆盖用户需求 → 进入第三步
```

### 第三步：搜索

```bash
npx skills find [query]
# 示例: npx skills find react performance
```

### 第四步：验证质量

AI 不能盲目推荐，必须检查：
1. **安装量**：1000+ 才可信，100 以下要谨慎
2. **来源信誉**：vercel-labs、anthropics、microsoft 等官方来源更可靠
3. **GitHub 星标**：源仓库少于 100 星要怀疑

### 第五步：展示选项

AI 向用户呈现：
- 技能名称和功能
- 安装量和来源
- 安装命令
- 学习链接

### 第六步：提供安装

```bash
npx skills add <owner/repo@skill> -g -y
# -g: 全局安装
# -y: 跳过确认
```

**如果没找到技能：** AI 说"没找到，但我可以直接帮你，或者你可以用 `npx skills init` 创建自己的技能。"

---

## 这个技能教会 AI 什么？

当你在 Claude Code 中问"有没有能做 PR 审查的技能"时，AI 会：

1. **触发** `find-skills` 技能（因为你的问题匹配了"找一个做 X 的技能"）
2. **打开** `skills.sh` 排行榜
3. **运行** `npx skills find pr review`
4. **验证** 搜索结果的安装量和来源
5. **推荐** 给你并询问是否要安装
6. **安装** 如果你说"好"

整个过程自动化，你不离开聊天界面。
