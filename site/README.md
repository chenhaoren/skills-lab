# Skills Lab 站点

基于 VitePress 构建的静态文档站点，将 skills-lab 的源码分析结果以可阅读的博客形式呈现。

## 快速开始

```bash
cd site
npm install
npm run dev
```

浏览器打开 `http://localhost:5173/skills-lab/` 即可预览。

## 构建

```bash
npm run build
```

构建产物在 `.vitepress/dist/` 目录。

## 部署到 GitHub Pages

### 方式一：GitHub Actions（推荐）

推送代码到 GitHub 后，Actions 会自动构建并部署。首次需要：

1. 在仓库 Settings > Pages 中，将 Source 设为 **GitHub Actions**
2. 推送 `site/` 目录的变更到 `main` 分支

### 方式二：手动部署

```bash
npm run build
# 将 .vitepress/dist/ 的内容推送到 gh-pages 分支
```

## 目录结构

```
site/
├── .vitepress/
│   ├── config.mts          # VitePress 配置
│   └── theme/
│       ├── index.ts         # 主题入口
│       └── style.css        # 自定义样式（暗色学术主题）
├── public/
│   ├── favicon.svg          # 站点图标
│   └── icons/               # SVG 图标集
├── guide/                   # 学习指南
│   ├── 00-学习路线图.md
│   └── 04-全体系源码级拆解.md
├── skills-cli/              # Skills CLI 拆解
│   ├── 01-项目概览.md
│   ├── 02-源码级全拆解.md
│   └── 03-skills-zh-逐文件导读.md
├── superpowers/             # Superpowers 拆解
│   ├── 01-完整开发方法论.md
│   ├── 02-源码级全拆解.md
│   ├── 03-superpowers-zh-导读_上.md
│   └── 04-superpowers-zh-导读_下.md
├── cross/                   # 跨项目分析
│   ├── 01-融会贯通.md
│   ├── 02-可复用参考_上.md
│   └── 03-可复用参考_下.md
├── index.md                 # 首页（Hero + Feature Cards）
├── package.json
└── README.md
```

## 同步文档

`site/` 下的 markdown 文件是 `docs/` 原始文档的副本。当原始文档更新后，需要手动同步：

```bash
# 从 docs/ 同步到 site/
cp ../docs/00-学习路线图.md guide/
cp ../docs/04-全体系源码级拆解.md guide/
cp ../docs/skills-cli/*.md skills-cli/
cp ../docs/superpowers/*.md superpowers/
cp ../docs/跨项目/*.md cross/
```

## 自定义主题

样式在 `.vitepress/theme/style.css` 中，基于 CSS 变量覆盖 VitePress 默认主题：

- 极光白主题，支持亮暗切换
- 标题使用 DM Sans + Inter 字体
- 正文使用 Inter 无衬线字体
- 代码使用 JetBrains Mono 等宽字体
- 蓝色强调色（#2563EB）
