<template>
  <div>
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in mData" :key="child.SubType">
      <div class="fz-12 py-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i class="w-[6rpx] h-[24rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row" style="background-color: var(--theme-color, #0c186c)"></i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>
      <template v-if="typeof child.PlayCodeOdd[0].Name == 'number'">
        <div v-for="item in child.PlayCodeOdd" class="w-[20%] p-[4rpx]" :key="item.PlayCode" @tap="() => updateBaskets(item.PlayCode, tabCode)">
          <ball :is-sel="isBasket(item.PlayCode, tabCode)" style="width: 100%; padding: 10rpx 6rpx" :name="item.Name + ''" :odd="item.Odd" />
        </div>
      </template>
      <template v-else>
        <div v-for="item in child.PlayCodeOdd" class="w-[50%] p-[4rpx]" :key="item.PlayCode" @tap="() => updateBaskets(item.PlayCode, tabCode)">
          <square style="width: 100%" :name="item.Name + ''" class="py-[6rpx_10rpx]" :odd="item.Odd" :is-sel="isBasket(item.PlayCode, tabCode)" />
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
// import { ItemBall, ItemSquare, Rebate } from '../index.ts';
import { getBasket } from '../basket.ts';
import Rebate from '../../components/item/rebate.vue';
import Square from '../../components/item/square.vue';
import Ball from '../../components/item/ball.vue';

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
const mData = computed(() => {
  const d = props.data.map((x) => ({
    ...x,
    PlayCodeOdd: x.PlayCodeOdd.map((c) => {
      const nums = c.PlayCode.match(/\d+$/);
      return {
        ...c,
        Name: nums ? +nums[0] : c.Name
      };
    })
  }));

  return d;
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
</style>
