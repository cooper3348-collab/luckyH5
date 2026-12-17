<template>
  <nut-tabs
    v-model="isAct"
    class="w-[100%]"
    :swipe-threshold="3"
    :title-gutter="10"
    :ellipsis="false"
    style="--nut-tab-pane-padding: 0; --nut-tabs-horizontal-titles-item-min-width: auto"
    title-scroll

  >
    <nut-tab-pane v-for="items in data" :title="items.Name" :key="items.SubType">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div class="w-[100%] rounded-[16rpx] p-[16rpx] pt-[16rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox">
            <div class="fz-12 pt-[8rpx] pb-[16rpx] lh16 f-row f-a-c w-[100%] j-s-e">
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
              class="p-[24rpx] w-[100%] f-row j-s-e f-a-c TAILbox rounded-[12rpx] mb-[6rpx]"
              :key="item.PlayCode"
              :class="{ isSel: isBasket(item.PlayCode, tabCode) }"
              @tap="() => updateBaskets(item.PlayCode, tabCode)"
            >
              <div class="f-row f-row f-a-c">
                <i class="wh28 mr6" :lottery_sx="images[sxKey(item.PlayCode)]"></i>
                <div class="leftbox f-col">
                  <b>{{ item.Name }}</b>
                  <span>{{ item.Odd }}</span>
                </div>
              </div>
              <div class="right f-row f-a-c mt-[-36rpx]">
                <LHC :result="results(item.PlayCode)" :add-icon="false"></LHC>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { ref, computed, toRef, type Ref } from 'vue';
import {shengxiao} from "@/pages/lottery/components/result/shengxiao";
import { useRoute } from 'vue-router';
import { getBasket } from '../basket';
import Rebate from '../../components/item/rebate.vue';
import LHC from '../../components/result/LHC.vue';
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
const query = toRef(useRoute(), 'query') as Ref<{ TypCode: string }>;
const isAct = ref(0);
const results = computed(() => (str: string) => {
  const temp = yearNum[sxKey.value(str)];
  return temp.map((x) => {
    if (x < 10) {
      return '0' + x;
    }
    return x;
  });
});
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
