import { ref } from 'vue';
import { resolveSplashPlan } from './splashConfig';

// 设计稿尺寸（bg.png），GIF 的 logo 与设计稿中 logo 重合时的相对位置
const DESIGN_W = 750;
const DESIGN_H = 1630;
const GIF = { w: 785, h: 158, left: -17.5, top: 594 };
// 默认 logo 动图中心在设计稿中的纵坐标
const LOGO_CENTER_Y = GIF.top + GIF.h / 2;

export const SPLASH_MAX_MS = 8000;
export const SPLASH_FADE_MS = 300;
// 原生启动页淡出期间不开始播放；首页挂载后留出渲染时间再淡出
export const SPLASH_PLAY_DELAY_MS = 300;
// 动画结束前这么久放行首页挂载（挂载会占满视图层，太早会导致动画卡在首帧）
export const SPLASH_MOUNT_BEFORE_END_MS = 700;
// 首页渲染确认迟迟不来时的兑底等待
export const SPLASH_SETTLE_MS = 1200;

// APP：由打包开关和本地缓存的后台配置决定；H5 的开屏在 index.html 内处理
export const splashPlan = resolveSplashPlan();

let initialActive = false;
// #ifdef APP
initialActive = splashPlan.enabled;
// #endif
// #ifdef H5
// index.html 内联脚本仅在首页冷启动时才会定义 __splash
initialActive = !!(window as any).__splash?.active;
// #endif

export const splashActive = ref(initialActive);
export const splashHomeReady = ref(false);
// APP 首页内容等它为 true 再挂载
export const splashMountHome = ref(false);

const endCbs: Array<() => void> = [];

export function isSplashActive() {
  return splashActive.value;
}

export function onSplashEnd(cb: () => void) {
  if (!splashActive.value) {
    cb();
    return;
  }
  endCbs.push(cb);
}

export function finishSplash() {
  if (!splashActive.value) return;
  splashActive.value = false;
  endCbs.splice(0).forEach((cb) => cb());
}

export function markHomeReady() {
  splashHomeReady.value = true;
  // #ifdef H5
  (window as any).__splash?.homeReady?.();
  // #endif
}

// 按 cover 铺满容器并居中，返回舞台与 GIF 的像素位置
export function calcSplashLayout(cw: number, ch: number) {
  const s = Math.max(cw / DESIGN_W, ch / DESIGN_H);
  const w = DESIGN_W * s;
  const h = DESIGN_H * s;
  const left = (cw - w) / 2;
  const top = (ch - h) / 2;
  return {
    stage: { left, top, width: w, height: h },
    gif: { left: GIF.left * s, top: GIF.top * s, width: GIF.w * s, height: GIF.h * s }
  };
}

// 后台动图按 750 宽设计稿尺寸制作：高宽比大于 1.2 视为全屏图，否则按 logo 条图在舞台坐标系中居中定位
// 坐标系与 H5 index.html 里的 placeCustomGif 保持一致
export function calcCustomGifLayout(cw: number, ch: number, nw: number, nh: number) {
  if (!nw || !nh || nh / nw > 1.2) return { full: true, left: 0, top: 0, width: 0, height: 0 };
  const s = Math.max(cw / DESIGN_W, ch / DESIGN_H);
  const w = nw * s;
  const h = nh * s;
  return { full: false, left: (DESIGN_W * s - w) / 2, top: LOGO_CENTER_Y * s - h / 2, width: w, height: h };
}

// #ifdef H5
if (initialActive) {
  (window as any).__splash.onEnd = finishSplash;
}
// #endif

// 兜底：开屏组件始终未挂载（如冷启动直达非首页）时不能一直拦着公告
if (initialActive) {
  setTimeout(finishSplash, 15000);
}
