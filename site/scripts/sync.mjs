/**
 * 同步脚本 — 将 docs/ 的 markdown 文件复制到 site/
 *
 * 使用方式： cd site && pnpm sync
 * 规则：不会覆盖 site/ 下已存在的文件（保留手动修复的链接）
 *
 * 新增项目流程：
 *   1. 在 docs/<project>/ 下写分析文档
 *   2. 在 .vitepress/projects.ts 中加一行分类名
 *   3. 运行 pnpm sync
 *   4. 手动修复 site/<project>/ 中的链接
 *   5. pnpm build
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE_DIR = path.resolve(__dirname, '..')
const DOCS_DIR = path.resolve(SITE_DIR, '../docs')

/**
 * 源目录名 → 站点目录名 映射
 * key = docs/ 下的目录名，value = site/ 下的目录名
 * 未列出的目录使用原名
 */
const DIR_MAP = {
  '跨项目': 'cross',
}

/** 根目录的 .md 文件合并到 guide/ */
const ROOT_DOCS_TARGET = 'guide'

let copied = 0
let skipped = 0

function syncDir(srcDir, dstDir, label) {
  if (!fs.existsSync(srcDir)) return

  const entries = fs.readdirSync(srcDir, { withFileTypes: true })
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name)
    const dstPath = path.join(dstDir, entry.name)
    if (entry.isDirectory()) continue // 不递归子目录（所有 md 在同一层）
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue
    if (fs.existsSync(dstPath)) { skipped++; continue }
    fs.mkdirSync(dstDir, { recursive: true })
    fs.copyFileSync(srcPath, dstPath)
    console.log(`  + ${label}/${entry.name}`)
    copied++
  }
}

console.log('\n=== 同步 docs → site ===\n')

const docEntries = fs.readdirSync(DOCS_DIR, { withFileTypes: true })

for (const entry of docEntries) {
  const srcPath = path.join(DOCS_DIR, entry.name)

  if (entry.isDirectory()) {
    // 子目录：如 skills-cli/、跨项目/
    const siteDirName = DIR_MAP[entry.name] || entry.name
    const dstDir = path.join(SITE_DIR, siteDirName)
    syncDir(srcPath, dstDir, siteDirName)
  } else if (entry.isFile() && entry.name.endsWith('.md')) {
    // 根目录 .md → guide/
    const dstPath = path.join(SITE_DIR, ROOT_DOCS_TARGET, entry.name)
    if (fs.existsSync(dstPath)) { skipped++; continue }
    const dstDir = path.join(SITE_DIR, ROOT_DOCS_TARGET)
    fs.mkdirSync(dstDir, { recursive: true })
    fs.copyFileSync(srcPath, path.join(dstDir, entry.name))
    console.log(`  + guide/${entry.name}`)
    copied++
  }
}

console.log(`\n✅ 完成：新增 ${copied} 个，跳过 ${skipped} 个（已有）\n`)
