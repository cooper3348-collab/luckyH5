<template>
  <nut-tabs
    v-model="isAct"
    class="w-[100%]"
    :swipe-threshold="3"
    :title-gutter="10"
    :ellipsis="false"
    style="--nut-tab-pane-padding: 0; --nut-tabs-horizontal-titles-item-min-width: auto"
    title-scroll
    swipeable
  >
    <nut-tab-pane v-for="item in data" :key="item.SubType" :title="item.Name">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox">
            <Rebate class="mr8 ml-auto" @update:odd="changeOdd" :max="item.MaxOdd" :Odd="item.Odd" :SubType="item.SubType" />
            <div class="fz-12 pb-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i
                  class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"
                ></i>
                <b class="ml-[4rpx] _theme-txt">
                  {{ $t('赔率:') + item.Odd }}
                </b>
              </div>
              <ShortCut :Odd="item.PlayCodeOdd" :SubType="tabCode" />
            </div>
            <div v-for="it in item.PlayCodeOdd" class="p-[4rpx]" :style="{ width: '20%' }" :key="it.PlayCode">
              <Ball
                style="width: 100%"
                :name="mName(it.PlayCode)"
                :odd="it.Odd"
                class="py-[10rpx]"
                :show-odd="false"
                :isSel="isBasket(it.PlayCode, tabCode)"
                @tap="() => updateBaskets(it.PlayCode, tabCode)"
              />
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { getBasket } from '../basket';
import Ball from '../../components/item/ball.vue';
import Rebate from '../../components/item/rebate.vue';
import ShortCut from '../../components/item/btssc_shortcut.vue';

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
const isAct = ref(0);

//C11X5_GROUP_FIRST_TWOS
const changeOdd = (obj: any) => {
  props.data
    .filter((x) => x.SubType == obj.typ)
    .map((item) => {
      if (item.OOdd == undefined) {
        item.OOdd = item.Odd;
      }
      item.Odd = accuracyRebate(parseFloat(item.OOdd), parseFloat(item.MaxOdd), obj.value) + '';
      item.PlayCodeOdd.map((value) => {
        if (value.OOdd == undefined) {
          value.OOdd = value.Odd;
        }
        value.Odd = accuracyRebate(value.OOdd, value.MaxOdd, obj.value);
      });
    });
};
const mName = computed(() => (s: string) => +(s.match(/\d+$/)?.[0] || 0));
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
.tabh100 {
  height: calc(100vh - 360rpx);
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
._theme-txt {
  color: var(--theme-color);
}
</style>
