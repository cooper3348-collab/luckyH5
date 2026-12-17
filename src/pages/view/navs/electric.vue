<template>
  <div class="f-row nav_bar f-a-c j-s-e w-[100%]">
    <div :style="{ height: navHeight }" class="w-[100%]" v-show="replenish"></div>
    <div :style="{ height: navHeight }" :class="{
      [navClass]: true,
    }"
      class="n-f  z-90 shadow-[0rem_-4rpx_12rpx_rgba(0,0,0,0.07)] f-row f-a-c j-s-e  home-bar-navs w-[100%] pb-[var(--umy-nav-bottom)]">
      <!-- 固定TAB -->

      <div class="h-[100%] flex-1 f-col f-cc bar-nav" :class="{ isAct: mConfig.isNavName == nav.routeId }"
        @tap="mConfig.setNavName(nav.routeId as any)" v-for="nav in mConfig.getNav.slice(0, 6)" :key="nav.routeId">
        <!-- <div
          class="animeImg"
          :bgimg-typ="nav.Id"
          :style="{
            // backgroundImage: `var(--${nav.routeId}-img)`
          }"
        ></div> -->
        <nut-badge :value="getBadge(nav)" :max="99" custom-color="red" class="mt-[10rpx]">
          <umy-img :src="getNavIcon(nav)" class="w-[39rpx] h-[39rpx] mb-[-5rpx]" />
        </nut-badge>

        <span class="text-nav-label  mt-[5rpx] nav-name"
          :class="mConfig.isNavName == nav.routeId ? 'nav-name-active' : 'nav-name-inactive'">
          {{ $t(getNavName(nav) || nav.navName) }}
        </span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { useConfig, useUser } from '@/store';
import { defineComponent, ref, computed, watch } from 'vue';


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
    const mUser = useUser();
    // 不走接口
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

    const navTabs = [
      { icon: '0.png', iconTab: '5.png', Id: 'CUSTOMHOME', name: '<t=大厅' },
      { icon: '1.png', iconTab: '6.png', Id: 'TAB3', name: '<t=优惠' },
      { icon: '1.png', iconTab: '6.png', Id: 'TAB8', name: '<t=优惠' },
      { icon: '2.png', iconTab: '7.png', Id: 'TABFAXIAN', name: '<t=发现' },
      { icon: '3.png', iconTab: '8.png', Id: 'TABKEFU', name: '<t=客服' },
      { icon: '4.png', iconTab: '9.png', Id: 'ME', name: '<t=我的' },
      { icon: '10.png', iconTab: '11.png', Id: 'TAB1', name: '<t=聊天' },
      { icon: '12.png', iconTab: '13.png', Id: 'TAB5', name: '<t=娱乐城' },
    ];

    const getNavIcon = (nav) => {
      const currentNav = navTabs.find(v => v.Id === nav.routeId)
      if (currentNav) {
        return `/static/electric_purple/${mConfig.isNavName === currentNav.Id ? currentNav.icon : currentNav.iconTab
          }`;
      } else {
        return `/static/electric_purple/11.png`;
      }
    };
    const getNavName = (nav) => {
      const currentNav = navTabs.find(v => v.Id === nav.routeId)
      if (currentNav) {
        return currentNav.name
      } else {
        return ''
      }
    };
    watch(() => mConfig.getView, (newStr, old) => {
      let currentNav = navTabs.find(v => v.Id === newStr)
      if (mUser.isLogin) {
        getStageInfo()
      }
      if (currentNav) {
        if (newStr == 'ME') {
          mConfig.ElectricNavName = '';
        } else {
          mConfig.ElectricNavName = currentNav.name;
        }
      } else {
        currentNav = navTabs.find(v => v.Id === 'CUSTOMHOME')
        if (currentNav) {
          mConfig.ElectricNavName = currentNav.name;
        }
      }
    })
    watch(() => mConfig.lastFetchTime, (newStr, old) => {
      if (mUser.isLogin && newStr == -1) {
        getStageInfo()
      }
    })
    const number = ref(0)
    const getBadge = (nav) => {
      if (nav.routeId == 'TABFAXIAN') {
        return number.value
      }
      return 0
    }
    const getStageInfo = () => {
      mConfig.fetchStageInfo().then(() => {
        mConfig.fetchNoticeUnreadCnt().then(() => {
          number.value = (mConfig.StageInfo.OfficialDynamicCnt || 0) + (mConfig.StageInfo.StageDynamicCnt || 0) + (mConfig.NoticeUnreadCnt || 0)
        })
      })
    }
    return {
      mConfig,
      getBadge,
      isIosApp,
      navHeight,
      getNavIcon,
      getNavName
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

.orange {
  .nav-por {
    bottom: 0;
    left: 0;
    background-color: #fff;
  }
}

:deep(.nut-badge__content) {

  padding-top: 2rpx !important;
  padding-bottom: 2rpx !important;
  width: 36rpx !important;
  height: 36rpx !important;
}

:deep(.nut-badge__content--sup) {
  padding: unset !important;
  display: flex;
  align-items: center;
  justify-content: center;
}

.n-f {

  position: fixed;
  left: 0
}

.nav-name-active {
  color: #ae6df0;
}

.orange .nav-name-active {
  color: #FC5800;
}

.nav-name-inactive {
  color: #7c8ec1;
}

.orange .nav-name-inactive {
  color: #636072;
}
</style>
