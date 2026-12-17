<template>
  <view class="w-[100%] p-a  bg-[#000] inset-[0_0_0_0]" id="umy_game"
    :class="mode == 0 ? '!h-[100%]' : mode == 1 ? '!h-[calc(100%-var(--umy-nav-bottom))]' : mode == 2 ? '!h-[calc(100%-var(--umy-bar-top))]' : '!h-[calc(100%-var(--umy-bar-top)-var(--umy-nav-bottom))]'">
    <!-- #ifdef H5 -->
    <!--    <div ref="ExitBox"></div>-->
    <!-- <web-view ref="webviewBox" :src="'http://localhost:4000/#' + src.split('#')[1]" class="w-[100%] h-[100%]" :fullscreen="false" /> -->
    <iframe ref="gameIframe" class="w-[100%]  p-a z-1 border-none overflow-hidden" :fullscreen="false"
      :class="mode == 0 ? '!h-[100%]' : mode == 1 ? '!h-[calc(100%-var(--umy-nav-bottom))]' : mode == 2 ? '!h-[calc(100%-var(--umy-bar-top))]' : '!h-[calc(100%-var(--umy-bar-top)-var(--umy-nav-bottom))]'" />
    <!-- #endif -->
  </view>
</template>

<script lang="ts">
import { onHide, onShow } from '@dcloudio/uni-app';
import {
  defineComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
  getCurrentInstance
} from 'vue';
import { Injecting } from '@/utils/Injecting';
import { t } from '@/i18n';
import { rpxToPx } from "@/utils/rpxtopx";
import { imgSrc } from "@/api/axios";
import { deIcon } from '@/api/axios/baseUrlState';

export default defineComponent({
  props: {
    data: {
      type: Object as PropType<OTdGameEnter>
    },
    close: {
      type: Number,
      default: 0
    },
    mode: {
      type: Number,
      default: 0
    },
    parentCode: {
      type: String,
      default: ''
    },
    disableScroll: {
      type: Boolean,
      default: false
    },
  },
  setup(props, ctx) {
    const ExitBox = ref();
    let mv: PlusWebviewWebviewObject;
    let gameParentWv: PlusWebviewWebviewObject | null = null;
    let evaTimer: ReturnType<typeof setTimeout> | null = null;
    const gameIframe = ref<HTMLIFrameElement>();
    const instance = getCurrentInstance();
    // #ifdef APP-PLUS
    // 每次调用都基于当前系统信息重新计算，横竖屏切换后 safeAreaInsets/screenHeight/windowWidth 都会变化
    const calcWebviewRect = (mode: number) => {
      const info = uni.getSystemInfoSync();
      let top = info.safeAreaInsets?.top || 0;
      const bottom = info.safeAreaInsets?.bottom || 0;
      let height = info.safeArea?.height;
      const width = info.windowWidth;
      if (mode == 0) {
        top = 0;
        height = info.screenHeight;
      } else if (mode == 2) {
        height = info.screenHeight - top;
      } else if (mode == 3) {
        height = info.screenHeight - top - bottom;
      }
      return { top, width, height };
    };
    // 原生 webview 层级高于 DOM，页面内的 loading 会被盖住，因此用原生 waiting
    let loadingTimer: ReturnType<typeof setTimeout> | null = null;
    let loadingShown = false;
    // 仅在自己的 waiting 正在显示时才关闭，避免退出的页面切换中产生多余的原生调用
    const hideGameLoading = () => {
      if (loadingTimer) clearTimeout(loadingTimer);
      loadingTimer = null;
      if (!loadingShown) return;
      loadingShown = false;
      plus.nativeUI.closeWaiting();
    };
    const showGameLoading = () => {
      if (loadingTimer) clearTimeout(loadingTimer);
      loadingShown = true;
      plus.nativeUI.showWaiting(t('正在载入游戏...'), { back: 'transmit' });
      // 兜底：loaded 迟迟不触发时避免 loading 一直挡住画面
      loadingTimer = setTimeout(hideGameLoading, 15000);
    };
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const onGameWindowResize = () => {
      if (!mv) return;
      if (resizeTimer) clearTimeout(resizeTimer);
      // 旋转过程中系统信息尚未刷新，延时读取避免拿到旧的宽高
      resizeTimer = setTimeout(() => {
        const rect = calcWebviewRect(props.mode);
        mv.setStyle({
          top: rect.top + 'px',
          width: rect.width + 'px',
          height: rect.height + 'px'
        });
      }, 200);
    };
    // #endif
    function eva(mv: PlusWebviewWebviewObject, isApp: boolean, needAudioGuard: boolean = false) {
      const out = uni.getStorageSync("out")
      let iconSize = 30
      let isDrag = true
      let imgUrl = ""
      const width = rpxToPx(750)
      if (out != "" && out != undefined) {
        if (out.IconTyp == 1) {
          imgUrl = deIcon;
        } else {
          if (isApp) {
            imgUrl = out.Image
          } else {
            imgUrl = imgSrc(out.Image)
          }

        }
        if (out.IconSize == 1) {
          iconSize = 30
        } else {
          iconSize = 60
        }
        isDrag = out.IconLoc != 1;
      } else {
        imgUrl = deIcon;
      }
      if (isApp) {
        mv.evalJS(`
    window.__GAME_APP__ = '${isApp}';
    window.__GAME_EXIT_IMG__ = '${imgUrl}';
    window.__GAME_EXIT_SIZE__ = ${iconSize};
    window.__GAME_EXIT_WIDTH__ = ${width};
    window.__GAME_EXIT_DRAG__ = ${isDrag};
    window.__UMY_NEED_AUDIO_GUARD__ = ${needAudioGuard};
    (${Injecting.toString()})()`)
      } else {
        window.__GAME_APP__ = isApp;
        window.__GAME_EXIT_IMG__ = imgUrl;
        window.__GAME_EXIT_SIZE__ = iconSize;
        window.__GAME_EXIT_WIDTH__ = width;
        window.__GAME_EXIT_DRAG__ = isDrag;
        ; (window as any).__UMY_NEED_AUDIO_GUARD__ = needAudioGuard;
        Injecting(ExitBox.value)
      }
    }
    onMounted(() => {
      // #ifdef H5
      nextTick(() => eva(null as any, false, !!props.data?.IsHtml));
      // #endif
      // #ifdef APP-PLUS
      const pages = getCurrentPages();
      const AppWebview = pages[pages.length - 1] as any;
      const wvId = AppWebview.$getAppWebview().id || AppWebview.$page.id;
      const mFWv = plus.webview.getWebviewById(wvId);
      uni.createSelectorQuery().in(instance).select('#umy_game').boundingClientRect((rect: any) => {
        if (rect) {
          const initRect = calcWebviewRect(props.mode);
          mv = plus.webview.create('', 'game_index_Box', {
            top: initRect.top + 'px', width: initRect.width + 'px', height: initRect.height + 'px',
            scalable: false,
            bounce: props.disableScroll ? 'none' : 'vertical',
          });
          uni.onWindowResize(onGameWindowResize);
          mv.addEventListener('loaded', () => {
            hideGameLoading();
            if (!mv) return;
            eva(mv, true, !!props.data?.IsHtml)
          });
          mv.addEventListener('titleUpdate', ({ title }) => {
            try {
              if (title.indexOf('UMY_APP_GAME_EXIT') > -1) {
                uni.navigateBack({ delta: 1 });
              } else {
                if (evaTimer) clearTimeout(evaTimer);
                evaTimer = setTimeout(() => {
                  if (!mv) return;
                  eva(mv, true, !!props.data?.IsHtml)
                }, 10000)

              }
            } catch (error) {
            }
          });
          mFWv.append(mv);
          gameParentWv = mFWv;
          showGameLoading();

          if (props.data?.Url) {
            if (props.data.IsHtml) {
              mv.loadData(props.data.Url);
            } else {
              mv.loadURL(props.data.Url);
            }
            eva(mv, true, !!props.data.IsHtml)
          }
        }
      }).exec();
      // #endif
    });
    onShow(() => {
      // #ifdef APP-PLUS
      if (props.parentCode === 'FISH') {
        plus.screen.lockOrientation('portrait-primary');
      } else {
        plus.screen.unlockOrientation();
      }
      // plus.navigator.setFullscreen(true); // 进入页面开启全屏
      // #endif
      // #ifdef H5

      // #endif
    });
    onHide(() => {
      // #ifdef APP-PLUS
      plus.screen.lockOrientation('portrait-primary');
      // plus.navigator.setFullscreen(false); // 进入页面开启全屏
      // #endif
    });
    // #ifdef APP-PLUS
    // 销毁游戏原生webview：只 remove(从父窗口摘除)+close(彻底销毁对象)，不调用 clear()。
    // clear() 会在原webview上原地清空/重新导航BG等第三方游戏页面，等价于触发一次页面卸载，
    // 会激活该页面自身注册的 beforeunload 监听并弹出系统"确认离开"原生对话框；而我们的代码
    // 不会等待这个原生弹窗结果就继续切走页面，导致弹窗滞后弹出且宿主webview已被摘除，
    // 容易变成挡住全屏触摸的孤儿对话框。remove()+close() 是直接销毁原生对象，不走页面导航/卸载检查。
    // 第二次调用时页面栈顶已是上一页，因此用挂载时记录的父窗口，并保证只销毁一次
    const destroyGameWebview = () => {
      if (evaTimer) clearTimeout(evaTimer);
      hideGameLoading();
      if (!mv) return;
      const wv = mv;
      mv = undefined as any;
      // 游戏进入全屏后直接 close 会残留全屏覆盖层导致白屏，先退出全屏再销毁
      wv.evalJS('try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}');
      setTimeout(() => {
        try {
          gameParentWv && gameParentWv.remove(wv);
          wv.close();
        } catch (e) { }
      }, 300);
    };
    // #endif
    onBeforeUnmount(() => {
      // #ifdef APP-PLUS
      plus.screen.lockOrientation('portrait-primary');
      // plus.navigator.setFullscreen(false); // 进入页面开启全屏
      uni.offWindowResize(onGameWindowResize);
      if (resizeTimer) clearTimeout(resizeTimer);
      destroyGameWebview();
      // #endif
      // #ifdef H5
      const cloesDom = document.getElementById('umy_back_but_game_wv');
      if (cloesDom) cloesDom.hidden = true;
      // #endif
    });

    // #ifdef H5
    //接收消息
    window.onmessage = (ev) => {
      if (ev.data.type == 'GAME_EXIT') {
        if (ev.data.data.typ == 'Exit') {
          // closeFun();
          uni.navigateBack({ delta: 1 });
        }
      }
    };
    // #endif
    watch(() => props.close, () => {
      if (props.close != 0) {
        // #ifdef APP-PLUS
        uni.offWindowResize(onGameWindowResize);
        if (resizeTimer) clearTimeout(resizeTimer);
        destroyGameWebview();
        // #endif
      }
    })
    watch(
      () => props.data,
      (nData) => {
        // #ifdef APP-PLUS
        if (nData && mv) {
          mv.clear();
          showGameLoading();
          if (nData.IsHtml) {
            mv.loadData(nData.Url);
          } else {
            mv.loadURL(nData.Url);
          }
          eva(mv, true, !!nData.IsHtml)
          //-----生产请关闭-------
          if (import.meta.env.DEV) {
            mv.appendJsFile('_www/static/woker/eruda.min.js');
            mv.appendJsFile('_www/static/woker/vconsole.min.js');
            mv.evalJS(`
            const interTim = setInterval(() => {
              if (!window.ErudaInit) {
                if (eruda) {
                  window.ErudaInit = true;
                  clearInterval(interTim);
                  eruda.init();
                  new VConsole()
                }
              }
            }, 1000);
            `);
          }
        }
        // #endif
        // #ifdef H5
        nextTick(() => {
          console.log('[PG][H5] watch.data fired', { hasIframe: !!gameIframe.value, hasData: !!nData, IsHtml: nData?.IsHtml, urlLen: nData?.Url?.length });
          if (gameIframe.value && nData) {
            if (nData.IsHtml) {
              // PG SOFT iFrame 模式：原样写入 HTML，避免 blob: 在部分手机浏览器（iOS Safari、应用内浏览器、旧 Android WebView）空白
              const iframeEl: HTMLIFrameElement = gameIframe.value;
              const html = nData.Url;
              const supportSrcdoc = typeof iframeEl.srcdoc !== 'undefined';
              console.log('[PG][H5] inject begin', { ua: navigator.userAgent, supportSrcdoc, htmlLen: html?.length, htmlHead: html?.slice(0, 120) });
              iframeEl.addEventListener('load', () => {
                let innerInfo: any = { sameOrigin: false };
                try {
                  const doc = iframeEl.contentDocument;
                  innerInfo.sameOrigin = !!doc;
                  innerInfo.readyState = doc?.readyState;
                  innerInfo.title = doc?.title;
                  innerInfo.bodyLen = doc?.body?.innerHTML?.length;
                  innerInfo.scripts = doc?.scripts?.length;
                  innerInfo.location = doc?.location?.href;
                } catch (e) {
                  innerInfo.error = String(e);
                }
                console.log('[PG][H5] iframe load', innerInfo);
              });
              iframeEl.addEventListener('error', (e) => {
                console.error('[PG][H5] iframe error event', e);
              });
              if (supportSrcdoc) {
                iframeEl.src = 'about:blank';
                iframeEl.srcdoc = html;
                console.log('[PG][H5] srcdoc assigned');
              } else {
                iframeEl.removeAttribute('srcdoc');
                const onLoad = () => {
                  iframeEl.removeEventListener('load', onLoad);
                  try {
                    const doc = iframeEl.contentDocument;
                    console.log('[PG][H5] fallback writing via document.write', { hasDoc: !!doc });
                    if (doc) {
                      doc.open();
                      doc.write(html);
                      doc.close();
                      console.log('[PG][H5] fallback write done');
                    }
                  } catch (e) {
                    console.error('[PG][H5] write PG html failed', e);
                  }
                };
                iframeEl.addEventListener('load', onLoad);
                iframeEl.src = 'about:blank';
                console.log('[PG][H5] fallback path: about:blank set, awaiting load');
              }
            } else {
              gameIframe.value.src = nData.Url;
            }
          }
        });
        // #endif
      },
      { immediate: true }
    );

    return {
      ExitBox,
      gameIframe,
    };
  }
});
</script>

<style lang="scss" scoped>
/* #ifdef H5 */
:deep(iframe) {
  position: absolute;
  width: 100% !important;
  height: 100% !important;
  border: 0;
}

/* #endif */
</style>
