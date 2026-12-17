<template>
  <!-- #ifdef APP -->
  <umy-theme class="home text-[#000]" :show="mConfig.getView != 'ME'" :bar-color="'#f4f6fa'">
    <template v-if="mountHome">
      <view-head v-if="!(mTheme.isElectricFamily && mConfig.getView == 'ME')" />
      <view v-if="hasNetWorkPerMission"
        :class="(mConfig.isNavName == 'ME') ? 'h-[var(--layout-view-h2)]' : 'h-[var(--layout-view-h)]'">
        <view class="test" :class="(mConfig.isNavName != 'CUSTOMHOME') ? 'h-[0px] overflow-hidden' : ''">
          <Home />
        </view>
        <view class="test" v-if="visited.TAB0" :class="mConfig.isNavName != 'TAB0' ? 'h-[0px] overflow-hidden' : ''">
          <TAB0 />
        </view>
        <view class="test" v-if="visited.TAB3"
          :class="(mConfig.isNavName != 'TAB3' && mConfig.isNavName != 'TAB8') ? 'h-[0px] overflow-hidden' : ''">
          <TAB3 />
        </view>
        <view class="test" v-if="visited.TAB4"
          :class="(mConfig.isNavName != 'TAB4' && mConfig.isNavName != 'TAB5' && mConfig.isNavName != 'TAB6') ? 'h-[0px] overflow-hidden' : ''">
          <TAB4 />
        </view>
        <view class="test" v-if="visited.TABFAXIAN"
          :class="(mConfig.isNavName != 'TABFAXIAN') ? 'h-[0px] overflow-hidden' : ''">
          <TABFAXIAN />
        </view>
        <view class="test" v-if="visited.TABKEFU"
          :class="(mConfig.isNavName != 'TABKEFU') ? 'h-[0px] overflow-hidden' : ''">
          <TABKEFU />
        </view>
        <view class="test overflow-hidden" v-if="first" :class="(mConfig.isNavName != 'ME') ? 'h-[0px] ' : ''">
          <ME />
        </view>
      </view>
      <view v-else :class="(mConfig.isNavName == 'ME') ? 'h-[var(--layout-view-h2)]' : 'h-[var(--layout-view-h)]'">
        <electricIndex
          :class="(mConfig.isNavName == 'ME') ? 'h-[var(--layout-view-h2)]' : 'h-[var(--layout-view-h)]'" />
      </view>

      <view-nav></view-nav>

    </template>
    <umy-splash />
  </umy-theme>
  <!-- #endif -->
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import { useConfig, useOther, useTheme, useUser } from '@/store';
import viewNav from './nav.vue';
import { defineComponent, nextTick, reactive, ref, watch, computed } from 'vue';
import { viewPage, viewPageProxy } from '.';
import { onLoad, onShow } from '@dcloudio/uni-app';
import viewHead from './head.vue';
import Home from "@/pages/view/home/home01/index.vue";
import electricIndex from '@/pages/view/home/home01/component/page-theme/electric-index1.vue';
import { useAppNetworkReady } from '@/hooks/useAppNetworkReady';
import { splashActive, splashMountHome } from '@/utils/splash';
import { netLog, getNetLogsText } from '@/utils/netDebugLog';
import { copy } from '@/utils/copy';
export default defineComponent({
  computed: {
    viewPageProxy() {
      return viewPageProxy
    }
  },
  components: { Home, viewHead, viewNav, electricIndex, ...viewPage },
  setup() {
    const mConfig = useConfig();
    const mTheme = useTheme();
    const mUser = useUser();
    const { hasNetWorkPerMission, getData, startPolling, retryNow } = useAppNetworkReady();
    const first = ref(false)
    // 动画后段再挂载首页内容，否则挂载会占满视图层让动画只剩末帧
    const mountHome = computed(() => !splashActive.value || splashMountHome.value)
    // 非首页tab首次切入才挂载，挂载后不卸载
    const visited = reactive({ TAB0: false, TAB3: false, TAB4: false, TABFAXIAN: false, TABKEFU: false });
    onLoad((options) => {
      // setNav(options.nav || 'CUSTOMHOME');
      netLog('page:onLoad', { getView: mConfig.getView, isNavName: mConfig.isNavName });
      if (mConfig.isNavName == 'ME') {
        first.value = true
      }
      // #ifdef APP
      // getView 在 isNavName=='CUSTOMHOME' 时返回的是 Nav.Code（主题代码），永不等于字面量 'CUSTOMHOME'，
      // 这里要判断的是"当前是否在首页"，应该用 isNavName 而不是 getView
      if (mConfig.isNavName == 'CUSTOMHOME') {
        hasNetWorkPerMission.value = false;

        uni.onNetworkStatusChange(() => {
          netLog('page:networkStatusChange');
          retryNow();
        });

        uni.getSystemInfo({
          success(system) {
            const isIOS = system.platform === 'ios';
            const isFirstLoad = !uni.getStorageSync('hasLoadedBefore');
            netLog('page:getSystemInfo:success', { platform: system.platform, isIOS, isFirstLoad });
            if (isIOS && isFirstLoad) {
              startPolling(); // ✅ 仅 iOS App 且首次加载轮询
            } else {
              getData();
            }
          },
          fail() {
            netLog('page:getSystemInfo:fail');
            getData(); // fallback
          }
        });
      } else {
        getData();
      }
      // #endif
    });

    // #ifdef APP
    onShow(() => {
      netLog('page:onShow');
      retryNow();
    });
    // #endif
    watch(() => mConfig.isNavName, () => {
      if (mConfig.isNavName == 'ME') {
        first.value = true
      } else if (mConfig.isNavName == 'CUSTOMHOME') {
        mConfig.ElectricNavName = ' ';
      } else if (mConfig.isNavName == 'TABKEFU') {
        mConfig.ElectricNavName = ' ';
      } else if (mConfig.isNavName == 'TABFAXIAN') {
        mConfig.ElectricNavName = ' ';
      } else if (mConfig.isNavName == 'TAB3' || mConfig.isNavName == 'TAB8') {
        mConfig.ElectricNavName = ' ';
      }
      if (mConfig.isNavName == 'TAB0') visited.TAB0 = true
      else if (mConfig.isNavName == 'TAB3' || mConfig.isNavName == 'TAB8') visited.TAB3 = true
      else if (mConfig.isNavName == 'TAB4' || mConfig.isNavName == 'TAB5' || mConfig.isNavName == 'TAB6') visited.TAB4 = true
      else if (mConfig.isNavName == 'TABFAXIAN') visited.TABFAXIAN = true
      else if (mConfig.isNavName == 'TABKEFU') visited.TABKEFU = true
      mConfig.popupNotices()
    }, { immediate: true })
    const copyNetDebugLog = () => {
      copy(getNetLogsText());
    };
    return { mUser, mConfig, mTheme, imgSrc, first, visited, hasNetWorkPerMission, copyNetDebugLog, mountHome };
  }
});
</script>

<style lang="scss" scoped>
.net-debug-btn {
  position: fixed;
  right: 10px;
  bottom: 160px;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 20rpx;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}

.info_bg {
  background-image: linear-gradient(to top, #762cde, #dbe1f0);
}

.orange .info_bg {
  background-image: linear-gradient(to top, #f28c10, #fdefc4);
}
</style>
