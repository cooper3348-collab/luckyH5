<template>
  <umy-theme class="h5page text-[#000]">
    <view-head>
      <template v-if="backIcon">
        <view class="pr-[10rpx]" @tap="goBack">
          <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
        </view>
      </template>
    </view-head>
    <view class="p-r w-[100%] h-[var(--layout-nonav-view-h)]">
      <umy-h5webview :src="'/static/vue-h5/index.html#' + url" pid="pages/h5page/index"></umy-h5webview>
    </view>
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import viewHead from '../view/head.vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { goReplace } from '@/utils/route';
import { useConfig, useUser } from '@/store';
export default defineComponent({
  components: { viewHead },
  setup(props, context) {
    const url = ref('/');
    const backIcon = ref(false);
    const mConfig = useConfig();
    onLoad((opt: any) => {
      url.value = decodeURIComponent(opt.url);
      backIcon.value = Object.keys(opt).includes('back') || false;
    });
    const mUser = useUser();
    onShow(() => {
      mUser.apiWallet().then(() => {});
    });
    return {
      url,
      backIcon,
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
