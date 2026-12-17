<template>
  <img
    v-show="show"
    :src="getImgUrl(src, defaultImg)"
    loading="lazy"
    :style="mode"
    :data-url="src"
    @error="handleError"
    v-if="!isNetwork"
    :class="class"
  />
  <image
    v-else
    v-show="show"
    :src="displaySrc"
    :lazy-load="lazyLoad"
    :mode="isNetwork ? imageMode : undefined"
    :style="[manualStyle, placeholderStyle]"
    :class="probeClass"
    @error="handleError"
    @load="handleLoad"
  />
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick, onBeforeUnmount, getCurrentInstance } from 'vue';
import { getImgUrl } from '@/utils/staticimg';
import { getCachedWebp, hasPersistedWebp, loadPersistedWebp, toWebp } from '@/utils/webpCache';
import { getCachedImagePath, cacheImageFile, removeCachedImage } from '@/utils/imageCache';

const props = defineProps({
  src: {
    type: String,
    default: ''
  },
  defaultImg: {
    type: String
  },
  mode: {
    type: String,
    default: ''
  },
  class: { type: [String, Array, Object], default: '' }, // 支持 string/array/object
  // 默认 false，保持全库既有行为不变；对"一屏几十张封面"这类列表由调用方显式开启。
  // 开启后除透传 uni 的 lazy-load 外，还额外用 IntersectionObserver 兜底（H5 上 uni 的
  // lazy-load 不一定真正生效），确保离屏图片不会在首屏就发起请求。
  lazyLoad: { type: Boolean, default: false },
  // 加载完成前是否铺一层占位底色。同样默认关闭：这层底色会盖在透明 PNG / 圆角图标下面，
  // 只应在"大块封面"这种明确想要占位的场景显式开启，不能全局生效。
  placeholder: { type: Boolean, default: false },
  // 是否在本地文件缓存里登记这张图。
  // 默认 true；首页在"接口数据还没回来、渲染的是本地兜底数据"时会传 false，
  // 避免把兜底/默认图当成接口图存进缓存（等接口数据到了再存）。
  cache: { type: Boolean, default: true },
  // 是否在进入视口后按实际渲染尺寸把图片压成 WebP 并缓存。默认关闭。
  // 注意：转换需要先下载并解码原图，不减少首屏下载量，只省内存与后续解码开销。
  webp: { type: Boolean, default: false }
});
const emits = defineEmits<{
  (e: 'error'): void;
}>();
const instance = getCurrentInstance();
// WebP 转换依赖 canvas + createObjectURL，且产出的 blob: 地址在 APP 端的 <image> 里不一定能渲染，
// 因此只在 H5 启用；其它端即使调用方传了 webp 也直接跳过，行为与改造前一致。
const canUseWebpCache = (() => {
  // #ifdef H5
  return true;
  // #endif
  // #ifndef H5
  return false;
  // #endif
})();
// 懒加载引擎：
//   H5  -> 浏览器原生 IntersectionObserver
//   APP -> uni.createIntersectionObserver（原生实现，能正确响应 <scroll-view> 滚动）
// 注意：app-plus 里 window.IntersectionObserver 是 polyfill，观察不到 scroll-view 滚动，
// 用它会导致图片永远停在空 src（之前那次"游戏图片全部不显示"就是这个原因）。
const lazyGateEnabled = (() => {
  // #ifdef H5
  return true;
  // #endif
  // #ifndef H5
  return false;
  // #endif
})();
// 给 <image> 打的标记，供 uni 的观察器 / 选择器查询定位。
// 注意：`class` 是 JS 保留字，不能在模板表达式里当变量用（`[PROBE_CLASS, class]` 会解析失败），
// 所以这里在 script 里合成。
const PROBE_CLASS = 'umy-img-probe';
const probeClass = computed(() => [PROBE_CLASS, props.class]);
const show = ref(true);
const loaded = ref(false); // 是否已加载完成，用于撤掉占位底色
// 是否允许把地址交给 <image>。
// 关键：开了懒加载时必须"一开始就是 false"。否则 <image> 首次渲染就带着真实 src，
// 浏览器立刻就发起请求，等到后面再置空已经来不及（那正是"所有图一起加载"的原因）。
// 未开懒加载时恒为 true，与改造前完全一致。
const canLoad = ref(!props.lazyLoad);

function handleError() {
  // 懒加载尚未放行时 <image> 的 src 是空的，此时的 error 是占位状态造成的，
  // 不能当成真实加载失败（否则会刷屏日志、甚至把图片隐藏掉）
  if (!canLoad.value) return;
  // 当前用的是转换/缓存后的地址却加载失败（blob 被拦、或本地文件不可读）：
  // 退回原图，并把这条坏缓存删掉，避免每次启动都拿它重试。
  if (convertedSrc.value) {
    webpFailed.value = true;
    convertedSrc.value = '';
    if (realSrc.value) removeCachedImage(realSrc.value);
    return;
  }
  console.log('子组件捕获 img 错误', props.src);
  emits('error'); // 不管有没有 defaultImg 都发事件
  if (props.defaultImg == undefined) {
    show.value = false;
  }
}

const realSrc = ref('');
// 转换后的 WebP ObjectURL（为空表示仍使用原图）
const convertedSrc = ref('');
// WebP 渲染失败过一次后就不再尝试，避免"转换→失败→退回原图→再转换"的循环
const webpFailed = ref(false);
const manualStyle = ref({}); // 用来动态设置宽高

// 懒加载未放行时保持空串（与改造前 realSrc 初始为空的状态一致），放行后优先用 WebP 结果
const displaySrc = computed(() => (canLoad.value ? convertedSrc.value || realSrc.value : ''));

// 加载完成前铺一层主题色的占位底，避免"白洞 → 图片"的跳变。
// 只有调用方显式传 placeholder 才生效：这层底色会显示在透明 PNG / 圆角图标下面，
// 全局生效会把侧边栏、悬浮球这类图标盖成灰块。
const placeholderStyle = computed(() => (props.placeholder && !loaded.value ? { backgroundColor: 'var(--umy-img-ph, #eef1f6)' } : null));

// 判断是不是网络图片
const isNetwork = computed(() => {
  return /^https?:\/\//.test(realSrc.value);
});

// 异步解析图片地址
async function updateSrc() {
  const res = getImgUrl(props.src, props.defaultImg);
  realSrc.value = res && typeof (res as any).then === 'function' ? await (res as any) : res;
}
watch(() => props.src, updateSrc, { immediate: true });

function handleLoad(e: any) {
  loaded.value = true;
  show.value = true;
  const hasWidth = classHasWidth(props.class);
  const hasHeight = classHasHeight(props.class);
  if (!hasHeight && !hasWidth) {
    manualStyle.value = {
      width: e.detail?.width + 'px' || 'auto',
      height: 'auto'
    };
  }
  // 原图已经加载完、布局尺寸也是最终值了，此时才能按 2 倍渲染尺寸做 WebP 转换。
  // 转换是后台排队进行的，不阻塞这次渲染；换成 WebP 后会再触发一次 load，届时会被提前 return。
  if (props.webp) void maybeConvertToWebp(rootElement());
}

// ---------------------- 懒加载（仅 lazyLoad=true 时启用） ----------------------
let io: IntersectionObserver | null = null;
let lazyTimer: ReturnType<typeof setTimeout> | null = null;
// APP / 小程序用的 uni 原生观察器
let nativeObserver: any = null;

function stopLazy() {
  if (io) {
    io.disconnect();
    io = null;
  }
  if (nativeObserver) {
    try {
      nativeObserver.disconnect();
    } catch (e) {
      /* noop */
    }
    nativeObserver = null;
  }
  if (lazyTimer) {
    clearTimeout(lazyTimer);
    lazyTimer = null;
  }
}

// 取元素可见矩形。uni 的 <image> 在图片加载完成前可能既没宽度也没高度（0×0），
// 这种矩形在 IntersectionObserver 眼里会"总是相交"，懒加载就形同虚设，
// 所以 0×0 时向上找一个有尺寸的祖先来定位。
function visibleRect(el: Element): DOMRect | null {
  try {
    let node: Element = el;
    let rect = node.getBoundingClientRect();
    let depth = 0;
    while (rect.width === 0 && rect.height === 0 && node.parentElement && depth < 4) {
      node = node.parentElement;
      rect = node.getBoundingClientRect();
      depth++;
    }
    return rect;
  } catch (e) {
    return null;
  }
}

// 观察/判定用的节点：优先用自身，自身 0×0 时用最近的有尺寸的祖先
function observeTarget(el: Element): Element {
  let node: Element = el;
  let depth = 0;
  while (depth < 4) {
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) return node;
    const parent = node.parentElement;
    if (!parent) return node;
    node = parent;
    depth++;
  }
  return node;
}

// 粗略判断是否已经在视口附近（预留约一屏余量）。判断失败一律当作"已可见"，宁可不懒加载也不要留白。
// 首页卡片是单列纵向布局，只按纵向判断即可，横向不参与（避免 0 宽元素被判成不可见）。
function nearViewport(el: Element): boolean {
  const r = visibleRect(el);
  if (!r) return true;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  return r.bottom > -vh && r.top < vh * 1.2;
}

function rootElement(): Element | null {
  const el = (instance?.proxy as any)?.$el;
  return el instanceof Element ? el : null;
}

// 图片被放行后统一走这里：决定"用本地压缩版"还是"请求原图"。
// 关键点：本地已有压缩版时**不设置真实 src**，让那次原图请求根本不发生；
// 等 IndexedDB 读出 blob（通常几十 ms、几十 KB 本地读）再显示。
function onImageAllowed() {
  const url = realSrc.value;

  // ① APP 端本地文件缓存：命中就直接用本地路径（关掉 App 再打开不再重新下载）。
  //    没命中时先照常显示网络图，同时在后台存一份给下次用；任何失败都不影响本次显示。
  //    H5 上这两个函数是空实现，不会影响下面的 WebP 逻辑。
  if (url && isNetwork.value && !webpFailed.value) {
    const localPath = getCachedImagePath(url);
    if (localPath) {
      convertedSrc.value = localPath;
      canLoad.value = true;
      return;
    }
    // 只有允许缓存的图才写缓存：首页兜底数据阶段传 cache=false，等接口数据到了再存
    if (props.cache) cacheImageFile(url);
  }

  const webpEnabled = canUseWebpCache && props.webp && isNetwork.value && !!url && !webpFailed.value;

  if (!webpEnabled) {
    canLoad.value = true;
    return;
  }

  // 内存里已有压缩版
  const mem = getCachedWebp(url);
  if (mem) {
    convertedSrc.value = mem;
    canLoad.value = true;
    return;
  }

  // 之前持久化过：跳过原图，直接读本地
  if (hasPersistedWebp(url)) {
    canLoad.value = false;
    void loadPersistedWebp(url).then((objectUrl) => {
      if (realSrc.value !== url) return;
      if (objectUrl) convertedSrc.value = objectUrl;
      // 读到就显示本地压缩版；读不到（记录失效）就回退请求原图
      canLoad.value = true;
    });
    return;
  }

  // 本地没有：先显示原图，load 完成后再转 WebP 并持久化（见 handleLoad）
  canLoad.value = true;
}

// 按需把这张图压成 WebP 并写进内存缓存。
// 注意：这里是"先出原图、后台再换 WebP"，转换永远不会拖慢首帧；任何失败都保持原图。
async function maybeConvertToWebp(el: Element | null) {
  if (!canUseWebpCache || !props.webp || webpFailed.value || !isNetwork.value || !realSrc.value) return;
  if (convertedSrc.value) return;
  const cached = getCachedWebp(realSrc.value);
  if (cached) {
    convertedSrc.value = cached;
    return;
  }
  // 用实际渲染尺寸的 2 倍作为目标尺寸；拿不到尺寸就传 0，工具内部会退化为按原图尺寸判断（不会放大）
  let boxW = 0;
  let boxH = 0;
  const node = el || rootElement();
  if (node) {
    try {
      const r = node.getBoundingClientRect();
      boxW = Math.round(r.width);
      boxH = Math.round(r.height);
    } catch (e) {
      /* noop */
    }
  }
  const source = realSrc.value;
  const objectUrl = await toWebp(source, boxW, boxH, 0.75);
  // 转换期间组件可能已卸载、或 src 已经换掉，这里要再确认一次
  if (objectUrl && !convertedSrc.value && realSrc.value === source) {
    convertedSrc.value = objectUrl;
  }
}

// APP / 小程序：用 uni 自带的 createIntersectionObserver。
// 它是原生实现，能正确响应 <scroll-view> 滚动；而 app-plus 里的 window.IntersectionObserver
// 是 polyfill，观察不到 scroll-view，会把图片永远卡在空 src。
function setupNativeLazy() {
  const proxy: any = (instance && instance.proxy) || null;
  const release = () => {
    stopLazy();
    onImageAllowed();
  };

  const createObserver = (uni as any).createIntersectionObserver;
  if (!proxy || typeof createObserver !== 'function') {
    release();
    return;
  }

  try {
    nativeObserver = createObserver.call(uni, proxy, { thresholds: [0] });
    nativeObserver.relativeToViewport({ top: 300, bottom: 300 });
    nativeObserver.observe('.' + PROBE_CLASS, (res: any) => {
      if (res && Number(res.intersectionRatio) > 0) release();
    });
  } catch (e) {
    release();
    return;
  }

  // 兜底：观察器没回调时，用选择器定期量一次位置。只有确实靠近视口才放行，
  // 避免又退化成"所有图一起加载"；最多查 4 次（约 8s），仍量不到就放弃门控直接加载，
  // 宁可多加载也不能让图片永远空着。
  let checks = 0;
  const checkByRect = () => {
    checks++;
    try {
      uni
        .createSelectorQuery()
        .in(proxy)
        .select('.' + PROBE_CLASS)
        .boundingClientRect((rect: any) => {
          if (!rect) {
            release();
            return;
          }
          let vh = 800;
          try {
            vh = Number(uni.getSystemInfoSync().windowHeight) || vh;
          } catch (e) {
            /* noop */
          }
          const near = Number(rect.top) < vh * 1.2 && Number(rect.bottom) > -vh;
          if (near || checks >= 4) {
            release();
            return;
          }
          lazyTimer = setTimeout(checkByRect, 2000);
        })
        .exec();
    } catch (e) {
      release();
    }
  };
  lazyTimer = setTimeout(checkByRect, 2000);
}

function setupLazyLoad() {
  // 两个开关都没开：保持改造前的行为，什么都不做
  if (!props.lazyLoad && !props.webp) return;
  // 非 H5（APP / 小程序）：改用 uni 原生观察器
  if (!lazyGateEnabled) {
    setupNativeLazy();
    return;
  }
  const el = rootElement();

  // 未开懒加载：不拦请求（转换由 handleLoad 触发）
  if (!props.lazyLoad) {
    onImageAllowed();
    return;
  }
  if (typeof IntersectionObserver === 'undefined' || typeof window === 'undefined' || !el) {
    onImageAllowed();
    return;
  }
  if (nearViewport(el)) {
    onImageAllowed(); // 已在视口附近：直接加载，不产生任何额外延迟
    return;
  }
  canLoad.value = false;
  try {
    io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          stopLazy();
          onImageAllowed();
        }
      },
      { rootMargin: '300px 0px' }
    );
    // 观察真正有尺寸的节点：图片未加载时自身可能是 0×0，观察它会立刻判定为相交
    io.observe(observeTarget(el));
    // 兜底：观察器若因节点被替换等原因没触发，这里再人工判断一次位置——只有确实靠近视口才放行。
    // 不能到点无条件放行，否则长列表滚到一半时所有离屏图片会被这个定时器一次性全部加载。
    lazyTimer = setTimeout(() => {
      const node = rootElement();
      if (!node || nearViewport(node)) onImageAllowed();
    }, 5000);
  } catch (e) {
    onImageAllowed();
  }
}

// src 是异步解析的，<img>/<image> 会在 realSrc 就绪后切换根节点，
// 所以必须等这一跳渲染完再取根节点观察，否则观察到的是即将被移除的 <img>。
watch(
  isNetwork,
  async (net) => {
    if (!net) return;
    await nextTick();
    setupLazyLoad();
  },
  { immediate: true }
);

// 兜底数据 → 接口数据切换时，cache 会从 false 变 true。
// 如果这张图的地址没变（isNetwork 不变，上面的 watch 不会触发），这里补一次缓存动作，
// 否则它永远不会被存下来。
watch(
  () => props.cache,
  (enabled) => {
    if (enabled && canLoad.value && realSrc.value && isNetwork.value) {
      cacheImageFile(realSrc.value);
    }
  }
);

onBeforeUnmount(stopLazy);

// ---------------------- 核心逻辑 ----------------------
function classHasWidth(cls: any): boolean {
  if (!cls) return false;
  if (typeof cls === 'string') return cls.split(' ').some((c) => c.startsWith('w-'));
  if (Array.isArray(cls)) return cls.some((c) => classHasWidth(c));
  if (typeof cls === 'object') return Object.keys(cls).some((c) => c.startsWith('w-') && cls[c]);
  return false;
}

function classHasHeight(cls: any): boolean {
  if (!cls) return false;
  if (typeof cls === 'string') return cls.split(' ').some((c) => c.startsWith('h-'));
  if (Array.isArray(cls)) return cls.some((c) => classHasHeight(c));
  if (typeof cls === 'object') return Object.keys(cls).some((c) => c.startsWith('h-') && cls[c]);
  return false;
}

const imageMode = computed(() => {
  const hasWidth = classHasWidth(props.class);
  const hasHeight = classHasHeight(props.class);
  if (hasWidth && hasHeight) return 'aspectFill';
  if (hasWidth && !hasHeight) return 'widthFix';
  if (!hasWidth && hasHeight) return 'heightFix';
  return 'widthFix';
});
</script>
