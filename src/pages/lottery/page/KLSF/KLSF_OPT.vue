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
            <div class="fz-12 py-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i class="w-[8rpx] h-[24rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row" style="background-color: var(--theme-color, #0c186c)"></i>
                {{ item.Name }}
                <b style="color: var(--theme-color, #0c186c)" class="ml-[18rpx]">
                  {{ $t('赔率:') + item.Odd }}
                </b>
              </div>
              <Rebate @update:odd="changeOdd" :max="item.MaxOdd" :SubType="item.SubType" />
            </div>
            <div v-for="it in item.PlayCodeOdd" class="p-[4rpx] w-[20%]" :key="it.PlayCode" @tap="() => updateBaskets(it.PlayCode, tabCode)">
              <ball
                style="width: 100%"
                :name="mName(it.PlayCode)"
                :is-sel="isBasket(it.PlayCode, tabCode)"
                class="py-[10rpx]"
                :odd="it.Odd"
                :show-odd="false"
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
import Rebate from '../../components/item/rebate.vue';
import Ball from '../../components/item/ball.vue';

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
const isAct = ref(0);
const mName = computed(() => (s: string) => +(s.match(/\d+$/)?.[0] || 0));
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}

.tabh100 {
  height: calc(100vh - 320rpx);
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

  :deep(.van-tabs__content) {
    height: calc(100% - 124rpx);
    overflow: hidden auto;
    -webkit-overflow-scrolling: touch;
  }
}

:deep() {
  .van-field__control {
    height: 800rpx;
  }

  .van-tabs__nav--line {
    padding-bottom: 0 !important;
    height: unset;
  }

  .van-tabs__wrap {
    height: unset;
  }
}
</style>
