<template>
  <div>
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[12rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in mData" :key="child.SubType">
      <div class="fz-12 py-[28rpx] leading-[32rpx] f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i class="w-[8rpx] h-[24rpx] rounded-[4rpx] ml-[10rpx] mr-[6rpx] f-row" style="background-color: var(--theme-color, #0c186c)"></i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="getMaxOdd(child.PlayCodeOdd) + ''" :Odd="getMax(child.PlayCodeOdd) + ''" :SubType="child.SubType" />
      </div>
      <div v-for="item in child.PlayCodeOdd" class="w-[20%] p-[4rpx]" :key="item.PlayCode">
        <sum
          style="width: 100%"
          :name="parseInt(item.Name || '0')"
          :number="item.Name"
          :odd="item.Odd"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
          :is-sel="isBasket(item.PlayCode, tabCode)"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
// import marksix from '../../components/item/markSix.vue';
import sum from '../../components/item/sum.vue';
import Rebate from '../../components/item/rebate.vue';

import { getBasket } from '../basket';
const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();

const { updateBaskets, isBasket, accuracyRebate } = getBasket();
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

const getMax = (item: any) => {
  return Math.max(
    ...item.map((child: any) => {
      return parseFloat(child.Odd);
    })
  );
};
const mData = computed(() => {
  const d = props.data.map((x) => ({
    ...x,
    PlayCodeOdd: x.PlayCodeOdd.map((c) => ({
      ...c,
      Name: c.PlayCode.match(/\d+$/)?.[0]
    }))
  }));
  return d;
});
const getMaxOdd = (item: any) => {
  return Math.max(
    ...item.map((child: any) => {
      return parseFloat(child.MaxOdd);
    })
  );
};
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
</style>
