<template>
  <nut-tabs v-model:active="isAct" class="w-[100%]" :swipe-threshold="3">
    <nut-tab-pane v-for="items in data" :key="items.SubType">
      <template #title>
        <div class="TypePlayTypeBox w80 h34 f-row f-cc borr5">
          {{ items.Name }}
        </div>
      </template>
      <div :style="{ height: topHeight + `px` }">
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox">
            <div class="fz-12 py-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i
                  class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"
                ></i>
                {{ items.Name }}
              </div>
              <Rebate @update:odd="changeOdd" :max="items.MaxOdd" :SubType="items.SubType" />
            </div>
            <div
              v-for="item in items.PlayCodeOdd"
              class="p-[4rpx]"
              style="width: 16.666667%"
              :key="item.PlayCode"
              @tap="() => updateBaskets(item.PlayCode, tabCode)"
            >
              <MarkSix
                style="width: 100%"
                :name="mName(item.PlayCode)"
                :number="item.Name"
                :odd="item.Odd"
                :is-sel="isBasket(item.PlayCode, tabCode)"
              />
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import MarkSix from '../../components/item/markSix.vue';
import Rebate from '../../components/item/rebate.vue';
import { ref, computed, toRef, type Ref } from 'vue';
import {shengxiao} from "@/pages/lottery/components/result/shengxiao";
import { getBasket } from '../basket';
const topHeight = computed(() => {
  return props.offHeight ? props.offHeight : 0;
});
const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  offHeight: number;
  gameCode: string;
}>();

const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const { yearNum, images, sxKey } = shengxiao();
const isAct = ref(0);
const mName = computed(() => (s: string) => +(s.match(/\d+$/)?.[0] || 0));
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
}

.van-tabs {
  --van-tabs-bottom-bar-color: #fff0;
  --van-tab-font-size: 22rpx;
  --van-tabs-line-height: 72rpx;
  --van-padding-sm: 4rpx 0;
  .TypePlayTypeBox {
    background-color: #fafafa;
    color: rgb(102 102 102);
  }

  :deep(.van-tab--active) {
    .TypePlayTypeBox {
      background-color: var(--theme-color, #0c186c);
      color: rgb(255 255 255);
    }
  }
}
.TAILbox {
  background-color: #f5f5f5;
  color: #000;
  span {
    opacity: 0.7;
  }
  &.isSel {
    color: rgb(255, 255, 255);
    $o: linear-gradient(90deg, var(--theme-color, #0c186c) 0%, rgba(var(--theme-rgb),0.8)100%);
    background-image: linear-gradient(180deg, #40cb83 0%, #01893d 100%);
  }
}
:deep() {
  .van-tabs__nav--line {
    padding-bottom: 0 !important;
    height: unset;
  }
  .van-tabs__wrap {
    height: unset;
  }
}
</style>
