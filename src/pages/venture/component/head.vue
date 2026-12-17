<template>
  <view class="h-[var(--layout-head-h)] f-s w-[100%] text-[#000]">
    <view class="h-[var(--layout-head-h)] bg-[#fff] p-f top-[var(--umy-bar-top)] w-[100%] f-row f-a-c f-s"
      :style="index ? { 'z-index': index } : {}">
      <view class="head_left h-[100%]">
        <slot name="left">
          <view @tap="$emit('left-click')" class="ml-[26rpx] h-[100%] text-[#888] f-row f-cc fz-16">
            {{ $t('退出') }}
          </view>
        </slot>
      </view>
      <view
        :class="['head_center p-a w-[100%] title text-[#121b34] fz-18 text-center z-[10] pointer-events-none', { 'vip-title': navCode === 'vip' }]">
        <slot>{{ title || '标题' }}</slot>
      </view>
      <view class="head_right h-[100%] f-a-c content-center ml-[auto] mr-[26rpx] title fz-14 text-[#404565]">
        <slot name="right">

        </slot>
      </view>
    </view>
    <view class="h-[100%] w-[100%]"></view>
  </view>
</template>
<script setup lang="ts">
defineProps<{
  title?: string;
  index?: number;
  navCode?: string;
}>();
</script>

<style lang="scss" scoped>
// .s{
//     box-shadow: ;
// }
.title {
  font-family: SourceHanSansSC；
}

.orange .text-\[\#121b34\] {
  color: #31231F !important;
}

.orange .text-\[\#121b34\].vip-title {
  color: #4e3629 !important;
}

.orange .text-\[\#888\] {
  color: #3F4451 !important;
}
</style>
