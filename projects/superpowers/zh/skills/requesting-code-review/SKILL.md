---
name: 请求代码审查
description: "在完成任务、实现主要功能或合并前使用，验证工作是否符合要求"
---

# 请求代码审查

派发 superpowers:code-reviewer 子代理，在问题级联之前捕获它们。审查者会获得精确构造的上下文进行评估 —— 绝不需要你的会话历史。这能让审查者专注于工作成果本身，而不是你的思考过程，同时保留你自己的上下文以便继续工作。

**核心原则：** 及早审查，频繁审查。

## 何时请求审查

**必须审查：**
- 在子代理驱动开发的每个任务之后
- 在完成主要功能之后
- 在合并到主分支之前

**可选但有益：**
- 遇到困难时（新视角）
- 重构之前（基线检查）
- 修复复杂 bug 之后

## 如何请求

**1. 获取 git SHA：**
```bash
BASE_SHA=$(git rev-parse HEAD~1)  # 或 origin/main
HEAD_SHA=$(git rev-parse HEAD)
```

**2. 派发 code-reviewer 子代理：**

使用 Task 工具，类型为 superpowers:code-reviewer，填写 `code-reviewer.md` 中的模板

**占位符：**
- `{WHAT_WAS_IMPLEMENTED}` - 你刚刚构建的内容
- `{PLAN_OR_REQUIREMENTS}` - 它应该做什么
- `{BASE_SHA}` - 起始提交
- `{HEAD_SHA}` - 结束提交
- `{DESCRIPTION}` - 简要总结

**3. 处理反馈：**
- 严重问题立即修复
- 重要问题在继续之前修复
- 次要问题记录待后续处理
- 如果审查者错了，推回去（附上理由）

## 示例

```
[刚刚完成 Task 2：添加验证函数]

你：让我在继续之前请求代码审查。

BASE_SHA=$(git log --oneline | grep "Task 1" | head -1 | awk '{print $1}')
HEAD_SHA=$(git rev-parse HEAD)

[派发 superpowers:code-reviewer 子代理]
  WHAT_WAS_IMPLEMENTED: 会话索引的验证和修复函数
  PLAN_OR_REQUIREMENTS: docs/superpowers/plans/deployment-plan.md 中的 Task 2
  BASE_SHA: a7981ec
  HEAD_SHA: 3df7661
  DESCRIPTION: 添加了 verifyIndex() 和 repairIndex()，支持 4 种问题类型

[子代理返回]：
  优势：架构清晰，有真实测试
  问题：
    重要：缺少进度指示器
    次要：报告间隔使用了魔法数字（100）
  评估：可以继续

你：[修复进度指示器]
[继续执行 Task 3]
```

## 与工作流程的集成

**子代理驱动开发：**
- 在**每个**任务之后审查
- 在问题叠加之前捕获它们
- 修复后再进入下一个任务

**执行计划：**
- 在每批任务（3 个）之后审查
- 获取反馈，应用，继续

**临时开发：**
- 合并前审查
- 遇到困难时审查

## 红旗警示

**切勿：**
- 因为"它很简单"而跳过审查
- 忽略严重问题
- 在未修复重要问题的情况下继续
- 与有效的技术反馈争论

**如果审查者错了：**
- 用技术推理推回去
- 展示证明其有效的代码/测试
- 请求澄清

参见模板：requesting-code-review/code-reviewer.md
