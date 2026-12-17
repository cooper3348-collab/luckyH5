<template>
  <div class="pb170">
    <div
      class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row j-s-e f-w mb-[28rpx] bsall bsbox"
      v-for="child in mData"
      :key="child.SubType"
    >
      <div class="fz-12 py-[28rpx] f-row f-a-c lh17 w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <div class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]" style="background-color: var(--theme-color, #0c186c)"></div>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>
      <template v-if="typeof child.PlayCodeOdd[0].Name == 'number'">
        <div v-for="item in child.PlayCodeOdd" @tap="() => updateBaskets(item.PlayCode, tabCode)" class="w-[16%]" :key="item.PlayCode">
          <dice style="width: 100%" :is-sel="isBasket(item.PlayCode, tabCode)" :name="item.Name" :odd="item.Odd" />
        </div>
      </template>
      <template v-else>
        <div v-for="item in child.PlayCodeOdd" @tap="() => updateBaskets(item.PlayCode, tabCode)" class="w-[50%] p-[4rpx]" :key="item.PlayCode">
          <square class="py-[10rpx]" :is-sel="isBasket(item.PlayCode, tabCode)" style="width: 100%" :name="item.Name + ''" :odd="item.Odd" />
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { getBasket } from '../basket';
import Rebate from '../../components/item/rebate.vue';
import Dice from '../../components/item/dice.vue';
import Square from '../../components/item/square.vue';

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
}
</style>
