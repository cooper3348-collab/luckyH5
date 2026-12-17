<template>
  <div class="f-col f-cc rounded-[20rpx] ball f-col f-cc" :class="{ isSel, bsall: isSel }">
    <slot>
      <view class="f-row f-cc f-s" :class="small ? 'w-[60rpx] h-[60rpx]' : 'w-[100rpx] h-[100rpx]'">
        <umy-img
          :class="small ? 'w-[58rpx] h-[58rpx]' : 'w-[88rpx] h-[88rpx]'"
          class="p-a"
          :src="isSel ? '/static/lottery/typeicon/item_1.png' : '/static/lottery/typeicon/item_0.png'"
        />
        <span class="fz-14 f-row f-cc f-s z-2 p-r">
          {{ name }}
        </span>
      </view>
    </slot>
    <span class="fz-14 mt5 leading-[36rpx] f-s" v-show="showOdd">{{ odd || 0 }}</span>
  </div>
</template>

<script lang="ts" setup>
import { t } from '@/i18n';

withDefaults(
  defineProps<{
    name?: string | number;
    odd?: string | number;
    isSel?: boolean;
    showOdd?: boolean;
    small?: boolean;
  }>(),
  {
    name: t('数'),
    odd: '23.3422',
    isSel: false,
    showOdd: true,
    small: false
  }
);
</script>

<style lang="scss" scoped>
.ball {
  background-color: #f5f5f5;

  span {
    color: #000;

    &:last-of-type {
      color: #9e9e9e;
    }
  }
  &.isSel {
    background-color: #efefef;
  }
}
</style>
