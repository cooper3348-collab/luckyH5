<template>
  <div class="w-[106rpx] h-[160rpx] f-col f-cc rounded-[16rpx] markSix" :class="[{ isSel }, rgbValue.lottery_rgb.slice(0, 1)]">
<!--    <umy-img class="fz-15 leading-[36rpx] w-[72rpx] h-[72rpx] f-s f-row f-cc" :src="'@/static/lottery/typeicon/'+rgbValue.lottery_rgb" v-bind="rgbValue"></umy-img>-->
    <span
      class="fz-15 leading-[36rpx] w-[72rpx] h-[72rpx] f-s f-row f-cc"
      :style="{
        backgroundImage: `url(${'/static/lottery/typeicon/' + rgbValue.lottery_rgb})`
      }"
      v-bind="rgbValue"
    >
      {{ number }}
    </span>
    <span class="fz-12 mt-[0rpx]" v-show="!!odd">{{ +(odd || 0) }}</span>
  </div>
</template>

<script lang="ts" setup>
import { getImgUrl } from '@/utils/staticimg';
import { computed } from 'vue';
import {imgitemBg} from "@/pages/lottery/components/result";
//getImgUrl('src/static/lottery/typeicon/'
// 引入 China Calendar 库
const props = defineProps<{
  name?: number;
  number?: string | number;
  odd?: string | number;
  isSel?: boolean;
}>();
// getImgUrl('src/static/lottery/typeicon/' + rgbValue)
const rgbValue = computed(() => {
  let R = [1, 2, 7, 8, 12, 13, 18, 19, 23, 24, 29, 30, 34, 35, 40, 45, 46]; //red
  let B = [3, 4, 9, 10, 14, 15, 20, 25, 26, 31, 36, 37, 41, 42, 47, 48]; //blue
  // let G = [5, 6, 11, 16, 17, 21, 22, 27, 28, 32, 33, 38, 39, 43, 44, 49];
  if (!props.name) {
    return { lottery_rgb: '' };
  }
  if (R.indexOf(props.name) > -1) {
    return { lottery_rgb: 'R.png' };
  } else if (B.indexOf(props.name) > -1) {
    return { lottery_rgb: 'B.png' };
  } else {
    return { lottery_rgb: 'G.png' };
  }
});
</script>

<style lang="scss" scoped>
.markSix {
  background-color: #f5f5f5;
  span {
    background-size: 100% 100%;
  }
  &.isSel {
    span:last-of-type {
      color: #fff;
    }
    &.R {
      background-image: linear-gradient(180deg, #ff3347 0%, rgb(190 17 17) 100%);
    }
    &.G {
      background-image: linear-gradient(180deg, #40cb83 0%, #01893d 100%);
    }
    &.B {
      background-image: linear-gradient(180deg, #428aff 0%, #1f4ca4 100%);
    }
  }
}
</style>
