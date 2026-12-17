import { baseUrl } from '@/api/axios';
import { useTheme } from '@/store/data/theme';

const deep_green = import.meta.glob('/src/static/deep_green/**/*', { eager: true });
const game = import.meta.glob('/src/static/game/**/*', { eager: true });
const home = import.meta.glob('/src/static/home/**/*', { eager: true });
const chat = import.meta.glob('/src/static/chat/**/*', { eager: true });
const light_green = import.meta.glob('/src/static/light_green/**/*', { eager: true });
const lottery = import.meta.glob('/src/static/lottery/**/*', { eager: true });
const venture = import.meta.glob('/src/static/venture/**/*', { eager: true });
const notice = import.meta.glob('/src/static/notice/**/*', { eager: true });
const ranking = import.meta.glob('/src/static/ranking/**/*', { eager: true });
const img = import.meta.glob('/src/static/img/**/*', { eager: true });
const electric_purple = import.meta.glob('/src/static/electric_purple/**/*', { eager: true });
const orange = import.meta.glob('/src/static/orange/**/*', { eager: true });

const images = {
  ...deep_green,
  ...game,
  ...chat,
  ...home,
  ...light_green,
  ...lottery,
  ...electric_purple,
  ...orange,
  ...venture,
  ...notice,
  ...ranking,
  ...img
};
function normalizePath(path: string): string {
  return path
    .replace(/\\/g, '/') // Windows 下的反斜杠替换
    .replace(/^@/, '/src')
    .replace(/^\/?static/, '/src/static')
    .replace(/^\/?src/, '/src'); // 处理 src 前没有斜杠的情况
}

// 换肤主题（如 orange）与旧代码里大量硬编码的 electric_purple 图片路径共用同一套布局，
// 未提供对应换色切图前，自动回退到 electric_purple 原图，避免直接显示破图
const VENTURE_THEME_NAMES = ['light_green', 'deep_green', 'electric_purple', 'orange'];

// 部分主题切图后缀与原图不一致（如原图是 .jpeg，橙色版切图给的是 .png），
// 精确路径匹配不上时，尝试用常见图片后缀逐一换名再查找一次
const IMAGE_EXT_FALLBACKS = ['.png', '.jpg', '.jpeg', '.webp'];
function resolveWithExtFallback(path: string): string | null {
  if (images[path]) return path;
  const extMatch = path.match(/\.[^./]+$/);
  if (!extMatch) return null;
  const base = path.slice(0, -extMatch[0].length);
  for (const ext of IMAGE_EXT_FALLBACKS) {
    const candidate = base + ext;
    if (images[candidate]) return candidate;
  }
  return null;
}

function resolveThemedPath(normalized: string): string {
  if (normalized.includes('/electric_purple/')) {
    try {
      const theme = useTheme().getTheme;
      if (theme && theme !== 'electric_purple') {
        const themed = normalized.replace('/electric_purple/', `/${theme}/`);
        const resolved = resolveWithExtFallback(themed);
        if (resolved) return resolved;
      }
    } catch (error) {
      // pinia 未初始化时（如单测）忽略，直接使用原路径
    }
    return normalized;
  }
  // venture 模块素材不区分主题目录，统一用嵌套的 /static/venture/{theme}/ 子目录做主题换色覆盖，
  // 未提供对应换色切图前自动回退到原图，避免直接显示破图
  const ventureMatch = normalized.match(/^(.*\/static\/venture\/)(.*)$/);
  if (ventureMatch) {
    const [, prefix, rest] = ventureMatch;
    const alreadyThemed = VENTURE_THEME_NAMES.some(name => rest.startsWith(`${name}/`));
    if (!alreadyThemed) {
      try {
        const theme = useTheme().getTheme;
        if (theme && theme !== 'electric_purple') {
          const themed = `${prefix}${theme}/${rest}`;
          if (images[themed]) return themed;
        }
      } catch (error) {
        // pinia 未初始化时（如单测）忽略，直接使用原路径
      }
    }
  }
  // notice 模块素材同理，不区分主题目录，统一用嵌套的 /static/notice/{theme}/ 子目录做主题换色覆盖，
  // 未提供对应换色切图前自动回退到原图，避免直接显示破图
  const noticeMatch = normalized.match(/^(.*\/static\/notice\/)(.*)$/);
  if (noticeMatch) {
    const [, prefix, rest] = noticeMatch;
    const alreadyThemed = VENTURE_THEME_NAMES.some(name => rest.startsWith(`${name}/`));
    if (!alreadyThemed) {
      try {
        const theme = useTheme().getTheme;
        if (theme && theme !== 'electric_purple') {
          const themed = `${prefix}${theme}/${rest}`;
          if (images[themed]) return themed;
        }
      } catch (error) {
        // pinia 未初始化时（如单测）忽略，直接使用原路径
      }
    }
  }
  // ranking 模块素材同理，不区分主题目录，统一用嵌套的 /static/ranking/{theme}/ 子目录做主题换色覆盖，
  // 未提供对应换色切图前自动回退到原图，避免直接显示破图
  const rankingMatch = normalized.match(/^(.*\/static\/ranking\/)(.*)$/);
  if (rankingMatch) {
    const [, prefix, rest] = rankingMatch;
    const alreadyThemed = VENTURE_THEME_NAMES.some(name => rest.startsWith(`${name}/`));
    if (!alreadyThemed) {
      try {
        const theme = useTheme().getTheme;
        if (theme && theme !== 'electric_purple') {
          const themed = `${prefix}${theme}/${rest}`;
          if (images[themed]) return themed;
        }
      } catch (error) {
        // pinia 未初始化时（如单测）忽略，直接使用原路径
      }
    }
  }
  // home 模块素材同理，不区分主题目录，统一用嵌套的 /static/home/{theme}/ 子目录做主题换色覆盖，
  // 未提供对应换色切图前自动回退到原图，避免直接显示破图
  const homeMatch = normalized.match(/^(.*\/static\/home\/)(.*)$/);
  if (homeMatch) {
    const [, prefix, rest] = homeMatch;
    const alreadyThemed = VENTURE_THEME_NAMES.some(name => rest.startsWith(`${name}/`));
    if (!alreadyThemed) {
      try {
        const theme = useTheme().getTheme;
        if (theme && theme !== 'electric_purple') {
          const themed = `${prefix}${theme}/${rest}`;
          if (images[themed]) return themed;
        }
      } catch (error) {
        // pinia 未初始化时（如单测）忽略，直接使用原路径
      }
    }
  }
  // lottery 模块素材同理，不区分主题目录，统一用嵌套的 /static/lottery/{theme}/ 子目录做主题换色覆盖，
  // 未提供对应换色切图前自动回退到原图，避免直接显示破图
  const lotteryMatch = normalized.match(/^(.*\/static\/lottery\/)(.*)$/);
  if (lotteryMatch) {
    const [, prefix, rest] = lotteryMatch;
    const alreadyThemed = VENTURE_THEME_NAMES.some(name => rest.startsWith(`${name}/`));
    if (!alreadyThemed) {
      try {
        const theme = useTheme().getTheme;
        if (theme && theme !== 'electric_purple') {
          const themed = `${prefix}${theme}/${rest}`;
          if (images[themed]) return themed;
        }
      } catch (error) {
        // pinia 未初始化时（如单测）忽略，直接使用原路径
      }
    }
  }
  // img 模块素材同理，不区分主题目录，统一用嵌套的 /static/img/{theme}/ 子目录做主题换色覆盖，
  // 未提供对应换色切图前自动回退到原图，避免直接显示破图
  const imgMatch = normalized.match(/^(.*\/static\/img\/)(.*)$/);
  if (imgMatch) {
    const [, prefix, rest] = imgMatch;
    const alreadyThemed = VENTURE_THEME_NAMES.some(name => rest.startsWith(`${name}/`));
    if (!alreadyThemed) {
      try {
        const theme = useTheme().getTheme;
        if (theme && theme !== 'electric_purple') {
          const themed = `${prefix}${theme}/${rest}`;
          if (images[themed]) return themed;
        }
      } catch (error) {
        // pinia 未初始化时（如单测）忽略，直接使用原路径
      }
    }
  }
  return normalized;
}

/**
 *
 * @param src `${'@' | '/src' | 'static'}/${string}`
 * @returns
 */
export function getImgUrl(src: string, defaultImage?: string) {
    const resolve = (path?: string) => {
        if (!path) return '';
        if (path.includes('http')) return path;
        const normalized = resolveThemedPath(normalizePath(path));
        try {
            const mod = images[normalized];
            if (!mod) return '';
            let url = (mod as any).default;

            // #ifdef APP-PLUS
            try {
                url = plus.io.convertLocalFileSystemURL('_www' + url);
                // plus.io.convertLocalFileSystemURL 在部分安卓机型上返回的是不带 scheme 的
                // 绝对本机路径（如 /storage/emulated/0/...）。uni-app 内置的 <image> 组件/
                // 部分内置组件的 style 处理会对这类"单斜杠开头"的路径调用框架自身的 getRealPath()，
                // 误当成 uni-app 的根路径引用，剥掉开头斜杠后拼接上框架自己的 router base，
                // 导致路径被改写成错误地址而无法加载。补上 file:// scheme 前缀后，框架会识别出
                // 已经是完整 URL 直接放行，不再做这层错误改写；对原生 <img>/普通 CSS 场景无影响
                // （浏览器对 /xxx 和 file:///xxx 的解析结果等价）。
                if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url)) {
                    url = 'file://' + url;
                }
            } catch (error) {
                url = '';
            }
            // #endif

            return url || '';
        } catch (error) {
            return '';
        }
    };

    let url = resolve(src);
    if (!url && defaultImage) {
        url = resolve(defaultImage);
    }

    return url || '';
}


export function getImgUrlH5(src: `${'/'}${string}`, defaultImage?: string) {
  if (src.includes('http')) {
    return src;
  }
  const normalized = resolveThemedPath(normalizePath(src));
  const mod = images[normalized];
  if (!mod) {
    return defaultImage;
  }
  let url = (mod as any).default;
  // #ifdef APP-PLUS
  try {
    url = baseUrl + url;
    // url = plus.io.convertLocalFileSystemURL('_www' + url);
  } catch (error) {
    url = defaultImage;
  }
  // #endif
  return url;
}
