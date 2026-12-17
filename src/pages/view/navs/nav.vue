<template>
  <div class="f-row nav_bar f-a-c j-s-e w-[100%]">
    <div :style="{ height: navHeight }" class="w-[100%]" v-show="replenish"></div>
    <div
      :style="{ height: navHeight }"
      :class="{
        [navClass]: true,
      }"
      class="p-f z-90 shadow-[0rem_-4rpx_12rpx_rgba(0,0,0,0.07)] f-row f-a-c j-s-e nav-por home-bar-navs w-[100%] pb-[var(--umy-nav-bottom)]"
    >
      <div
        class="h-[100%] flex-1 f-col f-cc bar-nav"
        :class="{ isAct: mConfig.isNavName == nav.routeId }"
        @tap="mConfig.setNavName(nav.routeId)"
        v-for="nav in mConfig.getNav.slice(0, 6)"
        :key="nav.routeId"
      >
        <nut-badge :value="nav.routeId!='TAB1'?0:mChat.isRead" custom-color="red" :dot="nav.routeId!='TAB1'?false:mChat.isRead">
          <div
              class="animeImg"
              :bgimg-typ="nav.routeId"
              :style="{
            backgroundImage: `var(--${nav.routeId}-img)`
          }"
          ></div>
          <span class="text-nav-label pt-[11rpx] text-[var(--theme-txt-color-2)]">
          {{ $t(nav.navName) }}
        </span>
        </nut-badge>
      </div>
      </div>
  </div>
</template>

<script lang="ts">
import { useConfig,useChat } from '@/store';
import { defineComponent, ref, computed } from 'vue';

export default defineComponent({
  props: {
    replenish: {
      type: Boolean,
      default: true
    },
    height: {
      type: String,
      default: ''
    },
    navClass: {
      type: String,
      default: ''
    }
  },
  setup(props, context) {
    const mConfig = useConfig();
    const mChat = useChat();
    const isIosApp = ref(false);
    // #ifdef APP
    const systemInfo = uni.getSystemInfoSync();
    if (systemInfo.platform === 'ios') {
      isIosApp.value = true;
    }
    // #endif
    const navHeight = computed(() => {
      // 如果外部传了 height，就用外部的，否则按平台给默认值
      if (props.height) return props.height;
      return 'var(--layout-nav-h)';
    });
    return {
      mConfig,
      isIosApp,
      mChat,
      navHeight
    };
  }
});
</script>

<style scoped lang="scss">
.light_green {
  .nav-por {
    bottom: 0;
    left: 0;
    background-color: #fff;
  }
}
</style>
