# Skills Lab - Agent Skills 源码学习工坊

> 用"拆解源码"的方式，从零掌握 Agent Skills 生态系统的设计原理和工程实现。

---

## 这是什么？

这是一个**学习项目**——我把 Agent Skills 生态系统中最核心的两个开源项目（Skills CLI 和 Superpowers）做了完整的源码级拆解，写成了 10+ 篇教学文档。

**目标读者**：想理解 Agent Skills 怎么工作、想自己写 Skill、想学习这种工程设计模式的开发者。

---

## 目录结构

```
skills-lab/
├── docs/                     ← 学习文档（从这里开始）
│   ├── 00-学习路线图.md        ← 入口，告诉你按什么顺序读
│   ├── 04-全体系源码级拆解.md   ← 一站式总览
│   ├── skills-cli/           ← Skills CLI 拆解（3 篇）
│   ├── superpowers/          ← Superpowers 拆解（4 篇）
│   └── 跨项目/                ← 融会贯通 + 可复用参考（3 篇）
│
├── projects/                 ← 两个开源项目的源码（只读参考）
│   ├── skills-cli/           ← Agent Skills 包管理器
│   └── superpowers/          ← AI 编码代理开发方法论
│
└── my-skills/                ← 我写的自定义 Skill
    └── source-code-analyzer/ ← 源码阅读拆解 Skill
```

---

## 快速开始

**如果你只有 5 分钟**，读这篇就够了：[docs/04-全体系源码级拆解.md](docs/04-全体系源码级拆解.md)

**如果你想系统学习**，从这里开始：[docs/00-学习路线图.md](docs/00-学习路线图.md)

---

## 两个核心项目

| 项目 | 一句话 | 类比 |
|------|--------|------|
| **Skills CLI** | Agent Skills 的包管理器 | 相当于 npm，但管的是 AI 技能 |
| **Superpowers** | AI 编码代理的完整开发方法论 | 相当于敏捷开发，但对象是 AI |

---

## 你会学到什么？

- Skills CLI 是怎么把远程仓库的 Skill 装到本地 Agent 的（1900 行核心源码拆解）
- Superpowers 是怎么在 Agent 启动时自动注入工作流的（SessionStart Hook 机制）
- 跨 50+ 种 AI 编码代理的统一 skill 分发方案（Agent 注册表模式）
- 双锁文件机制：全局更新追踪 + 项目级可重现安装
- 14 个生产级 Skill 的设计模式：brainstorming → TDD → systematic-debugging 完整链路

---

## 学习路径

```
入门（理解干了什么）
  → docs/skills-cli/01-项目概览.md
  → docs/superpowers/01-完整开发方法论.md
  → docs/跨项目/01-融会贯通.md

深入（理解怎么设计的）
  → docs/skills-cli/02-源码级全拆解.md
  → docs/superpowers/02-源码级全拆解.md

实操（对照代码读懂每一行）
  → 6 篇逐文件导读文档

应用（开始自己做）
  → docs/跨项目/02-可复用参考_上.md + 03-可复用参考_下.md
  → my-skills/source-code-analyzer/SKILL.md（一个完整示例）
```

---

## 相关资源

- [Agent Skills 规范](https://agentskills.io)
- [Skills CLI 源码](https://github.com/vercel-labs/skills)
- [Superpowers 源码](https://github.com/obra/superpowers)
- [Skills 市场](https://skills.sh)
