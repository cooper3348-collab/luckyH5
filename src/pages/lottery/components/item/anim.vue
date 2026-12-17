<template>
  <div class="f-row h-[42rpx] p-r" :style="{ width: size || '64rpx' }">
    <div class="p-a" :style="{ width: size || '64rpx', height: size || '64rpx' }">
      <slot></slot>
    </div>
    <div class="p-a" :style="{ width: size || '64rpx', height: size || '64rpx' }">
      <slot></slot>
    </div>
  </div>
</template>

<script lang="ts" setup>
// import { useRoute } from 'vue-router';
import { computed } from 'vue';

defineProps<{ size?: string; anime: (string | number)[] }>();

function signFun(start: number, end: number) {
  const da = [];
  while (end >= start) {
    da.push(start++);
  }
  return da;
}
const animeTyps: { [k in string]: { back: number[]; num: number; len: number } } = {
  SSC: { len: 10, back: signFun(0, 9), num: 5 },
  BTSSC: { len: 10, back: signFun(0, 9), num: 5 },
  PK10: { len: 10, back: signFun(1, 10), num: 10 },
  C11X5: { len: 11, back: signFun(1, 11), num: 5 },
  KLSF: { len: 20, back: signFun(1, 20), num: 8 },
  KC3: { len: 6, back: signFun(1, 6), num: 3 },
  C3D: { len: 10, back: signFun(0, 9), num: 3 },
  LHC: { len: 49, back: signFun(1, 49), num: 7 },
  LUK28: { len: 28, back: signFun(0, 27), num: 3 }
};

// const query = toRef(useRoute(), 'query') as Ref<{ TypCode: string }>;
// function animeFun() {
//   const arrData: number[][] = [];
//   const resultTyps = animeTyps[query.value.TypCode].back;
//   const len = animeTyps[query.value.TypCode].num;
//   for (let index = 0; index < animeTyps[query.value.TypCode].len; index++) {
//     arrData.push((resultTyps || []).sort(() => Math.random() - 0.5));
//   }
//   return { arrData, len };
// }
// const resultVal = computed(() => animeFun());
</script>
