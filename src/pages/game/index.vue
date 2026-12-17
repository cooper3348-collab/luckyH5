<template>
  <view class="h-[100%] bg-[#000]">
    <umy-gamewebview v-if="data.loading != 'err'" :data="data.value" :close="close" :mode="gameType"
      :parentCode="data.gameItem?.ParentCode" :disableScroll="disableScroll"></umy-gamewebview>
  </view>
</template>

<script lang="ts">
import { defineComponent, nextTick, onBeforeUnmount, reactive, ref } from 'vue';
import { onHide, onLoad, onShow } from '@dcloudio/uni-app';
import { tdGameEnter, tdGameLogout, tdGameHall, balanceRecycle, trailGame } from '@/api/third';
import { t } from '@/i18n';
import { useUser } from '@/store';
import qs from 'qs';

export default defineComponent({
  setup(props, context) {
    const mUser = useUser();
    const close = ref(0)
    const oldBack = uni.navigateBack;
    const historyBack = ref();
    const gameType = ref(0)
    const disableScroll = ref(false)
    // APP 端要等游戏窗口退出全屏并销毁完再返回
    let EXIT_DELAY = 200;
    // #ifdef APP-PLUS
    EXIT_DELAY = 600;
    // #endif
    const confirmExit = (): Promise<{ confirm: boolean }> => {
      return uni.showModal({
        title: t('退出提醒'),
        content: t('您是否要退出游戏！'),
        showCancel: true,
        cancelText: t('继续游戏'),
        confirmText: t('退出游戏')
      }) as unknown as Promise<{ confirm: boolean }>;
    };
    let backBut = () => {
      // #ifdef APP-PLUS
      plus.screen.lockOrientation('portrait-primary');
      plus.navigator.setFullscreen(false); // 进入页面开启全屏
      // #endif
      oldBack();
    };
    const backing = ref(false);
    const goBacking = ref(false);
    // #ifdef H5
    let pushCount = 0;
    let _originalPush: typeof window.history.pushState | null = null;
    let _originalReplace: typeof window.history.replaceState | null = null;
    const _restoreHistory = () => {
      if (_originalPush) { window.history.pushState = _originalPush; _originalPush = null; }
      if (_originalReplace) { window.history.replaceState = _originalReplace; _originalReplace = null; }
    };
    // #endif
    const gameBack = ({ delta = 1 } = { delta: 1 } as any) => {
      if (backing.value) {
        return;
      }
      if (goBacking.value) {
        // #ifdef H5
        //部分游戏影响
        uni.redirectTo({
          url: historyBack.value?.back
        });
        // #endif
        // #ifdef APP
        backBut();
        // #endif
        return;
      }
      backing.value = true;
      confirmExit()
        .then((res) => {
          if (res.confirm) {
            close.value = 1
            nextTick(() => {
              setTimeout(() => {
                // uni.redirectTo({url:})
                // #ifdef H5
                {
                  // 先还原 pushState patch，避免后续 back 触发的内部 push 再被计数或干扰
                  _restoreHistory();
                  const targetGameHash = (location.hash.split('?')[0] || '');
                  const steps = Math.max(1, pushCount);
                  window.history.go(-steps);
                  // 若 iframe 期间 push 的条目被浏览器合并/落点仍在 game 页，逐步再 back，最多 5 次
                  let tries = 0;
                  const _tick = () => {
                    const stillOnGame = location.hash.split('?')[0] === targetGameHash;
                    if (!stillOnGame || tries >= 5) {
                      if (stillOnGame) {
                        // 最坏兜底：直接同源跳转到进入前页面，避免卡死
                        const fb = historyBack.value?.back;
                        if (fb) {
                          window.location.href = fb.startsWith('/') ? '#' + fb : fb;
                        } else {
                          window.location.href = '/';
                        }
                      }
                      return;
                    }
                    tries++;
                    window.history.back();
                    setTimeout(_tick, 60);
                  };
                  setTimeout(_tick, 60);
                }
                // #endif
                // #ifdef APP-PLUS
                plus.screen.lockOrientation('portrait-primary');
                oldBack();
                // #endif
              }, EXIT_DELAY)
            })

          }
        })
        .finally(() => {
          backing.value = false;
        });
    };
    uni.navigateBack = gameBack;
    const data = reactive<{
      value?: OTdGameEnter;
      loading: 'start' | 'load' | 'err' | 'suc';
      gameItem?: any;
    }>({ loading: 'start' });
    const startGame = (x: any) => {
      let out = false
      // #ifdef H5
      if (data.gameItem.PlatformCode == 'JDB' ||
        data.gameItem.PlatformCode == 'CQ9' ||
        data.gameItem.PlatformCode == 'BBIN' ||
        (data.gameItem.PlatformCode == 'AG' && data.gameItem.ParentCode == 'SLOT') || (data.gameItem.PlatformCode == 'AG' && data.gameItem.ParentCode == 'LIVE')
      ) {
        out = true
      }
      // #endif
      // #ifdef APP
      console.log(data)
      if (

        (data.gameItem.PlatformCode == 'CQ9' && (data.gameItem.ParentCode == 'FISH'))
      ) {
        out = true
      }
      // #endif
      if (out) {
        data.gameItem = undefined;
        // #ifdef H5
        setTimeout(() => {
          window.open(x.data.Url);
          uni.redirectTo({
            url: historyBack.value?.back
          });
        }, 1);
        // #endif
        // #ifdef APP
        goBacking.value = true;
        plus.runtime.openURL(x.data.Url);
        uni.navigateBack();
        // #endif
      } else {
        console.log(x.data, '[-------]');
        data.value = x.data;
        data.loading = 'suc';
      }
    };
    onLoad((opt: any) => {
      // #ifdef APP-PLUS
      plus.screen.unlockOrientation();
      // #endif
      // #ifdef H5
      historyBack.value = history.state;
      // patch pushState/replaceState 以精确计数 game 页生命周期内被 push 的条目（含 iframe 主动 push）
      pushCount = 0;
      _originalPush = window.history.pushState;
      _originalReplace = window.history.replaceState;
      window.history.pushState = function (this: any, ...args: any[]) {
        pushCount++;
        return (_originalPush as any).apply(this, args);
      } as any;
      window.history.replaceState = function (this: any, ...args: any[]) {
        return (_originalReplace as any).apply(this, args);
      } as any;
      // #endif
      if (uni.getStorageSync('gameBackUrl')) {
        const item = uni.getStorageSync('gameBackUrl');
        let querystr = qs.stringify(item.query || {});
        const url = item.path + '?' + querystr;
        historyBack.value = {
          back: url
        };
        backBut = () => {
          // #ifdef APP-PLUS
          plus.screen.lockOrientation('portrait-primary');
          oldBack();
          // #endif
          // #ifdef H5
          uni.redirectTo({ url: url });
          // #endif
        };
      }
      if (opt.Id || opt.Id == '0') {
        data.loading = 'load';
        uni.showLoading();
        if (opt.ParentCode == "ESPROTS") {
          gameType.value = 1
        } else if (opt.ParentCode == "SPORT" || (opt.ParentCode == "LIVE" && (opt.PlatformCode == "DBLIVE"))) {
          gameType.value = 2
        } else if ((opt.ParentCode == "LIVE" && (opt.PlatformCode == "AG" || opt.PlatformCode == "BG" || opt.PlatformCode == "BBIN" || opt.PlatformCode == "MG" || opt.PlatformCode == "EVO" || opt.PlatformCode == "PP")) || (opt.ParentCode == "CHESS" && (opt.PlatformCode == "CQ9")) || (opt.ParentCode == "CHESS" && (opt.PlatformCode == "JDB")) || (opt.ParentCode == "SLOT" && opt.PlatformCode == "JDB")) {
          gameType.value = 3
        }
        console.log(opt, gameType.value, "12312312312")
        if (opt.PlatformCode == "OPG" && opt.ParentCode == "SLOT") {
          disableScroll.value = true
        }
        data.gameItem = opt;
        if (opt.ParentCode == 'PGMI' && opt.Id <= '0') {
          const gameObject = uni.getStorageSync('PGMIGAMEDATA');
          uni.hideLoading();
          startGame(gameObject);
        } else if (opt.Hall == 'true') {
          tdGameHall({ PlatfromCode: opt.PlatformCode, GameClass: data.gameItem.ParentCode }).then((x) => {
            uni.hideLoading();
            if (x.status?.Code === 'ES_1000') {
              startGame(x);
            } else {
              data.loading = 'err';
              uni.showModal({
                title: t('加载失败'),
                content: x.status?.Msg || t('加载失败，请联系客服或更换其他游戏！'),
                showCancel: false,
                confirmText: t('退出游戏'),
                success: ({ confirm }) => {
                  if (confirm) {
                    backBut();
                  }
                }
              });
            }
          });
        } else {
          tdGameEnter({ GameId: +opt.Id }).then((x) => {
            uni.hideLoading();
            if (x.status?.Code === 'ES_1000') {
              startGame(x);
            } else {
              data.loading = 'err';
              uni.showModal({
                title: t('加载失败'),
                content: x.status?.Msg || t('加载失败，请联系客服或更换其他游戏！'),
                showCancel: false,
                confirmText: t('退出游戏'),
                success: ({ confirm }) => {
                  if (confirm) {
                    backBut();
                  }
                }
              });
            }
          });
        }
      } else {
        data.loading = 'err';
        uni.navigateBack = oldBack; //侧滑也是退出
        uni.showModal({
          title: t('游戏数据错误'),
          content: t('当前游戏数据不可用！'),
          showCancel: false,
          confirmText: t('退出游戏'),
          success: ({ confirm }) => {
            if (confirm) {
              backBut();
              uni.hideLoading()
              // oldBack({ delta: 1 });
            }
          }
        });
      }
    });
    onHide(() => {
      uni.navigateBack = oldBack;
    });
    // onHide 会还原 navigateBack，从后台回来需重新挂上退出确认
    onShow(() => {
      if (data.loading !== 'err') uni.navigateBack = gameBack;
    });
    onBeforeUnmount(() => {
      // #ifdef H5
      _restoreHistory();
      // #endif
      uni.removeStorageSync('gameBackUrl');
      uni.navigateBack = oldBack;
      if (data.gameItem) {
        tdGameLogout(data.gameItem.PlatformCode + '').then((x) => {
          mUser.apiWallet();
        });
        balanceRecycle().then((x) => {
          mUser.apiWallet();
        });
      }
    });
    return { data, close, gameType, disableScroll };
  }
});
</script>

<style scoped lang="scss"></style>
