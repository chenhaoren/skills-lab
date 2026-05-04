# superpowers-zh 项目逐文件导读（上篇：启动层 + 核心技能）

> 本文档逐文件讲解中文化后的 superpowers-zh 项目。

---

## 项目鸟瞰

```
superpowers-zh/
├── hooks/                              ← 启动层（每次会话自动运行）
│   ├── hooks.json                      ← 注册会话钩子
│   ├── session-start                   ← 核心注入脚本
│   └── run-hook.cmd                    ← Windows/Unix 兼容包装
│
├── skills/                             ← 12+ 个技能
│   ├── using-superpowers/              ← 📍 元技能（入口）
│   ├── brainstorming/                  ← 头脑风暴
│   ├── writing-plans/                  ← 编写计划
│   ├── executing-plans/                ← 执行计划
│   ├── subagent-driven-development/   ← 子代理驱动开发
│   ├── test-driven-development/        ← TDD
│   ├── systematic-debugging/           ← 系统化调试
│   ├── verification-before-completion/ ← 完成前验证
│   ├── requesting-code-review/         ← 请求审查
│   ├── receiving-code-review/          ← 接收审查
│   ├── using-git-worktrees/            ← Git 工作树
│   ├── finishing-a-development-branch/ ← 完成分支
│   ├── dispatching-parallel-agents/    ← 并行派发
│   └── writing-skills/                 ← 编写技能
│
├── agents/
│   └── code-reviewer.md                ← 代码审查代理模板
│
└── commands/                           ← 废弃命令（引导用户用技能）
```

---

# 第一部分：启动层（hooks/）

这是 Superpowers 最核心的机制——没有它，所有技能只是磁盘上的文件。

## 文件 1: hooks/hooks.json

**这是干什么的？**

注册一个"会话启动钩子"。每次你打开 Claude Code 新会话时，这个钩子自动运行。

```json
{
  "hooks": {
    "SessionStart": [{           ← 事件：会话启动
      "matcher": "startup|clear|compact",  ← 触发条件：新建/清空/压缩
      "hooks": [{
        "type": "command",      ← 执行命令
        "command": ".../run-hook.cmd session-start",  ← 运行 session-start 脚本
        "async": false           ← 同步执行（必须等它完成）
      }]
    }]
  }
}
```

**运作模式：**

```
你启动 Claude Code
       ↓
Claude Code 检查 hooks.json
       ↓
匹配 "startup"
       ↓
执行 run-hook.cmd session-start
       ↓
session-start 脚本读取 using-superpowers/SKILL.md
       ↓
把内容注入到当前会话的上下文中
       ↓
你的 AI 代理"醒来"时，已经知道"我有超能力"
```

**关键设计：** `async: false` 表示同步——AI 代理不会开始响应你的消息，直到这个钩子执行完毕。这保证了注入的内容在 AI 做任何事情之前就位。

---

## 文件 2: hooks/session-start（核心引擎）

**这是干什么的？**

一个 Bash 脚本，每次会话启动时自动将 `using-superpowers` 技能的内容注入到 AI 的"大脑"中。

**运作模式（逐行拆解）：**

```bash
#!/usr/bin/env bash
set -euo pipefail          # 严格模式：任何错误就退出

# 1. 确定插件根目录
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PLUGIN_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
# 示例结果: PLUGIN_ROOT = /Users/你/.claude/plugins/superpowers

# 2. 检查旧版技能目录，给出迁移警告
if [ -d "$HOME/.config/superpowers/skills" ]; then
    warning_message="...请将自定义技能移动到 ~/.claude/skills..."
fi

# 3. 读取核心技能文件
using_superpowers_content=$(cat "${PLUGIN_ROOT}/skills/using-superpowers/SKILL.md")
# 这读取了 using-superpowers/SKILL.md 的全部内容

# 4. 转义为 JSON 字符串（纯 Bash 实现，无外部依赖）
escape_for_json() {
    local s="$1"
    s="${s//\\/\\\\}"          # 反斜杠 → 双反斜杠
    s="${s//\"/\\\"}"          # 双引号 → \"
    s="${s//$'\n'/\\n}"       # 换行符 → \n
    printf '%s' "$s"
}

# 5. 构造注入上下文
session_context="<EXTREMELY-IMPORTANT>
You have superpowers.
**下面是你 'superpowers:using-superpowers' 技能的完整内容：**
${using_superpowers_escaped}
${warning_escaped}
</EXTREMELY-IMPORTANT>"

# 6. 根据不同平台输出不同 JSON 格式
if [ -n "${CURSOR_PLUGIN_ROOT:-}" ]; then
    # Cursor 格式
    printf '{"additional_context": "%s"}\n' "$session_context"
elif [ -n "${CLAUDE_PLUGIN_ROOT:-}" ] && [ -z "${COPILOT_CLI:-}" ]; then
    # Claude Code 格式
    printf '{"hookSpecificOutput": {"hookEventName": "SessionStart", "additionalContext": "%s"}}\n' "$session_context"
else
    # Copilot CLI / 通用格式
    printf '{"additionalContext": "%s"}\n' "$session_context"
fi
```

**为什么这个设计很巧妙？**

1. **零外部依赖** — JSON 转义用纯 Bash 实现，不需要 jq 或其他工具
2. **跨平台** — 用一个脚本适配 Cursor、Claude Code、Copilot CLI 三种平台
3. **无缝注入** — 用户感知不到这个过程，技能已经"装进"AI 大脑
4. **旧版检测** — 自动发现旧版安装并给出迁移提示

---

## 文件 3: hooks/run-hook.cmd

**这是干什么的？**

一个"双重人格"脚本——在 Windows 上是批处理文件，在 Unix/Linux 上自动退化为 Shell 脚本。

```
Windows 看到:
  @echo off + 批处理命令 → 找到 Git Bash → 执行 session-start

Unix/Linux 看到:
  : << 'CMDBLOCK' → 这是一个注释 → exec bash session-start
```

**运作模式：**

```bash
# Windows 部分：
if exist "C:\Program Files\Git\bin\bash.exe"
    → 用 Git for Windows 的 bash 执行脚本

# Unix 部分（文件末尾）：
exec bash "${SCRIPT_DIR}/${SCRIPT_NAME}" "$@"
    → 直接用 bash 执行
```

这解决了跨平台兼容性问题——一个文件，两种系统都能用。

---

# 第二部分：元技能（入口）

## 文件 4: skills/using-superpowers/SKILL.md

**这是干什么的？**

**这是整个 Superpowers 的"大脑"。** 这个文件的内容被 session-start 钩子注入到每个 AI 会话中。它不教 AI 写代码，而是教 AI **如何发现和使用技能**。

**运作模式（逐节拆解）：**

### 第一节：SUBAGENT-STOP 标签

```markdown
<SUBAGENT-STOP>
如果你被派发为子代理执行特定任务，请跳过此技能。
</SUBAGENT-STOP>
```

**为什么需要这个？** 当主 AI 派发子代理去做某个具体任务时，子代理不应该加载整个技能系统——它只需要专注执行任务。这个标签提供退出机制。

### 第二节：EXTREMELY-IMPORTANT 块

```markdown
<EXTREMELY-IMPORTANT>
如果你认为哪怕有 1% 的可能性某个技能可能适用，你**绝对必须**调用该技能。
如果某个技能适用于你的任务，**你没有选择。你必须使用它。**
</EXTREMELY-IMPORTANT>
```

**设计意图：** 用最强烈的语气告诉 AI："不要偷懒，用技能是强制性的。" 三个递进句式强调不可协商性。

### 第三节：指令优先级

```
1. 用户的显式指令 — 最高优先级
2. 超能力技能 — 覆盖默认系统行为
3. 默认系统提示 — 最低优先级
```

**为什么重要？** 如果用户说"别用 TDD"（在 CLAUDE.md 中），但 TDD 技能说"必须用 TDD"——听用户的。技能是建议，用户是老板。

### 第四节：如何获取技能

```
Claude Code:  用 Skill 工具。永远不要用 Read 读技能文件。
Copilot CLI:  用 skill 工具。自动发现。
Gemini CLI:   用 activate_skill 工具。
```

**为什么不能用 Read？** 如果用 Read 直接读 SKILL.md，会绕过技能系统的"激活"机制。Skill 工具不仅加载内容，还会触发回调、执行逻辑。

### 第五节：核心规则

```markdown
**在任何回应或行动之前，先调用相关或请求的技能。**
**哪怕只有 1% 的可能性 → 调用技能检查。**
```

**这是整个系统的铁律。** 流程图描述了决策路径：

```
收到用户消息
    ↓
可能有技能适用吗？
    ├── 是（哪怕 1%）→ 调用 Skill 工具 → 按技能执行
    └── 否 → 直接回复
```

### 第六节：12 个"红旗警示"

每个都是 AI 可能用来偷懒的借口：

| AI 的想法 | 真相 |
|-----------|------|
| "这只是个简单问题" | 问题也是任务。检查技能！ |
| "我需要更多上下文" | 先检查技能，再问问题！ |
| "让我先探索代码库" | 技能教你**如何**探索！ |
| "我记得这个技能" | 技能会进化。读最新版！ |
| "这个用技能太过了" | 简单的事也会变复杂。用！ |

### 第七节：技能优先级

```
"我们来构建 X" → 先头脑风暴 → 再实现技能
"修复这个 bug" → 先调试技能 → 再领域特定技能
```

流程技能决定**怎么做**，实现技能指导**具体执行**。

---

# 第三部分：核心流程技能

## 文件 5: skills/brainstorming/SKILL.md（头脑风暴）

**这是干什么的？**

这是工作流的**第一站**。在 AI 写任何代码之前，必须先做设计。这个技能强制 AI 和你充分沟通需求，然后才能动手。

**运作模式：9 步检查清单**

### 第 1 步：探索项目上下文
AI 读取项目文件、文档、最近的 git 提交，了解当前状态。

### 第 2 步：提供视觉伴侣（可选）
如果涉及 UI 设计、布局等视觉问题，AI 可以启动一个浏览器界面展示 mockup。

### 第 3 步：逐一提问澄清
AI 一次只问一个问题，防止信息过载。优先用多选题。

```
❌ 错误："你需要什么样的登录功能？什么颜色主题？要不要记住密码？"
✅ 正确："你希望用户用什么方式登录？（A）邮箱密码（B）OAuth（C）两者都要"
```

### 第 4 步：提出 2-3 种方案
AI 给出不同的实现路径，附带权衡分析和推荐。

### 第 5 步：分部分展示设计
设计文档按复杂度分章节，每章讲完立即确认：

```
"这是整体架构，这样合理吗？"
"这是数据流设计，对吗？"
"这是组件结构，这样可以吗？"
```

### 第 6 步：编写设计文档
保存到 `docs/superpowers/specs/YYYY-MM-DD-主题-design.md` 并提交到 Git。

### 第 7 步：自检
AI 检查设计文档中的四个问题：
1. 有 TBD/TODO 占位符吗？
2. 章节之间有矛盾吗？
3. 范围合适吗？（不是一个计划要做太多事？）
4. 有歧义吗？（可能被理解成两种意思？）

### 第 8 步：用户审阅
AI 说"规格已写入 X 文件，请审阅"。等你批准后再继续。

### 第 9 步：过渡到实施
调用 writing-plans 技能，进入下一阶段。

**硬门控机制：**

```markdown
<HARD-GATE>
在展示设计方案并且用户批准之前，不得调用任何实现技能、
编写任何代码、搭建任何项目或采取任何实现行动。
</HARD-GATE>
```

这是**不可绕过的门**。即使项目看起来再简单（比如"加一个按钮"），也必须经过设计确认。

---

## 文件 6: skills/writing-plans/SKILL.md（编写实施计划）

**这是干什么的？**

设计文档批准后，这个技能把设计拆解成**可执行的原子任务**。它假设执行者对你的代码库一无所知、审美可疑。

**运作模式：**

### 核心假设

```
执行者特征：
  - 熟练的开发者
  - 但对我们工具集和问题领域几乎一无所知
  - 不太懂如何设计好的测试
```

### 任务粒度规则

**每个步骤 = 一个操作（2-5 分钟）：**

```
❌ 错误粒度（太大）：
  "实现用户认证模块"（这可能需要 2 小时）

✅ 正确粒度（2-5 分钟）：
  "编写失败的测试" → 一步
  "运行以确保它失败" → 一步
  "编写最简实现" → 一步
  "运行以确保通过" → 一步
  "提交" → 一步
```

### 每个任务的模板结构

```markdown
### Task N: [组件名称]

**文件：**
- 创建：`src/xxx.ts`
- 修改：`src/xxx.ts:123-145`
- 测试：`tests/xxx.test.ts`

- [ ] **步骤 1：编写失败测试** [完整代码]
- [ ] **步骤 2：运行确认失败** [命令 + 预期输出]
- [ ] **步骤 3：编写最简实现** [完整代码]
- [ ] **步骤 4：运行确认通过** [命令 + 预期输出]
- [ ] **步骤 5：提交** [git 命令]
```

### 禁止的占位符

```
❌ "TBD"、"TODO"、"稍后实现"
❌ "添加适当的错误处理"（没有具体代码）
❌ "类似 Task N"（执行者可能乱序阅读！）
❌ 涉及未在任何任务中定义的类型或函数
```

### 自检（写完后 AI 自动执行）

1. **规格覆盖** — 设计文档中的每个要求都能对应到某个任务
2. **占位符扫描** — 搜索上述禁止的占位符
3. **类型一致性** — Task 3 中定义的函数名在 Task 7 中是否一致

### 执行交接

计划写完后，AI 给你两个选择：

```
1. 子代理驱动（推荐）— 每任务一个子代理 + 自动审查
2. 内联执行 — 在当前会话中批量执行 + 检查点
```

---

## 文件 7: skills/executing-plans/SKILL.md（执行计划）

**这是干什么的？**

作为子代理驱动开发的**备选方案**。当子代理不可用时（比如你用的是不支持子代理的终端），这个技能提供简化的执行流程。

**运作模式：3 步流程**

```
Step 1: 加载计划 → 审查 → 如有疑问就问用户
Step 2: 按任务执行 → 标记进度
Step 3: 完成开发 → 调用 finishing-a-development-branch
```

**何时停止寻求帮助：**
- 遇到阻塞（依赖缺失、测试失败、指令不清）
- 计划有关键空白
- 你不理解某个指令
- 验证反复失败

**不要强行通过阻塞点**——停下来问。

---

## 文件 8: skills/subagent-driven-development/SKILL.md（子代理驱动开发）

**这是 Superpowers 最复杂、最核心的技能。**

**这是干什么的？**

把实施计划中的每个任务派发给一个**全新的子代理**（干净的上下文），每个任务完成后做**两阶段审查**。

**运作模式：**

### 核心循环

```
1. 读取计划文件 → 提取所有任务 → 创建 TodoWrite
2. 循环（每个任务）:
   a. 派发实现者子代理
   b. 派发规格审查者（检查实现是否匹配规格）
   c. 派发代码质量审查者（检查代码质量）
   d. 标记完成
3. 全部完成后:
   a. 派发最终代码审查者
   b. 调用 finishing-a-development-branch
```

### 实现者子代理的 4 种状态

| 状态 | 含义 | AI 怎么处理 |
|------|------|------------|
| **DONE** | 完成 | 进入审查 |
| **DONE_WITH_CONCERNS** | 完成但有疑虑 | 先读疑虑，再决定 |
| **NEEDS_CONTEXT** | 缺少信息 | 提供上下文，重新派发 |
| **BLOCKED** | 无法完成 | 评估阻塞原因 |

### 模型选择策略（成本优化）

```
机械实现（1-2 文件，规格明确）→ 用最便宜的模型
集成任务（多文件协调）        → 用标准模型
架构/设计/审查               → 用最强模型
```

### 两阶段审查

**阶段 1：规格合规审查**（spec-reviewer-prompt.md）

审查者 Prompt 的开头非常有意思：
```
## 关键：不要相信报告

实现者完成得可疑地快。他们的报告可能不完整、不准确或过于乐观。
你必须独立验证所有内容。

不要：相信他们的说法
要：读实际代码，逐行比对需求
```

**阶段 2：代码质量审查**（code-quality-reviewer-prompt.md）

```
只有在规格合规审查通过后才能执行。

检查：
- 每个文件是否有单一清晰责任？
- 单元是否可独立理解和测试？
- 实现是否遵循计划中的文件结构？
```

### 为什么这个设计很强大？

1. **子代理从零开始** — 每个子代理有干净的上下文，不会受到之前任务的污染
2. **审查者是"多疑"的** — 故意设计成不信任实现者的报告，强制审查实际代码
3. **顺序不可颠倒** — 必须先检查"做对了"（规格合规），再检查"做好了"（代码质量）
