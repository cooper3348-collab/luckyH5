<template>
  <div class="pb170">
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in mData" :key="child.SubType">
      <div class="fz-12 py-[28rpx] f-row f-a-c lh17 w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <div class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]" style="background-color: var(--theme-color, #0c186c)"></div>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="getMaxOdd(child.PlayCodeOdd) + ''" :Odd="getMax(child.PlayCodeOdd) + ''" :SubType="child.SubType" />
      </div>
      <div
        v-for="item in child.PlayCodeOdd"
        class="p-[4rpx]"
        :style="{ width: Math.floor(100 / child.PlayCodeOdd.length) + '%' }"
        :key="item.PlayCode"
      >
        <square
          style="width: 100%"
          :name="item.Name + ''"
          :odd="item.Odd"
          class="py-[10rpx]"
          :is-sel="isBasket(item.PlayCode, tabCode)"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { getBasket } from '../basket';
import Square from '../../components/item/square.vue';
import Rebate from '../../components/item/rebate.vue';

const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();
const mData = computed(() => props.data.filter((x) => x.PlayCodeOdd.length));
const changeOdd = (obj: any) => {
  mData.value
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
const getMaxOdd = (item: any) => {
  return Math.max(
    ...item.map((child: any) => {
      return parseFloat(child.MaxOdd);
    })
  );
};
const { updateBaskets, isBasket, accuracyRebate } = getBasket();
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
</style>
