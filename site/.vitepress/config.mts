import { defineConfig } from 'vitepress'

const base = '/skills-lab/'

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
    // Google Fonts: Playfair Display for headings, Inter for body, JetBrains Mono for code
    ['link', {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
    }],
  ],

  themeConfig: {
    logo: '/favicon.svg',

    siteTitle: 'Skills Lab',

    nav: [
      { text: '首页', link: '/' },
      { text: '学习路线图', link: '/guide/00-学习路线图' },
      { text: 'Skills CLI', link: '/skills-cli/01-项目概览' },
      { text: 'Superpowers', link: '/superpowers/01-完整开发方法论' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: '学习指南',
          items: [
            { text: '学习路线图', link: '/guide/00-学习路线图' },
            { text: '全体系源码级拆解', link: '/guide/04-全体系源码级拆解' },
          ],
        },
      ],

      '/skills-cli/': [
        {
          text: 'Skills CLI 拆解',
          items: [
            { text: '项目概览', link: '/skills-cli/01-项目概览' },
            { text: '源码级全拆解', link: '/skills-cli/02-源码级全拆解' },
            { text: 'skills-zh 逐文件导读', link: '/skills-cli/03-skills-zh-逐文件导读' },
          ],
        },
      ],

      '/superpowers/': [
        {
          text: 'Superpowers 拆解',
          items: [
            { text: '完整开发方法论', link: '/superpowers/01-完整开发方法论' },
            { text: '源码级全拆解', link: '/superpowers/02-源码级全拆解' },
            { text: 'superpowers-zh 导读（上）', link: '/superpowers/03-superpowers-zh-导读_上' },
            { text: 'superpowers-zh 导读（下）', link: '/superpowers/04-superpowers-zh-导读_下' },
          ],
        },
      ],

      '/cross/': [
        {
          text: '跨项目分析',
          items: [
            { text: '融会贯通', link: '/cross/01-融会贯通' },
            { text: '可复用参考指南（上）', link: '/cross/02-可复用参考_上' },
            { text: '可复用参考指南（下）', link: '/cross/03-可复用参考_下' },
          ],
        },
      ],
    },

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
    /\/tree\/main\/projects\//,   // GitHub 源码引用
  ],
})
