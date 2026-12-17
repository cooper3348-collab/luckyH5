<template>
  <nut-tabs
    v-model="isAct"
    class="w-[100%]"
    style="--nut-tab-pane-padding: 0; --nut-tabs-horizontal-titles-item-min-width: 140rpx"
    :title-gutter="10"
    :ellipsis="false"
    :swipe-threshold="3"
    title-scroll
  >
    <nut-tab-pane v-for="items in data" :key="items.SubType" :title="items.Name">
      <div>
        <div class="f-col p-[16rpx] overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div class="fz-12 py-[28rpx] f-row f-a-c w-[100%] j-s-e">
            <div class="f-row f-a-c">
              <i
                class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                style="background-color: var(--theme-color, #0c186c)"
              ></i>
              <b class="_theme-txt">
                {{ (items.Odds || []).join('-') }}
              </b>
            </div>
            <Rebate @update:odd="changeOdd" :max="items.MaxOdd" :SubType="items.SubType" />
          </div>

          <div
            v-for="item in items.PlayCodeOdd"
            class="p-[24rpx] w-[100%] f-row j-s-e f-a-c TAILbox rounded-[12rpx] mb-[12rpx]"
            :key="item.PlayCode"
            :class="{ isSel: isBasket(item.PlayCode, tabCode) }"
            @tap="() => updateBaskets(item.PlayCode, tabCode)"
          >
            <div class="leftbox f-col">
              <b>{{ item.Name }}</b>
              <span>{{ item.Odd }}</span>
            </div>
            <div class="right f-row f-a-c mt-[-38rpx]">
              <LHC :result="ends(item.PlayCode)" :add-icon="false"></LHC>
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { toRef } from 'vue';
import Rebate from '../../components/item/rebate.vue';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { getBasket } from '../basket';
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

const { accuracyRebate, updateBaskets, isBasket } = getBasket();
const isAct = ref(0);
const query = toRef(useRoute(), 'query') as Ref<{ TypCode: string }>;
//   const mName = computed(() => (s: string) => +(s.match(/\d+$/)?.[0] || 0));
const ends = computed(() => (str: string) => {
  const g = +(str.match(/\d+$/)?.[0] || -1);
  if (g == -1) {
    return [];
  }
  const data = [g];
  while (data[data.length - 1] < 40) {
    data.push(data[data.length - 1] + 10);
  }
  const temp = data.filter((x) => x);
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
// .overy {
//   overflow: hidden auto;-webkit-overflow-scrolling: touch;
//   height: calc(100% - 76rpx);
// }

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
