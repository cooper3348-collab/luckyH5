<template>
  <view  v-if="code!='descDetail'" class="h-[var(--hy-nav-h)] f-s w-[100%] text-[#000]">
    <view
      class="h-[var(--hy-nav-h)] p-f left-[0] bottom-[0] rounded-[20rpx_20rpx_0_0] pb-[var(--umy-nav-bottom)] w-[100%] f-row f-a-c f-s fz-12 bg-[#fff]"
    >
      <view
        class="text-center flex-1"
        :class="{
          'text-[var(--theme-color)]': code == nav.id
        }"
        v-for="nav in navTabs"
        :key="nav.id"
        @tap="$emit('change', nav)"
      >
        <view class="f-col f-cc">
          <umy-img :src="nav.imgs[code == nav.id ? 1 : 0]" class="w-[42rpx] h-[42rpx]" />
          <span class="fz-12 mt-[7rpx]">
            {{ $t(nav.name) }}
          </span>
        </view>
      </view>
    </view>
    <view class="h-[100%] w-[100%]"></view>
  </view>
</template>

<script setup lang="ts">
import { navTabs } from '../page';
defineProps<{ code: string }>();
</script>

<style lang="scss" scoped></style>
