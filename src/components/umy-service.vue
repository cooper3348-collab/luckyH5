<template>
  <view class="w-[94rpx] absolute right-[0rpx] bottom-[202rpx]">
    <nut-drag direction="y" :boundary="safeAreaInsets">
      <slot>
        <umy-img class="w-[100%]" src="/src/static/home/img/home_service.png" @tap.stop="goService" />
      </slot>
    </nut-drag>
  </view>
</template>

<script lang="ts">
import { useUser } from '@/store';
import { defineComponent } from 'vue';

export default defineComponent({
  setup(props, context) {
    const sysInfo = uni.getSystemInfoSync();
    const safeAreaInsets = sysInfo.safeAreaInsets || { top: 0, right: 0, bottom: 0, left: 0 };
    safeAreaInsets.top += (92 * sysInfo.screenWidth) / 750;
    safeAreaInsets.bottom += (104 * sysInfo.screenWidth) / 750;
    return {
      safeAreaInsets,
      goService: () => {
        const mUser = useUser();
        mUser.showService = true;
      }
    };
  }
});
</script>

<style scoped></style>
