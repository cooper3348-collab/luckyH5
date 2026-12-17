<template>
  <div class="w-[138rpx] h-[136rpx] f-col f-cc rounded-[12rpx] f-col f-cc dice" :class="{ isSel, bsall: isSel }">
    <slot>
      <KC3 :result="[name]" size="72rpx" />
    </slot>
    <span class="fz-12 mt-[8rpx]" v-show="showOdd">{{ +odd || 0 }}</span>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { t } from '@/i18n';
import KC3 from '../result/KC3.vue';

const props = withDefaults(
  defineProps<{
    name?: number | string;
    odd?: string | number;
    isSel?: boolean;
    showOdd?: boolean;
  }>(),
  {
    name: t('数'),
    odd: '23.3422',
    isSel: false,
    showOdd: true
  }
);
const Num = computed(() => {
  const num = +props.name || 1;
  return {
    imgbg: 'item_' + (num + 15) + '.png'
  };
});
</script>

<style lang="scss" scoped>
.dice {
  background-color: #f5f5f5;
  span {
    &:last-of-type {
      color: #888;
    }
  }
  &.isSel {
    background-color: var(--theme-color, #0c186c);
    span {
      color: #000;
      //   &:first-of-type {
      //     border-radius: 20rpx;
      //     border: 2rpx solid var(--theme-color, #0c186c);
      //   }
    }
  }
}
</style>
