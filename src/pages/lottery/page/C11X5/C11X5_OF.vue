<template>
  <div class="">
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in mData" :key="child.SubType">
      <div class="fz-12 py-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i class="w-[8rpx] h-[24rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row" style="background-color: var(--theme-color, #0c186c)"></i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :Odd="getMax(child.PlayCodeOdd) + ''" :SubType="child.SubType" />
      </div>
      <div v-for="item in child.PlayCodeOdd" class="w-[20%] p-[4rpx]" :key="item.PlayCode">
        <Ball
          v-if="typeof item.Name == 'number'"
          style="width: 100%"
          :name="item.Name + ''"
          :odd="item.Odd"
          :is-sel="isBasket(item.PlayCode, tabCode)"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
        />
        <Square
          v-else
          style="width: 100%; height: 100%"
          :name="item.Name"
          :odd="item.Odd"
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
import Ball from '../../components/item/ball.vue';
import Rebate from '../../components/item/rebate.vue';
const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();
const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const getMax = (item: any) => {
  return Math.max(
    ...item.map((child: any) => {
      return parseFloat(child.Odd);
    })
  );
};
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
  console.log(d);

  return d;
});
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
  :deep(.fz-15) {
    margin-top: 5px;
    margin-bottom: 10px;
  }
}

._theme-txt {
  color: var(--theme-color);
}
</style>
