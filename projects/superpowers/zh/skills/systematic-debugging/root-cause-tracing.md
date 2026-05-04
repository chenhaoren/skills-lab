# 根因追溯

## 概述

Bug 往往在调用栈深处显现（在错误的目录中执行 git init、在错误的位置创建文件、使用错误的路径打开数据库）。你的本能是在错误出现的地方修复，但那是在治疗症状。

**核心原则：** 沿着调用链向后追溯，直到找到原始触发点，然后在源头修复。

## 何时使用

```dot
digraph when_to_use {
    "Bug 深埋在调用栈中？" [shape=diamond];
    "能向后追溯吗？" [shape=diamond];
    "在症状点修复" [shape=box];
    "追溯到原始触发点" [shape=box];
    "更好的做法：同时添加纵深防御" [shape=box];

    "Bug 深埋在调用栈中？" -> "能向后追溯吗？" [label="是"];
    "能向后追溯吗？" -> "追溯到原始触发点" [label="是"];
    "能向后追溯吗？" -> "在症状点修复" [label="否 - 死胡同"];
    "追溯到原始触发点" -> "更好的做法：同时添加纵深防御";
}
```

**在以下情况下使用：**
- 错误在执行的深处发生（而非入口点）
- 堆栈跟踪显示较长的调用链
- 不清楚无效数据的来源
- 需要找到哪个测试/代码触发了问题

## 追溯流程

### 1. 观察症状
```
Error: git init failed in /Users/jesse/project/packages/core
```

### 2. 找到直接原因
**什么代码直接导致了这个问题？**
```typescript
await execFileAsync('git', ['init'], { cwd: projectDir });
```

### 3. 追问：谁调用了这里？
```typescript
WorktreeManager.createSessionWorktree(projectDir, sessionId)
  → 由 Session.initializeWorkspace() 调用
  → 由 Session.create() 调用
  → 由 Project.create() 中的测试调用
```

### 4. 继续向上追溯
**传入了什么值？**
- `projectDir = ''`（空字符串！）
- 空字符串作为 `cwd` 会解析为 `process.cwd()`
- 那就是源代码目录！

### 5. 找到原始触发点
**空字符串从哪里来？**
```typescript
const context = setupCoreTest(); // 返回 { tempDir: '' }
Project.create('name', context.tempDir); // 在 beforeEach 之前访问！
```

## 添加堆栈跟踪

当你无法手动追溯时，添加检测代码：

```typescript
// 在有问题的操作之前
async function gitInit(directory: string) {
  const stack = new Error().stack;
  console.error('DEBUG git init:', {
    directory,
    cwd: process.cwd(),
    nodeEnv: process.env.NODE_ENV,
    stack,
  });

  await execFileAsync('git', ['init'], { cwd: directory });
}
```

**关键：** 在测试中使用 `console.error()`（不要用日志记录器 —— 可能不会显示）

**运行并捕获：**
```bash
npm test 2>&1 | grep 'DEBUG git init'
```

**分析堆栈跟踪：**
- 查找测试文件名
- 找到触发调用的行号
- 识别模式（同一测试？同一参数？）

## 查找哪个测试造成了污染

如果在测试期间出现了某些东西但不知道是哪个测试造成的：

使用本目录中的二分查找脚本 `find-polluter.sh`：

```bash
./find-polluter.sh '.git' 'src/**/*.test.ts'
```

逐个运行测试，在第一个污染源处停下。使用说明见脚本。

## 实际示例：空 projectDir

**症状：** `.git` 创建在 `packages/core/`（源代码目录）中

**追溯链：**
1. `git init` 在 `process.cwd()` 中运行 ← 空的 cwd 参数
2. WorktreeManager 接收到空 projectDir
3. Session.create() 传入了空字符串
4. 测试在 beforeEach 之前访问了 `context.tempDir`
5. setupCoreTest() 初始返回 `{ tempDir: '' }`

**根本原因：** 顶层变量初始化访问了空值

**修复：** 将 tempDir 改为 getter，如果在 beforeEach 之前访问则抛出错误

**同时添加了纵深防御：**
- 第 1 层：Project.create() 验证目录
- 第 2 层：WorkspaceManager 验证非空
- 第 3 层：NODE_ENV 守卫拒绝在 tmpdir 之外执行 git init
- 第 4 层：在 git init 之前记录堆栈跟踪

## 关键原则

```dot
digraph principle {
    "找到了直接原因" [shape=ellipse];
    "能向上追溯一层吗？" [shape=diamond];
    "向后追溯" [shape=box];
    "这是源头吗？" [shape=diamond];
    "在源头修复" [shape=box];
    "在每一层添加验证" [shape=box];
    "Bug 不可能再现" [shape=doublecircle];
    "绝不只是修复症状" [shape=octagon, style=filled, fillcolor=red, fontcolor=white];

    "找到了直接原因" -> "能向上追溯一层吗？";
    "能向上追溯一层吗？" -> "向后追溯" [label="是"];
    "能向上追溯一层吗？" -> "绝不只是修复症状" [label="否"];
    "向后追溯" -> "这是源头吗？";
    "这是源头吗？" -> "向后追溯" [label="否 - 还在继续"];
    "这是源头吗？" -> "在源头修复" [label="是"];
    "在源头修复" -> "在每一层添加验证";
    "在每一层添加验证" -> "Bug 不可能再现";
}
```

**绝不要只修复错误出现的地方。** 追溯回去找到原始触发点。

## 堆栈跟踪技巧

**在测试中：** 使用 `console.error()` 而非日志记录器 —— 日志记录器可能被屏蔽
**在操作之前：** 在危险操作之前记录，而不是在失败之后
**包含上下文：** 目录、工作目录、环境变量、时间戳
**捕获堆栈：** `new Error().stack` 显示完整调用链

## 实际影响

来自调试会话（2025-10-03）：
- 通过 5 层追溯找到根本原因
- 在源头修复（getter 验证）
- 添加了 4 层防御
- 1847 个测试全部通过，零污染
