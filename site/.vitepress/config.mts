import { defineConfig } from 'vitepress'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { PROJECT_MAP, PROJECT_ORDER, NAV_PROJECTS } from './projects'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE_DIR = path.resolve(__dirname, '..')
const base = '/skills-lab/'

/* ══════════════════════════════════════════════
   动态侧栏生成：扫描 site/ 下的项目目录
   新增项目只需：目录 + PROJECT_MAP 条目
   ══════════════════════════════════════════════ */

/**
 * 读取 markdown 文件的第一个 # 标题
 */
function getPageTitle(filePath: string): string {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    const match = content.match(/^#\s+(.+)/m)
    return match ? match[1].trim() : path.basename(filePath, '.md')
  } catch {
    return path.basename(filePath, '.md')
  }
}

/**
 * 扫描 site/ 目录，按 PROJECT_ORDER 生成侧栏
 */
function buildSidebar(): Record<string, any[]> {
  const sidebar: Record<string, any[]> = {}
  const dirs = PROJECT_ORDER.filter((d) => {
    const dirPath = path.join(SITE_DIR, d)
    return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory()
  })

  // 也包含 PROJECT_MAP 中但不在 PROJECT_ORDER 里的目录（新项目默认追加到最后）
  const extraDirs = Object.keys(PROJECT_MAP).filter(
    (d) => !PROJECT_ORDER.includes(d),
  )
  const allDirs = [...dirs, ...extraDirs]

  for (const dir of allDirs) {
    const dirPath = path.join(SITE_DIR, dir)
    if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) continue

    const files = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith('.md'))
      .sort()

    if (files.length === 0) continue

    const items = files.map((f) => ({
      text: getPageTitle(path.join(SITE_DIR, dir, f)),
      link: `/${dir}/${f.replace(/\.md$/, '')}`,
    }))

    sidebar[`/${dir}/`] = [
      {
        text: PROJECT_MAP[dir] || dir,
        items,
      },
    ]
  }

  return sidebar
}

/* ══════════════════════════════════════════════
   动态导航栏
   ══════════════════════════════════════════════ */

function buildNav(): Array<{ text: string; link: string }> {
  const nav: Array<{ text: string; link: string }> = [
    { text: '首页', link: '/' },
  ]

  for (const key of NAV_PROJECTS) {
    const dirPath = path.join(SITE_DIR, key)
    if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) continue

    const files = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith('.md'))
      .sort()
    if (files.length === 0) continue

    const label = PROJECT_MAP[key] || key
    const firstDoc = files[0].replace(/\.md$/, '')
    nav.push({ text: label, link: `/${key}/${firstDoc}` })
  }

  return nav
}

/* ══════════════════════════════════════════════
   VitePress 配置
   ══════════════════════════════════════════════ */

const sidebar = buildSidebar()
const nav = buildNav()

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: 'Skills Lab',
  description: 'Agent Skills 源码学习工坊 — 从源码级拆解掌握 AI 编码代理技能系统',

  lastUpdated: true,
  cleanUrls: true,

  head: [
    ['meta', { charset: 'utf-8' }],
    ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0' }],
    ['link', { rel: 'icon', href: `${base}favicon.svg` }],
    ['meta', { property: 'og:title', content: 'Skills Lab — Agent Skills 源码学习工坊' }],
    ['meta', { property: 'og:description', content: '从零开始掌握 Agent Skills 生态系统的设计原理和工程实现' }],
    ['link', {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Inter:wght@400;450;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
    }],
  ],

  themeConfig: {
    logo: '/favicon.svg',

    siteTitle: 'Skills Lab',

    nav,

    sidebar,

    editLink: {
      pattern: 'https://github.com/chenhaoren/skills-lab/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/chenhaoren/skills-lab' },
    ],

    footer: {
      message: '基于 MIT 协议开源 — 用源码拆解的方式学习 Agent Skills',
      copyright: 'Copyright © 2026 Skills Lab',
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    search: {
      provider: 'local',
    },

    outline: {
      level: [2, 3],
      label: '目录',
    },

    lastUpdatedText: '最后更新',
  },

  markdown: {
    lineNumbers: true,
    imageLazyLoading: true,
  },

  ignoreDeadLinks: [
    /\/tree\/main\/projects\//,
  ],
})
