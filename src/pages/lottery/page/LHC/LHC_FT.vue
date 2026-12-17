<template>
  <div class="">
    <div class="w-[100%] rounded-[16rpx] p-[18rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in data" :key="child.SubType">
      <div class="fz-12 pt-[8rpx] pb-[16rpx] lh16 f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i
            class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
            style="background-color: var(--theme-color, #0c186c)"
          ></i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>
      <template v-if="child.SubType.includes('FT_T')">
        <div
          v-for="item in child.PlayCodeOdd"
          class="p-[24rpx] w-[100%] f-row j-s-e f-a-c TAILbox rounded-[16rpx] mb-[6rpx]"
          :key="item.PlayCode"
          :class="{ isSel: isBasket(item.PlayCode, tabCode) }"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
        >
          <div class="leftbox f-col">
            <b>{{ item.Name }}</b>
            <span>{{ item.Odd }}</span>
          </div>
          <div class="right f-row f-a-c mt-[-36rpx]">
            <LHC :result="ends(item.PlayCode)" :addIcon="false" />
          </div>
        </div>
      </template>
      <template v-else>
        <div
          v-for="item in child.PlayCodeOdd"
          class="p-[24rpx] w-[100%] f-row j-s-e f-a-c TAILbox rounded-[16rpx] mb-[6rpx]"
          :key="item.PlayCode"
          :class="{ isSel: isBasket(item.PlayCode, tabCode) }"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
        >
          <div class="f-row f-row f-a-c">
            <i class="wh28 mr6" :lottery_sx="images[sxKey(item.PlayCode)]"></i>
            <div class="leftbox f-col">
              <b>{{ item.Name }}</b>
              <span>{{ item.Odd }}</span>
            </div>
          </div>
          <div class="right f-row f-a-c mt-[-36rpx]">
            <LHC :result="results(item.PlayCode)" :addIcon="false" />
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, type Ref, toRef } from 'vue';
// import { ItemResult, Rebate } from '..';
// Result
// Rebate
import { useRoute } from 'vue-router';
import {shengxiao} from "@/pages/lottery/components/result/shengxiao";
import { getBasket } from '../basket';
import Result from '../../components/item/result.vue';
import Rebate from '../../components/item/rebate.vue';
import LHC from '../../components/result/LHC.vue';

const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();

const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const { yearNum, images, sxKey } = shengxiao();

const query = toRef(useRoute(), 'query') as Ref<{ TypCode: string }>;
const changeOdd = (obj: any) => {
  props.data
    .filter((x) => x.SubType == obj.typ)
    .map((item) => {
      item.PlayCodeOdd.map((value) => {
        if (value.OOdd == undefined) {
          value.OOdd = value.Odd;
        }
        value.Odd = accuracyRebate(value.OOdd, value.MaxOdd, obj.value);
      });
    });
};
const ends = computed(() => (str: string) => {
  const g = +(str.match(/\d+$/)?.[0] || -1);
  if (g == -1) {
    return [];
  }
  const data = [g];
  while (data[data.length - 1] < 40) {
    data.push(data[data.length - 1] + 10);
  }
  const temp = data.filter((x) => x);
  return temp.map((x) => {
    if (x < 10) {
      return '0' + x;
    }
    return x;
  });
});

const results = computed(() => (str: string) => {
  const temp = yearNum[sxKey.value(str)];
  return temp.map((x) => {
    if (x < 10) {
      return '0' + x;
    }
    return x;
  });
});
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
  :deep(.fz-15) {
    margin-top: 10rpx;
    margin-bottom: 20rpx;
  }
}
.TAILbox {
  background-color: #f5f5f5;
  color: #000;
  span {
    opacity: 0.7;
  }
  &.isSel {
    color: rgb(255, 255, 255);
    $o: linear-gradient(90deg, var(--theme-color, #0c186c) 0%, rgba(var(--theme-rgb),0.8)100%);
    background-image: linear-gradient(180deg, #40cb83 0%, #01893d 100%);

  }
}
</style>
