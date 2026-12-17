import { baseUrl, imgSrc } from '@/api/axios';
import { Parser } from 'htmlparser2';
import xss from 'xss';
import type { IFilterXSSOptions } from 'xss';
// const whiteList = {
//   a: ['title', 'target', 'rel'],
//   b: [],
//   i: [],
//   u: [],
//   strong: [],
//   em: [],
//   p: [],
//   br: [],
//   ul: [],
//   ol: [],
//   li: [],
//   code: [],
//   pre: [],
//   span: [],
//   div: [],
//   img: ['src']
// };
const options: IFilterXSSOptions = {
  // 拦截非法标签，比如 iframe
  onIgnoreTag: (tag: string, html: string) => {
    const forbiddenTags = ['script', 'iframe', 'object', 'embed', 'applet', 'form', 'audio', 'video'];
    // if (tag === 'a') {
    //   // 用 span 包裹原内容
    //   return '<span>' + html.replace(/<[^>]+>/g, '') + '</span>';
    // }
    if (forbiddenTags.includes(tag)) {
      return `<span style='color:#f00'>⚠️${tag}<span>`;
    }
    return html; // 移除其他非白名单标签
  },
  onTagAttr: (tag: string, name: string, value: string) => {
    // 移除事件属性
    if (/^on/i.test(name)) return '';
    if ('href' === name) {
      return '';
    }
    if (/^(src)$/i.test(name)) {
      if (/^(javascript|data|vbscript):/i.test(value)) return '#';
      // img 允许 data:image
      if (/^data:image\//.test(value)) return `${name}=${value}`;
    }
    return `${name}=${value}`;
  }
};

export function parseHtmlInfo(html: string) {
  const nodes: any[] = [];
  const stack: any[] = [nodes];

  const parser = new Parser(
    {
      onopentag(name, attrs) {
        const el = {
          name: name.toLowerCase(),
          attrs: attrs || {},
          children: []
        };
        stack[stack.length - 1].push(el);
        stack.push(el.children);
      },
      ontext(text) {
        if (text.trim()) {
          stack[stack.length - 1].push({
            type: 'text',
            text
          });
        }
      },
      onclosetag() {
        stack.pop();
      }
    },
    { decodeEntities: true }
  );

  parser.write(showHtml(html));
  parser.end();

  return nodes;
}

/**
 *
 * @param src The source string to replace image src paths.
 * @description This function replaces the image source paths in the provided string with a new path.
 * @returns
 */
export function imgSrcReplace(src: string) {
  const back = src.replace(/src=([\'\"])(\/file)*\/v1\/download\//g, (_match: string, quote: string) => `src=${quote}${imgSrc('',true)}v1/download/`);
  return xss(back, options);
}

export function imgSrcReplace1(src: string) {
    const back = src.replace(/src=([\'\"])(\/file)*\/v1\/download\//g, (_match: string, quote: string) => `src=${quote}${imgSrc('',true)}v1/download/`);
    return back;
}

export function showHtml(html: string = '', opt = true) {
  let shtml = (html || '')
    .replace(/src=([\'\"])(\/file)*\/v1\/download\//g, (_match: string, quote: string) => `src=${quote}${imgSrc('',true)}v1/download/`)
    .replace(/text-wrap-mode:/g, '');
  // // 给 table 添加边框样式
  // shtml = shtml.replace(/<table/gi, '<table style="border-collapse: collapse; width: 100%; text-align: center;"');
  //
  // // 给 th 添加边框和背景
  // shtml = shtml.replace(/<th/gi, '<th style="border: 1px solid #ccc; padding: 6px 10px; background-color: #f5f7fa; font-weight: 600;"');
  //
  // // 给 td 添加边框和内边距
  // shtml = shtml.replace(/<td/gi, '<td style="border: 1px solid #ccc; padding: 6px 10px;"');

  return xss(shtml, opt ? options : {});
}

export function showTableHtml(html: string = '') {
  let shtml = (html || '')
      .replace(/src=([\'\"])(\/file)*\/v1\/download\//g, (_match: string, quote: string) => `src=${quote}${imgSrc('',true)}v1/download/`)
      .replace(/text-wrap-mode:/g, '');
  // 给 table 添加边框样式
  shtml = shtml.replace(/<table/gi, '<table style="border-collapse: collapse; width: 100%; text-align: center;"');

  // 给 th 添加边框和背景
  shtml = shtml.replace(/<th/gi, '<th style="border: 1px solid #ccc; padding: 6px 10px; background-color: #f5f7fa; font-weight: 600;"');

  // 给 td 添加边框和内边距
  shtml = shtml.replace(/<td/gi, '<td style="border: 1px solid #ccc; padding: 6px 10px;"');
  return shtml
}

export function stripHtml(html) {
    return html
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/gi, '')
        .trim()
}
