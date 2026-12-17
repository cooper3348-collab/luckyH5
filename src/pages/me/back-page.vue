<template>
  <scroll-view scroll-y class="w-[100%] p-r h-[var(--layout-nonav-view-h)]">
    <view
      v-show="title"
      class="h-[115rpx] p-r w-[100%] bg-[#f1f1f1]"
      :class="[typeof offsetTop == 'undefined' ? 'p-r' : 'p-f left-[0]']"
      :style="{
        top: offsetTop
      }"
    >
      <view class="p-r z-0 f-row f-cc h-[100%] fz-16 font-[600]">
        {{ title }}
      </view>
      <view class="p-a inset-[0_0_0_0] px-[20rpx] f-row f-a-c j-s-e h-[100%] z-1 w-[100%]">
        <view>
          <slot name="left">
            <!-- <nut-icon name="rect-left" @tap="goBack"></nut-icon> -->
            <uni-icons v-if="leftBack" type="arrow-left" @tap="goBack" size="46rpx"></uni-icons>
          </slot>
        </view>
        <view>
          <slot name="right"> </slot>
        </view>
      </view>
    </view>
    <view class="min-h-[100%]" :class="classMain">
      <slot></slot>
    </view>
  </scroll-view>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { goReplace } from '@/utils/route';
import { useConfig } from '@/store';

export default defineComponent({
  props: {
    offsetTop: { type: String as PropType<`${string}rpx`> },
    title: String,
    leftBack: { type: Boolean, default: true },
    classMain: { type: String, default: 'bg-[#fff]' }
  },
  setup() {
    function goBack() {
      uni.navigateBack();
    }
    return {
      goBack
    };
  }
});
</script>

<style lang="scss" scoped></style>
