<script setup lang="ts">
import gitCommit from './version';
import { onShow, onHide, onLaunch } from '@dcloudio/uni-app';
import { useConfig, useUser, useWebview } from '@/store';
// import { provide, ref } from 'vue';
import { onUnmounted, ref, watch } from 'vue';
import { balanceRecycle } from '@/api/third';
import pagesJson from '@/pages.json';
import usePageSwitchListener from '@/utils/usePageSwitchListener';
import { GameQuit, VisitAdd } from '@/api/user';
import { v4 as uuidv4 } from 'uuid';
import { getPageKey } from '@/store/data/page';
// #ifdef APP-PLUS
import { hijackRequest } from '@/components/ylh-appConsole/requestInterceptor.js';
import { Init } from "@/uni_modules/netguard-sdk/";
// #endif


const uuid = ref('');
const mConfig = useConfig();
const mUser = useUser();
import gsap from 'gsap';
import { useDict } from './store';
import { imgSrc } from "@/api/axios";
import { runBootstrap } from "@/api/axios/bootstrap";
import { sliceFileAppAllChunks } from "@/utils/uploadFile";
const dict = useDict();
const mWebview = useWebview();

// #ifdef APP-PLUS
let hasInitializedNetguard = false;

function getNetguardAppId() {
  const platform = String(uni.getSystemInfoSync().platform || '').toLowerCase();

  if (platform === 'android') {
    return mConfig.sysData.ANDROID_SDK || '';
  }

  if (platform === 'ios') {
    return mConfig.sysData.IOS_SDK || '';
  }

  return '';
}

function initNetguardSdk(appId: string) {
  if (hasInitializedNetguard) {
    return;
  }
  if (!appId) {
    return;
  }

  Init(appId);
  hasInitializedNetguard = true;
}

watch(
  () => getNetguardAppId(),
  (appId) => {
    console.log(appId, "123123131231");
    initNetguardSdk(appId);
  },
  { immediate: true }
);
// #endif

// #ifdef APP-PLUS
uni.onKeyboardHeightChange(({ height }) => {
  mConfig.keyboardHeight = height;
});
// #endif

function monitorFPS() {
  let lastTime = Date.now();
  let frame = 0;
  function devFps() {
    frame++;
    const now = Date.now();
    if (now - lastTime >= 1000) {
      lastTime = now;
      uni.$emit('uniapp-fps', { frame, date: now });
      frame = 0;
    }
  }

  function fps() {
    const now = Date.now();
    if (now - lastTime >= 1000) {
      lastTime = now;
      uni.$emit('uniapp-fps', { frame: now - lastTime, date: now });
    }
  }

  //使用gasp心跳引擎（每帧调用）
  gsap.ticker.add(import.meta.env.DEV ? devFps : fps);
}

function Network() {
  uni.getNetworkType({
    success: (res) => {
      console.log('当前网络类型：', res.networkType);
      // 返回值示例：wifi / 2g / 3g / 4g / 5g / none / unknown
    }
  });
  uni.onNetworkStatusChange((res) => {
    console.log('是否有网络：', res.isConnected);
    console.log('网络类型：', res.networkType);
  });
}

function detectProxy(options) {
  uni.setStorageSync('gitCommit', gitCommit);
  // #ifdef APP
  const isSetProxy = plus.networkinfo.isSetProxy();
  if (isSetProxy) {
    // plus.runtime.quit();
  }
  // #endif
  if (mUser.isLogin) {
    const pages = getCurrentPages();
    mConfig.getPushMess([1, 2, 3])
    if (pages.length > 0) {
      const current = pages[pages.length - 1] as any;

      if (current.route !== 'pages/game/index' && current.route !== 'pages/view/gameDetails') {
        // 如果用户已登录，执行余额回收
        balanceRecycle()
          .then(() => {
            // 余额回收成功
          })
          .catch(() => {
            // 余额回收失败
          });
      }
    } else {
      // 如果用户已登录，执行余额回收
      balanceRecycle()
        .then(() => {
          // 余额回收成功
        })
        .catch(() => {
          // 余额回收失败
        });
    }
  }
}

usePageSwitchListener((to, from) => {
  console.log('📦 页面切换:', from, '→', to);
  let type = 'H5';

  if (uni.getStorageSync('from')) {
    type = 'TGM';
  }
  // #ifdef APP
  if (uni.getSystemInfoSync().platform == 'IOS') {
    type = 'IAPP';
  } else {
    type = 'APP';
  }

  // #endif
  VisitAdd({
    TraceId: uuid.value,
    FrontPage: getPageKey(to),
    SrcTyp: type
  }).then(() => { });
  // #ifdef H5
  window.parent.postMessage({}, '*')

  uni.$emit('navTabReshow', {});
  // #endif
});
let lastPage = { time: 0, url: '', nav: '' };
onShow((options) => {
  detectProxy(options);
  // //30秒后页面重置
  // if (lastPage.url && Date.now() - lastPage.time > 30000) {
  //   uni.redirectTo({ url: lastPage.url }).finally(() => {
  //     if (lastPage.nav) {
  //       mConfig.setNavName(lastPage.nav as any);
  //     }
  //   });
  // }
});

onHide(() => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1] as any;
  let url = currentPage.$page.fullPath;
  if (currentPage.$page.fullPath.indexOf('pages/view/index') > -1 && currentPage.$page.fullPath.indexOf('?') == -1) {
    lastPage.nav = mConfig.getView;
  } else {
    lastPage.nav = '';
  }
  lastPage.url = decodeURIComponent(url);
  lastPage.time = Date.now();
  console.log('--------挂起的-----lastPage--------');
  console.log(lastPage);
});

onUnmounted(() => {
  !import.meta.env.DEV && mConfig.setNavName('CUSTOMHOME');
});
// #ifdef H5
function requestFullscreen() {
  const el = document.documentElement as any; // 整个页面
  if (el.requestFullscreen) {
    el.requestFullscreen();
  } else if (el.webkitRequestFullscreen) {
    el.webkitRequestFullscreen();
  } else if (el.mozRequestFullScreen) {
    el.mozRequestFullScreen();
  } else if (el.msRequestFullscreen) {
    el.msRequestFullscreen();
  }
}
// #endif

function wokerWeb() {
  const woker = plus.webview.create('_www/static/woker/index.html', 'wokerAllId', {});
  woker.show();
  woker.addEventListener('titleUpdate', ({ title }) => {
    // console.log({ title });

    if (title.indexOf('内嵌_') > -1) {
      plus.storage.getItemAsync('plus-send-msg', (r) => {
        // console.log({ r });
        try {
          const { typ, uuid, saveId, ...data } = JSON.parse(r.data);
          switch (typ) {
            case 'init':
              console.log('链接成功');
              mWebview.worker = true;
              break;
            case 'axiso_worker':
              // 请求结果
              uni.$emit(uuid, data);
              break;
            case 'fun_worker':
              // console.log('----------saveId---------');
              plus.storage.getItemAsync(
                saveId,
                (data) => {
                  //计算结果
                  // console.log('----------getItemAsync---------');
                  console.log(JSON.parse(data.data));
                  uni.$emit(uuid, JSON.parse(data.data));
                  plus.storage.removeItem(saveId);
                },
                () => {
                  uni.$emit(uuid, '');
                  plus.storage.removeItem(saveId);
                }
              );
              break;
          }
        } catch (error) {
          console.log(error);
        }
      });
    }
  });
}
onLaunch((options) => {
  // #ifdef APP-PLUS
  if (import.meta.env.DEV) hijackRequest();
  uni.removeStorageSync('meState');
  // #endif
  mConfig.initLoading()
  // init() 完成后再触发 baseUrl 引导，确保 uni.showLoading 已被 patch
  runBootstrap();
  // 全局倒计时
  monitorFPS();
  uni.removeStorageSync('pushNotice');
  uni.removeStorageSync('activityState');
  // homeState 是首页列表 + 吸顶测量结果的缓存，不再在启动时清空：
  // 由 electric-index.vue 里的 HOME_STATE_TTL / HOME_STATE_VER 负责失效，
  // 否则每次冷启动都会退回"空白 → 整屏渲染"。
  // 其余键属于会话态（未读、弹窗、当前分类），保持原有的启动即重置行为。
  uni.removeStorageSync('serviceState');

  GameQuit().then(res => {
    if (res?.status?.Code == 'ES_1000') {
      const out = uni.getStorageSync("out")
      // #ifdef APP-PLUS
      if (res.data.IconTyp != 1) {
        if ((out == "" || out == undefined) || out.Icon != res.data.Icon || out.Image == undefined) {
          uni.downloadFile({
            url: imgSrc(res.data.Icon),
            success: dRres => {
              if (dRres.statusCode === 200) {
                const filePath = dRres.tempFilePath
                sliceFileAppAllChunks(filePath).then(base64 => {
                  res.data.Image = base64
                  uni.setStorageSync("out", res.data)
                })
              }
            }
          })
        }
      } else {
        res.data.Image = res.data.Icon
        uni.setStorageSync("out", res.data)
      }
      // #endif
      // #ifndef APP-PLUS
      res.data.Image = res.data.Icon
      uni.setStorageSync("out", res.data)
      // #endif

    }
  })
  detectProxy(options);
  uuid.value = uuidv4();
  uni.setStorageSync('uuid', uuid.value);
  // #ifdef APP
  plus.screen.lockOrientation('portrait-primary');
  restoreStatusBarHeight()
  // 原生启动页由开屏层渲染后关闭，这里兜底避免启动页卡住
  setTimeout(() => plus.navigator.closeSplashscreen(), 8000);
  // wokerWeb();
  // #endif
  uni.removeStorageSync('hideHomeDown');
  !import.meta.env.DEV && mConfig.setNavName('CUSTOMHOME');
  mConfig.init();
  mUser.apiUser();
  const pages = getCurrentPages();
  // 如果有query参数，说明是通过链接打开的
  const query = options?.query;
  dict.apiDict();

  // #ifdef H5
  requestFullscreen();
  window.addEventListener('message', (e) => {
    if (e.data?.type === 'pageSwitch') {
      const { navName } = e.data;
      if (navName && mConfig.isNavName === navName) {
        uni.$emit('navTabReshow', { navName });
      }
    }
  });
  if (query?.from) {
    const tg = query.from;
    if (typeof tg === 'string' && tg) {
      uni.setStorageSync('from', tg);
    }
  } else {
    uni.removeStorageSync('from');
  }
  // uni打包后 navigateBack丢失 ---> 重写uni.navigateBack
  uni.navigateBack = function (options: { delta: number } = { delta: 1 }) {
    const delta = options.delta || 1;
    const historyLength = window.history.length;
    // 浏览器 history 足够，直接回退
    if (historyLength && delta > 0) {
      window.history.go(-delta);
    } else {
      // 否则跳到首页或指定页面
      window.location.href = '/';
    }
  };
  // main.js / 入口最顶部
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent
    if (!ua.toLowerCase().includes('mobile')) {
      try {
        Object.defineProperty(navigator, 'userAgent', {
          get() {
            return ua + ' mobile'
          }
        })
      } catch (e) {
        // 有些浏览器会失败
      }
    }
  }
  // H5 扫码处理
  if (typeof window !== 'undefined') {
    // 解析扫码 URL
    const hash = window.location.hash; // "#/register?code=2514230"
    const [path, queryString] = hash.split('?');
    const params = new URLSearchParams(queryString || '');
    const code = params.get('code');
    const uid = params.get('uid');
    const aUid = params.get('aUid') || params.get('agentUid');
    const short = params.get('short');
    const promoId = params.get('promo_id');
    if (promoId) {
      uni.setStorageSync('registerPromoId', promoId);
    }
    if (!uid) {
      if (aUid) {
        // 保存到本地（可选）
        uni.setStorageSync('registerAgentUid', aUid);
        uni.setStorageSync('showUp', true);
        if (short) {
          uni.setStorageSync('short', true);
        }
        // 重启到首页，并带上 aUid
        uni.reLaunch({ url: `/pages/view/index?aUid=` + aUid });
      } else if (code) {
        // 保存到本地（可选）
        uni.setStorageSync('registerCode', code);
        uni.setStorageSync('showUp', true);
        // 重启到首页，并带上 code
        uni.reLaunch({ url: `/pages/view/index` });
      } else {
        uni.setStorageSync('showUp', false);
      }
    } else {
      // 保存到本地（可选）
      uni.setStorageSync('registerUid', uid);
      uni.setStorageSync('showUp', true);
      if (short) {
        uni.setStorageSync('short', true);
      }
      // 重启到首页，并带上 code
      uni.reLaunch({ url: `/pages/view/index?uid=` + uid });
    }

  }

  // #endif

  if (uni.getStorageSync('showUp')) {
    // 如果有code参数，说明是通过扫码打开的
    mUser.popupSign('up1');
    uni.setStorageSync('showUp', false);
  }
  if (!pages.length) {
    const pagesConfig = pagesJson.pages || [];
    const validPaths = pagesConfig.map((p) => '/' + p.path);
    const currentPath = options?.path ? '/' + options.path : '';
    // 检查当前路径是否合法

    const isValidPath = validPaths.includes(currentPath);
    console.log(isValidPath)
    if (!isValidPath) {
      const destination = {
        name: 'register',
      };
      if (!currentPath.includes(destination.name)) {
        uni.reLaunch({ url: 'pages/view/index' });
      }


    }
    // 如果当前无页面栈（如首次进入错误路径），跳转至首页
    console.log(pagesConfig, options);
    // uni.reLaunch({ url: 'pages/view/index' ,title:"123123"});
  }
  // #ifdef H5
  const originalTitle = Object.getOwnPropertyDescriptor(Document.prototype, 'title');
  Object.defineProperty(document, 'title', {
    get: originalTitle.get,
    set: function (value) {
      // 过滤掉不需要的标题
      let name = mConfig.getSys('SYS_NAME');
      if (!name) {
        name = uni.getStorageSync('name');
      }
      originalTitle.set.call(this, name);
    }
  });
  document.title = '';
  // #endif
});
// #ifdef APP-PLUS

/**
 * 修复 iOS 启动时状态栏高度为 0 的问题。
 * 等系统高度就绪后，将正确值写回各 WebView 的根 CSS 变量。
 */
function restoreStatusBarHeight() {
  let retryCount = 0
  const maxRetries = 20

  const timer = setInterval(() => {
    retryCount++

    const height = Number(
      uni.getSystemInfoSync().statusBarHeight || 0
    )

    console.log('[status-bar] retry:', retryCount, 'height:', height)

    if (height > 0) {
      clearInterval(timer)

      const css = `
        (function() {
          var root = document.documentElement;
          if (root) {
            root.style.setProperty(
              '--status-bar-height',
              '${height}px'
            );
          }
        })();
      `

      try {
        plus.webview.all().forEach((webview: any) => {
          console.log(123123123)
          try {
            webview.evalJS(css)
          } catch (e) {
            console.log('[status-bar] WebView 修复失败:', e)
          }
        })

        console.log('[status-bar] CSS 变量已尝试恢复:', height + 'px')
      } catch (e) {
        console.error('[status-bar] 修复失败:', e)
      }

      return
    }

    if (retryCount >= maxRetries) {
      clearInterval(timer)
      console.error('[status-bar] 重试结束，系统高度仍为 0')
    }
  }, 200)
}

// #endif
</script>

<style lang="scss">
@import '@/sass/index.scss';
@import 'nutui-uniapp/styles/index.scss';

page {
  --search_box_height: 120rpx;
  color: #fff;
  overscroll-behavior: none;
  -webkit-overflow-scrolling: touch;
}

html,
body,
scroll-view,
view {
  overscroll-behavior: none;
  /* 关键代码 */
  -webkit-overflow-scrolling: touch;
}

uni-toast {
  z-index: 9999 !important;
}

#app {
  width: 750rpx;
  margin: auto;
  --window-left: auto;
  --window-right: auto;
  --app-max-width: 750rpx;
  --app-left: 0;
  --app-right: 0;
  --app-offset: 0;
}

#__home_container__ {
  width: 750rpx;
  margin: auto;
  --window-left: auto;
  --window-right: auto;
  --app-max-width: 750rpx;
  --app-left: 0;
  --app-right: 0;
  --app-offset: 0;
}

/* CSS媒体查询 */


@media screen and (min-width: 750px) {

  /* 当屏幕宽度大于或等于375px（即750rpx）时适用 */
  #app {
    /* 在这里定义宽度大于375px时的CSS样式 */
    /* 例如，限制最大宽度，调整内边距等 */
    max-width: 750rpx;
    margin: 0 auto;
    /* 上下保持原样，左右自动调整以居中 */
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    --app-left: calc((100vw - 750rpx) / 2);
    --app-right: calc((100vw - 750rpx) / 2);
    --app-offset: calc((100vw - 750rpx) / 2);
  }

  /* 当屏幕宽度大于或等于375px（即750rpx）时适用 */
  #__home_container__ {
    /* 在这里定义宽度大于375px时的CSS样式 */
    /* 例如，限制最大宽度，调整内边距等 */
    max-width: 750rpx;
    margin: 0 auto;
    /* 上下保持原样，左右自动调整以居中 */
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    --app-left: calc((100vw - 750rpx) / 2);
    --app-right: calc((100vw - 750rpx) / 2);
    --app-offset: calc((100vw - 750rpx) / 2);
  }

  /* 如果写了 right（类 or inline），则不加 left */
  .p-f:not([class*="right-"]):not([style*="right"]) {
    left: 0;
  }

  /* 如果写了 left，则不加 right */
  .fixed:not([class*="left-"]):not([style*="left"]) {
    right: 0;
  }

  /* 如果写了 right（类 or inline），则不加 left */
  .fixed:not([class*="right-"]):not([style*="right"]) {
    left: 0;
  }

  /* 如果写了 left，则不加 right */
  .p-f:not([class*="left-"]):not([style*="left"]) {
    right: 0;
  }

  /* 宽度限制为 app 的宽度（不会破坏已有 left/right 布局） */
  .p-f {
    max-width: var(--app-max-width);
    position: fixed;
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform);
  }

  .fixed {
    max-width: var(--app-max-width);
    position: fixed;
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform);
  }

  :deep(.navbar_box) {
    .navbar {
      left: 50% !important;
      ;
      transform: translate(-50%, 0) !important
    }
  }

  .unipop {
    max-width: var(--app-max-width);
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform) !important;
  }

  :deep(.nut-popover-content--bottom) {
    max-width: var(--app-max-width);
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform) !important;
  }

  :deep(.nut-popup) {
    max-width: var(--app-max-width);
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform) !important;
  }

  :deep(.nut-overlay) {
    max-width: var(--app-max-width);
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform) !important;
  }

  :deep(.nut-popup--center) {
    top: 50% !important;
    left: 50% !important;
    ;
    transform: translate(-50%, -50%) !important
  }

  :deep(.nested-popup) {
    transform: unset !important;
  }

  :deep(.nut-popover-content--bottom) {
    transform: unset !important;
  }

  :deep(.nut-navbar--fixed) {
    max-width: var(--app-max-width);
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform) !important;
  }

  .messageBox {
    max-width: var(--app-max-width);
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform) !important;
  }

  .chatRoom {
    max-width: var(--app-max-width);
  }

  .nav-por {
    max-width: var(--app-max-width);
    --origin-transform: translateX(var(--app-offset));
    transform: var(--origin-transform) !important;
  }

  :deep(.nut-popover-content--top-end) {
    right: var(--app-right) !important;
  }
}

:deep(a) {
  text-decoration: none !important;
}
</style>
