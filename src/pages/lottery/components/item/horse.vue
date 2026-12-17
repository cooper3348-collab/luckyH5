<template>
  <div class="w69 h68 f-col f-cc borr10 f-col f-cc horse" :class="{ isSel, bsall: isSel }">
    <slot>
      <span class="fz-12 w-[72rpx] h-[72rpx] f-row f-cc" :lottery_item="Num.imgbg">
        {{ Num.num }}
      </span>
    </slot>
    <span class="fz-12 mt-[8rpx]">{{ +odd || 0 }}</span>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { t } from '@/i18n';

const props = withDefaults(
  defineProps<{
    name?: number | string;
    odd?: string | number;
    isSel?: boolean;
  }>(),
  {
    name: t('数'),
    odd: '23.3422',
    isSel: false
  }
);
const Num = computed(() => {
  const num = +props.name || 1;
  return {
    num: num > 9 ? num : '0' + num,
    imgbg: 'item_' + (num + 5) + '.png'
  };
});
</script>

<style lang="scss" scoped>
.horse {
  background-color: #f5f5f5;
  span {
    &:first-of-type {
      font-weight: 600;
      color: #fff;
    }
    &:last-of-type {
      color: #888;
    }
  }
  &.isSel {
    span {
      &:last-of-type {
        color: #fff;
      }
    }
    background-image: linear-gradient(90deg, var(--theme-color, #0c186c) 0%, rgba(var(--theme-rgb), 0.8) 100%);
  }
}
</style>
