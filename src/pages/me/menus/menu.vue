<template>
  <umy-theme class="text-[#000]">
    <view-head>
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </view-head>
    <scroll-view scroll-y class="p-r w-[100%] h-[var(--layout-nonav-view-h)]">
      <div v-if="title" class="h-[94rpx] f-row f-cc bg-[#eee]">{{ title }}</div>
      <component :is="domName" />
      <div
        @tap="scrollTop = 0"
        style="box-shadow: 0px 4rpx 8rpx #6666"
        class="p-f bottom-[180rpx] right-[30rpx] w-[60rpx] h-[60rpx] f-row f-cc rounded-[6rpx] bg-[#fffa]"
        v-if="scrollTop > 100"
      >
        <nut-icon name="top" />
      </div>
    </scroll-view>
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent, provide, ref } from 'vue';
import viewHead from '@/pages/view/head.vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { menuDom } from '..';
import { useConfig } from '@/store';

export default defineComponent({
  components: { viewHead, ...menuDom },
  setup(props, context) {
    const domName = ref('err');
    const title = ref('');
    provide('menuTitle', title);
    const scrollTop = ref(0);
    onLoad((opting: any) => {
      if (opting.name) {
        domName.value = opting.name;
        title.value = opting.title;
      }
    });
    const mTs = useConfig();
    onShow(() => {
      mTs.apiCurrencyList();
    });
    return {
      title,
      domName,
      scrollTop,
      goBack() {
        //强制关闭本页
        uni.navigateBack();
        // #ifdef APP
        // uni.reLaunch({ url: '/pages/view/index?nav='+mConfig.isNavName });
        // #endif
        // #ifdef H5
        // uni.redirectTo({ url: '/pages/view/index?nav='+mConfig.isNavName });
        // #endif
      }
    };
  }
});
</script>

<style scoped></style>
