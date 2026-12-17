/**
 * 开发期给模板里每个元素自动注入 data-v-file="<相对路径>:<行号>"，
 * 这样在浏览器 Elements 面板里能直接看出当前 DOM 来自哪个 .vue 文件。
 *
 * 只在 dev server 生效（apply: 'serve'），任何打包产物都不受影响。
 *
 * 实现方式：
 *   1. 用 @vue/compiler-sfc 把 .vue 拆开，定位 <template> 的内容；
 *   2. 用 @vue/compiler-dom 解析模板，拿到每个元素开始标签的 offset 和行号；
 *   3. 从后往前把属性插进标签名后面（倒序插入，前面元素的 offset 才不会失效）。
 *
 * 注意：
 *   - 只处理 SFC 主文件（跳过 ?vue&type=xxx 这类子请求），避免重复注入；
 *   - <template> 元素本身跳过（不产生真实 DOM）；
 *   - 属性是静态的，不影响 v-for 的 key 与 diff。
 */

import path from 'node:path';
import { parse as parseSfc } from '@vue/compiler-sfc';
import { parse as parseTemplate } from '@vue/compiler-dom';

const ATTR = 'data-v-file';
// 这些标签不落到真实 DOM，注入没有意义
const SKIP_TAGS = new Set(['template', 'slot', 'component']);

function toPosix(p) {
  return p.split(path.sep).join('/');
}

/**
 * 收集所有需要插入的位置。
 * @param {string} content  <template> 内部内容
 * @param {string} fileLabel 相对项目根目录的路径
 * @param {number} templateStartLine <template> 起始标签所在的 SFC 行号
 */
function collectInsertions(content, fileLabel, templateStartLine) {
  let ast;
  try {
    ast = parseTemplate(content, { comments: true });
  } catch (e) {
    // 模板有语法问题时不要阻塞编译，交给后续编译报错
    return [];
  }

  const insertions = [];

  const walk = (node) => {
    if (!node || typeof node !== 'object') return;

    // type 1 = ELEMENT
    if (node.type === 1) {
      const tag = String(node.tag || '');
      const start = node.loc && node.loc.start;
      if (tag && !SKIP_TAGS.has(tag.toLowerCase()) && start && typeof start.offset === 'number') {
        // 从 '<' 往后跳过标签名，属性插在标签名之后
        let i = start.offset + 1;
        if (content[i] === '/') i++;
        while (i < content.length && /[A-Za-z0-9_:.\-]/.test(content[i])) i++;

        const line = templateStartLine + (start.line - 1);
        insertions.push({ offset: i, text: ` ${ATTR}="${fileLabel}:${line}"` });
      }
    }

    if (Array.isArray(node.children)) {
      node.children.forEach(walk);
    }
  };

  walk(ast);
  return insertions;
}

export default function injectDataVFile() {
  let root = process.cwd();

  return {
    name: 'uni-inject-data-v-file',
    apply: 'serve',
    enforce: 'pre',

    configResolved(config) {
      if (config && config.root) root = config.root;
    },

    transform(code, id) {
      const cleanId = id.split('?')[0];

      // 只处理 .vue 主文件
      if (!cleanId.endsWith('.vue')) return null;
      if (id !== cleanId) return null;
      if (cleanId.includes('node_modules')) return null;
      if (typeof code !== 'string' || code.indexOf('<template') === -1) return null;

      let descriptor;
      try {
        descriptor = parseSfc(code, { filename: cleanId }).descriptor;
      } catch (e) {
        return null;
      }

      const tpl = descriptor.template;
      if (!tpl || !tpl.content || !tpl.loc) return null;

      // <template> 内容在整份 SFC 源码里的起始偏移
      const contentStart = code.indexOf(tpl.content, tpl.loc.start.offset);
      if (contentStart < 0) return null;

      const fileLabel = toPosix(path.relative(root, cleanId));
      const insertions = collectInsertions(tpl.content, fileLabel, tpl.loc.start.line);
      if (!insertions.length) return null;

      // 倒序插入，保证前面的 offset 不被前面插入的文本撑开
      insertions.sort((a, b) => b.offset - a.offset);
      let out = code;
      for (const ins of insertions) {
        const at = contentStart + ins.offset;
        out = out.slice(0, at) + ins.text + out.slice(at);
      }

      return { code: out, map: null };
    },
  };
}
