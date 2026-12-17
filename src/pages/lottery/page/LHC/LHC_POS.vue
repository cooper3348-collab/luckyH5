<template>
  <div>
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in mData" :key="child.SubType">
      <div class="fz-12 pt-[8rpx] pb-[16rpx] lh16 f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i
            class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
            style="background-color: var(--theme-color, #0c186c)"
          ></i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>
      <template v-if="child.PlayCodeOdd[0].Typ == 'number'">
        <div
          v-for="item in child.PlayCodeOdd"
          class="p-[4rpx]"
          style="width: 16.666667%"
          :key="item.PlayCode"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
        >
          <mark-six style="width: 100%" :is-sel="isBasket(item.PlayCode, tabCode)" :name="+item.Name" :number="item.Name" :odd="item.Odd" />
        </div>
      </template>
      <template v-else>
        <div v-for="item in child.PlayCodeOdd" class="p-[4rpx] w-[50%]" :key="item.PlayCode" @tap="() => updateBaskets(item.PlayCode, tabCode)">
          <Square style="width: 100%" :name="item.Name + ''" :odd="item.Odd" :is-sel="isBasket(item.PlayCode, tabCode)" />
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { getBasket } from '../basket';
import MarkSix from '../../components/item/markSix.vue';
import Square from '../../components/item/square.vue';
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
const mData = computed(() => {
  const d = props.data.map((x) => ({
    ...x,
    PlayCodeOdd: x.PlayCodeOdd.map((c) => {
      const nums = c.PlayCode.match(/\d+$/);
      return {
        ...c,
        Typ: nums ? 'number' : '',
        Name: c.Name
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
