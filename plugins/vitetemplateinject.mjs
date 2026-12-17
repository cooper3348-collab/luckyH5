import fs from 'fs'
import path from 'path'
import { parse } from '@vue/compiler-sfc'
import { parse as parseJsonc } from 'jsonc-parser'

/**
 * 自定义 Vite 插件：在 Vue 页面模板中自动注入组件代码（仅限真实页面）
 * @param {string[]} insertTemplates - 要插入到 template 中的 HTML 字符串数组
 */
export default function vitePluginTemplateInject(insertTemplates = []) {
  const injectComment = '<!-- injected-by-vite-plugin-template-inject -->'
  let pagePaths = []

  return {
    name: 'vite-plugin-template-inject',
    enforce: 'pre',
    configResolved(config) {
      const pagesJsonPath = path.resolve(config.root, 'src/pages.json')
      if (fs.existsSync(pagesJsonPath)) {
        const raw = fs.readFileSync(pagesJsonPath, 'utf-8')
        const pagesJson = parseJsonc(raw)
        const normalizePath = (base, relativePath) =>
          path.posix.join(base, relativePath).replace(/^\/*/, '') + '.vue'
        const extractPaths = (list, base = '') =>
          (list || []).map(p => '/' + normalizePath(base, p.path))
        const pages = extractPaths(pagesJson.pages)
        const subPages = (pagesJson.subPackages || []).flatMap(pkg =>
          extractPaths(pkg.pages, pkg.root)
        )
        pagePaths = [...pages, ...subPages]
      }
    },
    transform(code, id) {
      if (!id.endsWith('.vue')) return
      if (!id.includes('/pages/')) return
      const normalizedId = id.split('src')[1]
      if (!pagePaths.includes(normalizedId)) return
      const { descriptor } = parse(code)
      const templateBlock = descriptor.template
      if (!templateBlock || !templateBlock.content) return
      const originalTemplate = templateBlock.content
      if (originalTemplate.includes(injectComment)) return
      const injectCode = `${injectComment}\n${insertTemplates.join('\n')}\n`
      const modifiedTemplate = originalTemplate + injectCode
      const before = code.slice(0, templateBlock.loc.start.offset)
      const after = code.slice(templateBlock.loc.end.offset)
      return {
        code: `${before}\n${modifiedTemplate}\n${after}`,
        map: null,
      }
    }
  }
}
