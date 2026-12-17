<template>
  <view>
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
      <div v-for="item in child.PlayCodeOdd" class="w-[20%] p-[4rpx]" :key="item.PlayCode">
        <ball class="w-[100%] py-[10rpx]" :name="item.Name + ''" :odd="item.Odd"
          :is-sel="isBasket(item.PlayCode, tabCode)" @tap="() => updateBaskets(item.PlayCode, tabCode)" />
      </div>
    </div>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
// import { ItemBall,Rebate } from '..';
import { getBasket } from '../basket';
import Ball from '../../components/item/ball.vue';
import Rebate from '../../components/item/rebate.vue';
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
