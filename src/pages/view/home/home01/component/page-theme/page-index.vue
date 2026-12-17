<template>
  <view class="text-[#000] f-col over h-[var(--layout-view-h)] p-r" :class="mTheme.isElectricFamily ? 'bg-[#f4f6fa] overflow-y-auto scrollBOX' : 'bg-[#eee]'"  @scroll="outerScroll">
    <view class="f-s w-[100%]">
      <umy-swiper class="over p-[15rpx_20rpx_0]" :position="6" :typ="2" height="300rpx" />
    </view>
    <view class="p-[15rpx_20rpx_0] w-[100%]">
      <sign-card />
    </view>

    <view class="f-g h-[100%]">
      <page-game />
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, nextTick, reactive, ref } from 'vue';
import signCard from '../sign-card.vue';
import pageGame from '../page-game.vue';
import { useConfig, useTheme, useUser } from '@/store';
import { onShow } from '@dcloudio/uni-app';
// import { creactPostMessage } from '@/hooks/h5webview';
import { imgSrc } from '@/api/axios';
import { goRoute } from '@/utils/route';
import { t } from '@/i18n';
export default defineComponent({
  components: { signCard, pageGame },
  setup() {
    const mTheme = useTheme();
    return {
      imgSrc,
      mTheme
    };
  }
});
</script>
