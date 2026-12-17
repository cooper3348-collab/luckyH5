<template>
  <umy-theme class="home text-[#000] ">
    <electric-head :title="name" />
    <view v-if="showFavoriteTab" class="bg-[#fff] px-[20rpx] pt-[16rpx]">
      <view class="flex items-center justify-center text-[32rpx] leading-[44rpx] text-[#666]">
        <view class="mx-[52rpx] flex flex-col items-center" @tap="changeTab('all')">
          <text :class="activeTab === 'all' ? 'text-[#9231f5] font-[600]' : ''">{{ $t('全部') }}</text>
          <view class="mt-[8rpx] h-[6rpx] w-[52rpx] rounded-[999rpx]"
            :class="activeTab === 'all' ? 'bg-[#9231f5]' : 'bg-transparent'" />
        </view>
        <view class="mx-[52rpx] flex flex-col items-center" @tap="changeTab('fav')">
          <text :class="activeTab === 'fav' ? 'text-[#9231f5] font-[600]' : ''">{{ $t('收藏') }}</text>
          <view class="mt-[8rpx] h-[6rpx] w-[52rpx] rounded-[999rpx]"
            :class="activeTab === 'fav' ? 'bg-[#9231f5]' : 'bg-transparent'" />
        </view>
      </view>
    </view>
    <view class="z-4 bg-[#fff] p-s inset-[-2rpx_0_0_0]"
      :class="showFavoriteTab ? 'p-[12rpx_15rpx_20rpx]' : 'p-[20rpx_15rpx]'">
      <umy-search @search="handleSearch" :placeholder="$t('请输入游戏名称')" :clearable="true" />
    </view>
    <scroll-view :scroll-y="true" id="main_scroll_box" class="h-[calc(var(--layout-nonav-view-h)-180rpx)]"
      @scrolltolower="onReachBottom">
      <other-card :Category="data.ParentCode" :Code="data.Code" :GameName="GameName" :Fav="isFavoriteTab"
        :next="next" />
    </scroll-view>
  </umy-theme>
</template>

<script lang="ts">
// import { imgSrc } from '@/api/axios';
// import { useConfig, useUser } from '@/store';
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app';
import { computed, defineComponent, ref } from 'vue';
import BackPage from './back-page.vue';
import OtherCard from './component/other-card.vue';
import viewHead from './head.vue';
import { useTheme, useUser } from "@/store";
import { electricHead } from "@/pages/view/heads";
import { gameCity } from '@/pages/view/home/game';
export default defineComponent({
  components: { electricHead, viewHead, BackPage, OtherCard },
  setup() {
    const data = ref<any>({});
    const name = ref('');
    const mTheme = useTheme()
    const next = ref(0)
    const activeTab = ref<'all' | 'fav'>('all');
    const { getGameCity } = gameCity();
    onLoad((opt) => {
      console.log('A onLoad')
      // 其他页面守卫依赖 citys.selval，APP 直进此页时尚未初始化
      getGameCity();
      data.value = opt as any;
      name.value = decodeURIComponent(data.value.ShowName)
    });
    onUnload(() => {
      console.log('A onUnload')
    })
    const mUser = useUser();
    onShow(() => {
      console.log('A onShow')
      mUser.apiWallet().then(() => {

      });
    })
    function onReachBottom() {
      next.value = next.value + 1
    }
    const GameName = ref('');

    function handleSearch(val: string) {
      GameName.value = val;
    }

    const showFavoriteTab = computed(() => data.value.Code !== '_SPORT');
    const isFavoriteTab = computed(() => activeTab.value === 'fav');

    function changeTab(tab: 'all' | 'fav') {
      if (activeTab.value === tab) {
        return;
      }
      activeTab.value = tab;
      next.value = 0;
    }

    return {
      activeTab,
      changeTab,
      data,
      GameName,
      handleSearch,
      isFavoriteTab,
      mTheme,
      name,
      next,
      onReachBottom,
      showFavoriteTab
    };
  }
});
</script>

<style lang="scss" scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.2s ease-in;
}

.fade-leave-to {
  opacity: 0;
  scale: 0.85;
  // transform: translateX(-300rpx);
}

.fade-enter-from {
  opacity: 0;
  scale: 1.25;
  // transform: translateX(300rpx);
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  scale: 1; //  transform: translateX(0);
}

.orange .text-\[\#9231f5\] {
  color: #fc5800 !important;
}

.orange .bg-\[\#9231f5\] {
  background-color: #fc5800 !important;
}
</style>
