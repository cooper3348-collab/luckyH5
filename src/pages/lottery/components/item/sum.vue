<template>
  <div class="w-[106rpx] h-[160rpx] f-col f-cc rounded-[16rpx] sum" :class="[{ isSel }, rgbValue.split('.')[0]]">
    <span
      class="fz-15 leading-[36rpx] h-[72rpx] w-[72rpx] f-s f-row f-cc number"
      :style="{ backgroundImage: `url(${getImgUrl('src/static/lottery/typeicon/' + rgbValue)})` }"
    >
      {{ number }}
    </span>
    <span class="fz-12 mt-[8rpx]" v-show="!!odd">{{ +odd || 0 }}</span>
  </div>
</template>

<script lang="ts" setup>
import { getImgUrl } from '@/utils/staticimg';
import { computed } from 'vue';

// 引入 China Calendar 库
const props = defineProps<{
  name: number;
  number?: string | number;
  odd?: string | number;
  isSel?: boolean;
}>();
const rgbValue = computed(() => {
  const R = [3, 6, 9, 12, 15, 18, 21, 24]; // red
  const B = [2, 5, 8, 11, 17, 20, 23, 26]; // blue
  const G = [1, 4, 7, 10, 16, 19, 22, 25]; // green
  if (props.name + '' == '') {
    return { lottery_rgb: '' };
  }

  if (R.includes(props.name)) return 'item_23.png';
  if (B.includes(props.name)) return 'item_1.png';
  if (G.includes(props.name)) return 'item_22.png';
  return 'item_0.png'; // 默认值
});
</script>

<style lang="scss" scoped>
.sum {
  background-color: #f5f5f5;
  .number {
    background-size: 100% 100%;
  }
  &.item_22 {
    .number {
      color: #499557;
    }
  }
  &.item_23 {
    .number {
      color: #b64c48;
    }
  }
  &.item_1 {
    .number {
      color: #48639b;
    }
  }
  &.isSel {
    &:not(.item_0) {
      span:last-of-type {
        color: #fff;
      }
    }
    &.item_23 {
      background-image: linear-gradient(180deg, #ff3347 0%, rgb(190 17 17) 100%);
    }
    &.item_0 {
      box-shadow: 2px 2px 6px 0 rgba(0, 0, 0, 0.1), -1px -1px 3px 0 rgba(0, 0, 0, 0.05);
      color: #9e9e9e !important;
      background-color: white;
    }

    &.item_22 {
      background-image: linear-gradient(180deg, #40cb83 0%, #01893d 100%);
    }
    &.item_1 {
      background-image: linear-gradient(180deg, #428aff 0%, #1f4ca4 100%);
    }
  }
}
</style>
