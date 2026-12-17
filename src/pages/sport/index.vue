<template>
  <umy-theme class="lottery text-[#000]">
    <head-back :show-close="true">
      <template #logo>
        <view class="pr-[10rpx]" @tap="goBack">
          <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
        </view>
      </template>

    </head-back>
    <view class="w-[100%] h-[var(--layout-nonav-view-h)] p-r over">
      <Home />
    </view>
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import headBack from '../view/head.vue';
import Home from './game.vue';
import { goBack } from '@/utils/route';
export default defineComponent({
  components: { headBack, Home },
  setup(props, context) {
    return {
      goBack
    };
  }
});
</script>

<style scoped></style>
