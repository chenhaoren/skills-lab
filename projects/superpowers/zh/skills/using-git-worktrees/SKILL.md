---
name: 使用 Git 工作树
description: "在需要从当前工作空间隔离或在执行实施计划前创建隔离的 Git 工作树时使用"
---

# 使用 Git 工作树

## 概述

Git 工作树创建隔离的工作空间，共享同一个仓库，允许你在多个分支上同时工作，无需切换。

**核心原则：** 系统化目录选择 + 安全验证 = 可靠的隔离。

**开始时的宣告：**"我正在使用 using-git-worktrees 技能来建立一个隔离的工作空间。"

## 目录选择流程

按以下优先级顺序进行：

### 1. 检查现有目录

```bash
# 按优先级顺序检查
ls -d .worktrees 2>/dev/null     # 首选（隐藏）
ls -d worktrees 2>/dev/null      # 备选
```

**如果找到：** 使用该目录。如果两者都存在，`.worktrees` 优先。

### 2. 检查 CLAUDE.md

```bash
grep -i "worktree.*director" CLAUDE.md 2>/dev/null
```

**如果指定了偏好：** 直接使用，无需询问。

### 3. 询问用户

如果没有目录存在，也没有 CLAUDE.md 偏好：

```
未找到工作树目录。我应该在何处创建工作树？

1. .worktrees/（项目本地，隐藏）
2. ~/.config/superpowers/worktrees/<项目名称>/（全局位置）

你更倾向于哪个？
```

## 安全验证

### 对于项目本地目录（.worktrees 或 worktrees）

**必须在创建工作树之前验证目录已被忽略：**

```bash
# 检查目录是否被忽略（会检查本地、全局和系统 gitignore）
git check-ignore -q .worktrees 2>/dev/null || git check-ignore -q worktrees 2>/dev/null
```

**如果未被忽略：**

根据 Jesse 的规则"立即修复损坏的东西"：
1. 向 .gitignore 添加相应条目
2. 提交更改
3. 继续进行工作树创建

**为什么至关重要：** 防止意外将工作树内容提交到仓库。

### 对于全局目录（~/.config/superpowers/worktrees）

无需 .gitignore 验证 —— 完全在项目外部。

## 创建步骤

### 1. 检测项目名称

```bash
project=$(basename "$(git rev-parse --show-toplevel)")
```

### 2. 创建工作树

```bash
# 确定完整路径
case $LOCATION in
  .worktrees|worktrees)
    path="$LOCATION/$BRANCH_NAME"
    ;;
  ~/.config/superpowers/worktrees/*)
    path="~/.config/superpowers/worktrees/$project/$BRANCH_NAME"
    ;;
esac

# 创建带新分支的工作树
git worktree add "$path" -b "$BRANCH_NAME"
cd "$path"
```

### 3. 运行项目设置

自动检测并运行适当的设置：

```bash
# Node.js
if [ -f package.json ]; then npm install; fi

# Rust
if [ -f Cargo.toml ]; then cargo build; fi

# Python
if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
if [ -f pyproject.toml ]; then poetry install; fi

# Go
if [ -f go.mod ]; then go mod download; fi
```

### 4. 验证干净的基线

运行测试以确保工作树以干净状态启动：

```bash
# 示例 —— 使用项目适当的命令
npm test
cargo test
pytest
go test ./...
```

**如果测试失败：** 报告失败，询问是继续还是调查。

**如果测试通过：** 报告就绪。

### 5. 报告位置

```
工作树已就绪，位于 <完整路径>
测试通过（<N> 个测试，0 个失败）
已准备好实现 <功能名称>
```

## 快速参考

| 情况 | 操作 |
|------|------|
| `.worktrees/` 存在 | 使用它（验证已被忽略） |
| `worktrees/` 存在 | 使用它（验证已被忽略） |
| 两者都存在 | 使用 `.worktrees/` |
| 都不存在 | 检查 CLAUDE.md → 询问用户 |
| 目录未被忽略 | 添加到 .gitignore + 提交 |
| 测试在基线阶段失败 | 报告失败 + 询问 |
| 没有 package.json/Cargo.toml | 跳过依赖安装 |

## 常见错误

### 跳过忽略验证

- **问题：** 工作树内容被跟踪，污染 git status
- **修复方法：** 在创建项目本地工作树之前，始终使用 `git check-ignore`

### 假设目录位置

- **问题：** 造成不一致，违反项目约定
- **修复方法：** 遵循优先级：现有目录 > CLAUDE.md > 询问用户

### 测试失败仍然继续

- **问题：** 无法区分新 bug 和预先存在的问题
- **修复方法：** 报告失败，获得明确许可后再继续

### 硬编码设置命令

- **问题：** 在使用不同工具的项目上会出错
- **修复方法：** 从项目文件（package.json 等）自动检测

## 示例工作流程

```
你：我正在使用 using-git-worktrees 技能来建立一个隔离的工作空间。

[检查 .worktrees/ —— 存在]
[验证已被忽略 —— git check-ignore 确认 .worktrees/ 已被忽略]
[创建工作树：git worktree add .worktrees/auth -b feature/auth]
[运行 npm install]
[运行 npm test —— 47 个测试通过]

工作树已就绪，位于 /Users/jesse/myproject/.worktrees/auth
测试通过（47 个测试，0 个失败）
已准备好实现 auth 功能
```

## 红旗警示

**切勿：**
- 在未验证已被忽略的情况下创建工作树（项目本地）
- 跳过基线测试验证
- 测试失败而不询问就继续
- 在目录位置不明确时做假设
- 跳过 CLAUDE.md 检查

**始终：**
- 遵循目录优先级：现有目录 > CLAUDE.md > 询问用户
- 验证项目本地目录已被忽略
- 自动检测并运行项目设置
- 验证测试基线的干净状态

## 集成

**被以下技能调用：**
- **brainstorming**（阶段 4）—— 在设计获批且后续需要实现时**必须使用**
- **subagent-driven-development** —— 执行任何任务前**必须使用**
- **executing-plans** —— 执行任何任务前**必须使用**
- 任何需要隔离工作空间的技能

**与以下技能配合使用：**
- **finishing-a-development-branch** —— 工作完成后清理时**必须使用**
