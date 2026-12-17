<template>
  <div class="pb170">
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in mData" :key="child.SubType">
      <div class="fz-12 py-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i class="w-[8rpx] h-[24rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row" style="background-color: var(--theme-color, #0c186c)"> </i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>
      <div v-for="item in child.PlayCodeOdd" class="w-[20%] p-[4rpx]" :key="item.PlayCode">
        <div
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
          class="w-[100%] py-[16rpx] rounded-[12rpx] f-col f-cc"
          :class="isBasket(item.PlayCode, tabCode) ? 'bg-[var(--theme-color,#0c186c)] text-[#fff]' : 'bg-[#eee] text-[#999]'"
        >
          <PK10 :result="[item.Name || 1]" size="64rpx" />
          <span class="fz-16">{{ item.Odd }}</span>
        </div>
        <!-- <PK10 style="width: 100%" :name="item.Name" :odd="item.Odd" :is-sel="isBasket(item.PlayCode, tabCode)" /> -->
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { getBasket } from '../basket';
import Rebate from '../../components/item/rebate.vue';
import PK10 from '../../components/result/PK10.vue';
// import Horse from '../../components/item/horse.vue';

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
    PlayCodeOdd: x.PlayCodeOdd.map((c) => ({
      ...c,
      Name: c.PlayCode.match(/\d+$/)?.[0]
    }))
  }));
  return d;
});
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
</style>
