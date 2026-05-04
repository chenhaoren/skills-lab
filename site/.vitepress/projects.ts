/**
 * 项目分类元数据
 *
 * 添加新项目时，在这里加一行即可自动出现在站点上。
 * （同时需将 docs/<name>/ 的 markdown 文件同步到 site/<name>/）
 *
 * key   = 目录名（也是 URL 路径段）
 * value = 侧栏和导航显示的名称
 */
export const PROJECT_MAP: Record<string, string> = {
  guide: '学习指南',
  'skills-cli': 'Skills CLI 拆解',
  superpowers: 'Superpowers 拆解',
  cross: '跨项目分析',
}

/** 首页展示顺序 */
export const PROJECT_ORDER = ['guide', 'skills-cli', 'superpowers', 'cross']

/** 出现在顶部导航栏中的项目 */
export const NAV_PROJECTS = ['guide', 'skills-cli', 'superpowers']
