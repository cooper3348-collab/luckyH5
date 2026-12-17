<template>
  <div>
    <div class="w-[100%] rounded-[16rpx] p-[16rpx] f-row f-w mb-[12rpx] bsall bsbox" v-for="child in mData"
      :key="child.SubType">
      <div class="f-row f-a-c w-[100%] j-s-e mb-[10rpx]">
        <div class="f-row f-a-c fz-14 h-[100%]">
          <div class="w-[6rpx] h-[24rpx] f-row f-cc mr-[6rpx] rounded-[10rpx]"
            style="background-color: var(--theme-color, #0c186c)"></div>
          {{ child.Name }}
        </div>

        <Rebate @update:odd="changeOdd" :max="getMaxOdd(child.PlayCodeOdd) + ''" :Odd="getMax(child.PlayCodeOdd) + ''"
          :SubType="child.SubType" />
      </div>
      <div v-for="item in child.PlayCodeOdd"
        :class="['SSC_DT'].find((x) => child.SubType.includes(x)) ? 'w-[33.3%]' : 'w-[50%]'" class="p-[4rpx]"
        :key="item.PlayCode">
        <square class="w-[100%] py-[10rpx]" :name="item.Name + ''" :odd="item.Odd"
          :is-sel="isBasket(item.PlayCode, tabCode)" @tap="() => updateBaskets(item.PlayCode, tabCode)" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
// import { ItemSquare, Rebate } from '../../components/item';
import { getBasket } from '../basket';
import Square from '../../components/item/square.vue';
import Rebate from '../../components/item/rebate.vue';
// import Rebate from '../../components/item/rebate.vue';

const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();
const mData = computed(() => props.data.filter((x) => x.PlayCodeOdd.length));
const changeOdd = (obj: any) => {
  mData.value
    .filter((x: { SubType: any }) => x.SubType == obj.typ)
    .map((item: { PlayCodeOdd: any[] }) => {
      item.PlayCodeOdd.map((value: { OOdd: number | undefined; Odd: number; MaxOdd: number }) => {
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
const { updateBaskets, isBasket, accuracyRebate, baskets } = getBasket();
</script>

<style lang="scss" scoped></style>
