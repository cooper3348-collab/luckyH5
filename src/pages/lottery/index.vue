<template>
  <umy-theme class="lottery text-[#000]">
    <head-back>
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </head-back>
    <view class="w-[100%] h-[var(--layout-nonav-view-h)] p-r over">
      <umy-h5webview src="/static/vue-h5/index.html#/lottery" />
    </view>
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import headBack from '../view/head.vue';
import { goBack } from '@/utils/route';
export default defineComponent({
  components: { headBack },
  setup(props, context) {
    return { goBack };
  }
});
</script>

<style scoped></style>
