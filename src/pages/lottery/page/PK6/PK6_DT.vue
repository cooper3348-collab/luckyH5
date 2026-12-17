<template>
  <div class="pb170">
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in data" :key="child.SubType">
      <div class="fz-12 py-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i
            class="w-[8rpx] h-[24rpx] py-[28rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
            style="background-color: var(--theme-color, #0c186c)"
          ></i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>
      <div v-for="item in child.PlayCodeOdd" class="w-[50%] p-[4rpx]" :key="item.PlayCode">
        <square
          :name="item.Name + ''"
          class="py-[10rpx]"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
          :odd="item.Odd"
          :is-sel="isBasket(item.PlayCode, tabCode)"
        ></square>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Rebate from '../../components/item/rebate.vue';
import Square from '../../components/item/square.vue';
import { getBasket } from '../basket';
const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();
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
const { updateBaskets, isBasket, accuracyRebate } = getBasket();
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
</style>
