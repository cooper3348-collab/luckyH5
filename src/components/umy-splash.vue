<template>
  <view v-if="splashActive" class="splash-mask" :class="{ 'splash-fade': fading }"
    :style="{ transitionDuration: SPLASH_FADE_MS + 'ms' }">
    <image v-if="splashPlan.bg" class="splash-full" :src="splashPlan.bg" mode="aspectFill" @load="onBgLoad" />
    <view class="splash-stage" :style="stageStyle">
      <image v-if="!splashPlan.bg" class="splash-full" src="/static/splash/bg.png" mode="scaleToFill"
        @load="onBgLoad" />
      <template v-if="!splashPlan.gif">
        <view v-if="playing" class="splash-gif" :style="gifStyle">
          <image class="splash-full" src="/static/splash/kaiping_00.gif" mode="scaleToFill" />
        </view>
        <image class="splash-preload" src="/static/splash/kaiping_00.gif" mode="scaleToFill" @load="onGifLoad" />
      </template>
      <view v-if="playing && splashPlan.gif && !customGifLayout.full" class="splash-gif" :style="customGifStyle">
        <image class="splash-full" :src="splashPlan.gif" mode="scaleToFill" />
      </view>
    </view>
    <template v-if="splashPlan.gif">
      <image v-if="playing && customGifLayout.full" class="splash-full" :src="splashPlan.gif" mode="aspectFill" />
      <image class="splash-preload" :src="splashPlan.gif" mode="aspectFill" @load="onGifLoad" />
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  SPLASH_FADE_MS,
  SPLASH_MAX_MS,
  SPLASH_MOUNT_BEFORE_END_MS,
  SPLASH_PLAY_DELAY_MS,
  SPLASH_SETTLE_MS,
  calcSplashLayout,
  calcCustomGifLayout,
  finishSplash,
  splashActive,
  splashHomeReady,
  splashMountHome,
  splashPlan
} from '@/utils/splash';
import { useGame } from '@/store';

const TICK_MS = 100;
const VIEW_READY_FALLBACK_MS = 2500;

const animDone = ref(false);
const playing = ref(false);
const fading = ref(false);
const layout = ref(calcSplashLayout(375, 812));
const win = ref({ w: 375, h: 812 });
const gifNat = ref({ w: 0, h: 0 });
const customGifLayout = computed(() => calcCustomGifLayout(win.value.w, win.value.h, gifNat.value.w, gifNat.value.h));
const customGifStyle = computed(() => {
  const g = customGifLayout.value;
  return { left: px(g.left), top: px(g.top), width: px(g.width), height: px(g.height) };
});
const px = (n: number) => n + 'px';

const stageStyle = computed(() => {
  const s = layout.value.stage;
  return { left: px(s.left), top: px(s.top), width: px(s.width), height: px(s.height) };
});
const gifStyle = computed(() => {
  const g = layout.value.gif;
  return { left: px(g.left), top: px(g.top), width: px(g.width), height: px(g.height) };
});

const timers: any[] = [];
let ticker: any = null;
let leaving = false;
let viewReady = false;
let bgLoaded = false;
let gifLoaded = false;
let elapsed = 0;
let visibleMs = 0;
let readyMs = 0;
let playMs = 0;
let settleMs = 0;
let last = 0;
let querying = false;
let renderOk = false;

const leave = () => {
  if (leaving) return;
  leaving = true;
  fading.value = true;
  timers.push(setTimeout(finishSplash, SPLASH_FADE_MS));
};

const tryLeave = () => {
  if (!animDone.value || !splashHomeReady.value) return;
  if (renderOk || settleMs >= SPLASH_SETTLE_MS) leave();
};

// 查询节点要等视图层处理完前面的渲染批次才会回调，拿到结果就说明首页已渲染
const checkRendered = () => {
  if (querying || renderOk) return;
  querying = true;
  uni.createSelectorQuery().select('.test').boundingClientRect((rect: any) => {
    querying = false;
    if (rect) renderOk = true;
  }).exec();
};

// 关闭原生启动页后用户才真正看到开屏层，此后才开始播放并累计时长
const onViewReady = () => {
  if (viewReady) return;
  viewReady = true;
  // #ifdef APP
  plus.navigator.closeSplashscreen();
  // #endif
  // 动画期间只请求首页数据，不挂载首页组件
  useGame().apiGameHome();
};
const onBgLoad = () => {
  bgLoaded = true;
  if (gifLoaded) onViewReady();
};
const onGifLoad = (e?: any) => {
  // 后台动图的自身宽高用于判断全屏图还是 logo 条图
  if (e?.detail?.width) gifNat.value = { w: e.detail.width, h: e.detail.height };
  gifLoaded = true;
  if (bgLoaded) onViewReady();
};

// 逻辑线程被占用后定时器恢复时单次间隔封顶，卡住的时间不计入各阶段时长
const tick = () => {
  const now = Date.now();
  const dt = Math.min(now - last, TICK_MS * 2);
  last = now;
  elapsed += dt;
  if (!viewReady && elapsed >= VIEW_READY_FALLBACK_MS) onViewReady();
  if (viewReady) {
    visibleMs += dt;
    readyMs += dt;
  }
  if (visibleMs >= SPLASH_MAX_MS) {
    leave();
    return;
  }
  if (!playing.value && readyMs >= SPLASH_PLAY_DELAY_MS) playing.value = true;
  if (playing.value && !animDone.value) {
    playMs += dt;
    if (playMs >= splashPlan.animMs) animDone.value = true;
  }
  if (playing.value && playMs >= Math.max(0, splashPlan.animMs - SPLASH_MOUNT_BEFORE_END_MS)) splashMountHome.value = true;
  if (splashMountHome.value) checkRendered();
  if (animDone.value) settleMs += dt;
  tryLeave();
};

watch(splashHomeReady, tryLeave);

onMounted(() => {
  // 未启用开屏时首页已直接渲染，只需关闭原生启动页（manifest 里 autoclose 为 false）
  if (!splashActive.value) {
    // #ifdef APP
    plus.navigator.closeSplashscreen();
    // #endif
    return;
  }
  const info = uni.getSystemInfoSync();
  layout.value = calcSplashLayout(info.windowWidth, info.windowHeight);
  win.value = { w: info.windowWidth, h: info.windowHeight };
  last = Date.now();
  ticker = setInterval(tick, TICK_MS);
});

onBeforeUnmount(() => {
  timers.forEach(clearTimeout);
  if (ticker) clearInterval(ticker);
});
</script>

<style lang="scss" scoped>
.splash-mask {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 99999999;
  overflow: hidden;
  background: #fbefdf;
  opacity: 1;
  transition-property: opacity;
  transition-timing-function: ease-out;

  &.splash-fade {
    opacity: 0;
    pointer-events: none;
  }
}

.splash-stage {
  position: absolute;
}

.splash-full {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

.splash-gif {
  position: absolute;
  overflow: hidden;
}

// 隐藏预加载动图；可见的动图等开始播放时才插入，保证从第一帧播、不被原生启动页遮住
.splash-preload {
  position: absolute;
  left: 0;
  top: 0;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}
</style>
