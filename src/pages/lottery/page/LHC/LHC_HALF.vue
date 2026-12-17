<template>
  <div>
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in data" :key="child.SubType">
      <div class="fz-12 pt-[8rpx] pb-[16rpx] leading-[32rpx] f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i
            class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
            style="background-color: var(--theme-color, #0c186c)"
          ></i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>
      <div
        v-for="item in child.PlayCodeOdd"
        class="p-[4rpx] w-[50%]"
        :class="child.PlayCodeOdd.length <= 4 ? 'w-[100%]' : 'w-[50%]'"
        :key="item.PlayCode"
        @tap="() => updateBaskets(item.PlayCode, tabCode)"
      >
        <square :is-sel="isBasket(item.PlayCode, tabCode)" style="width: 100%" :name="item.Name + ''" :odd="item.Odd" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
// import { ItemSquare, Rebate } from '..';
import Rebate from '../../components/item/rebate.vue';
import Square from '../../components/item/square.vue';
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
