import { SPLASH_DEFAULT_ENABLED } from '@/api/axios/baseUrlState';

// 本文件不引用 store / axios，避免与 splash.ts 所在的依赖链形成循环

export const DEFAULT_ANIM_MS = 2200;
const UNKNOWN_GIF_MS = 3000;
const MIN_GIF_MS = 1500;
const MAX_GIF_MS = 6000;

const APP_KEY = 'splashCfg';
// index.html 在 Vue 加载前读取，必须是原生 localStorage 的纯 JSON
const H5_KEY = '__splash_cfg__';

export interface SplashPlan {
  enabled: boolean;
  // 空串表示使用内置默认
  bg: string;
  gif: string;
  animMs: number;
}

const clampMs = (ms: number) => (ms > 0 ? Math.min(MAX_GIF_MS, Math.max(MIN_GIF_MS, ms)) : UNKNOWN_GIF_MS);

// 累加 GIF 各帧延迟，浏览器把 0/1 厘秒按 100ms 播放
export function parseGifMs(buf: ArrayBuffer): number {
  const d = new Uint8Array(buf);
  if (d.length < 14 || d[0] !== 0x47) return 0;
  let i = 13;
  if (d[10] & 0x80) i += 3 * (1 << ((d[10] & 7) + 1));
  let total = 0;
  const skipSub = (j: number) => {
    while (j < d.length && d[j] !== 0) j += d[j] + 1;
    return j + 1;
  };
  while (i < d.length) {
    const b = d[i];
    if (b === 0x3b) break;
    if (b === 0x21) {
      if (d[i + 1] === 0xf9) {
        const cs = d[i + 4] | (d[i + 5] << 8);
        total += cs <= 1 ? 100 : cs * 10;
        i += 8;
        continue;
      }
      i = skipSub(i + 2);
      continue;
    }
    if (b === 0x2c) {
      const f = d[i + 9];
      let j = i + 10;
      if (f & 0x80) j += 3 * (1 << ((f & 7) + 1));
      i = skipSub(j + 1);
      continue;
    }
    break;
  }
  return total;
}

// 冷启动时同步决定是否显示开屏、用哪张图；只读本地缓存，不依赖网络
export function resolveSplashPlan(): SplashPlan {
  let bg = '';
  let gif = '';
  let gifMs = 0;
  // #ifdef APP
  const cfg = uni.getStorageSync(APP_KEY) || {};
  bg = cfg.bgLocal || '';
  gif = cfg.gifLocal || '';
  gifMs = cfg.gifMs || 0;
  // #endif
  return {
    enabled: SPLASH_DEFAULT_ENABLED || !!(bg || gif),
    bg,
    gif,
    animMs: gif ? clampMs(gifMs) : DEFAULT_ANIM_MS
  };
}

// #ifdef APP
const download = (url: string) =>
  new Promise<string>((resolve, reject) => {
    uni.downloadFile({
      url,
      success: (r) => {
        if (r.statusCode !== 200) return reject(new Error('status ' + r.statusCode));
        uni.saveFile({
          tempFilePath: r.tempFilePath,
          success: (s: any) => resolve(s.savedFilePath),
          fail: reject
        });
      },
      fail: reject
    });
  });

const readGifMs = (path: string) =>
  new Promise<number>((resolve) => {
    try {
      plus.io.resolveLocalFileSystemURL(
        path,
        (entry: any) => {
          entry.file(
            (file: any) => {
              const reader = new plus.io.FileReader();
              reader.onloadend = (e: any) => {
                try {
                  const b64 = String(e.target.result).split(',')[1];
                  resolve(parseGifMs(uni.base64ToArrayBuffer(b64)));
                } catch (err) {
                  resolve(0);
                }
              };
              reader.onerror = () => resolve(0);
              reader.readAsDataURL(file);
            },
            () => resolve(0)
          );
        },
        () => resolve(0)
      );
    } catch (err) {
      resolve(0);
    }
  });

const removeLocal = (filePath?: string) => {
  if (filePath) uni.removeSavedFile({ filePath });
};

// 地址未变且本地文件在则复用；地址变了或被清空则替换/清理旧文件
async function syncOne(url: string, oldUrl: string, oldLocal: string): Promise<string> {
  if (!url) {
    removeLocal(oldLocal);
    return '';
  }
  if (url === oldUrl && oldLocal) return oldLocal;
  try {
    const local = await download(url);
    removeLocal(oldLocal);
    return local;
  } catch (err) {
    return '';
  }
}

let syncing = false;
// #endif

// 后台配置返回后调用：下载新资源并更新缓存，下次冷启动生效。参数为完整地址，空串表示后台未配置
export async function syncSplashCfg(bgUrl: string, gifUrl: string): Promise<void> {
  // #ifdef APP
  if (syncing) return;
  syncing = true;
  try {
    const old = uni.getStorageSync(APP_KEY) || {};
    const bgLocal = await syncOne(bgUrl, old.bgUrl || '', old.bgLocal || '');
    const gifLocal = await syncOne(gifUrl, old.gifUrl || '', old.gifLocal || '');
    let gifMs = 0;
    if (gifLocal) {
      gifMs = gifUrl === old.gifUrl && old.gifLocal === gifLocal ? old.gifMs || 0 : await readGifMs(gifLocal);
    }
    uni.setStorageSync(APP_KEY, { bgUrl, gifUrl, bgLocal, gifLocal, gifMs });
  } finally {
    syncing = false;
  }
  // #endif
  // #ifdef H5
  let old: any = {};
  try {
    old = JSON.parse(localStorage.getItem(H5_KEY) || '{}');
  } catch (err) {
    old = {};
  }
  const save = (gifMs: number) => localStorage.setItem(H5_KEY, JSON.stringify({ bgUrl, gifUrl, gifMs }));
  save(gifUrl && gifUrl === old.gifUrl ? old.gifMs || 0 : 0);
  // 预加载，让下次访问命中浏览器缓存
  if (bgUrl) new Image().src = bgUrl;
  if (gifUrl) {
    new Image().src = gifUrl;
    if (gifUrl !== old.gifUrl) {
      fetch(gifUrl)
        .then((r) => r.arrayBuffer())
        .then((b) => save(parseGifMs(b)))
        .catch(() => {});
    }
  }
  // #endif
}
