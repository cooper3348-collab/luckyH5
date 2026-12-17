<template>
  <nut-tabs v-model="isAct" class="w-[100%]" :swipe-threshold="3" style="--nut-tab-pane-padding: 0">
    <nut-tab-pane v-for="item in data" :key="item.SubType" :title="item.Name">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox">
            <div class="fz-12 pt-[8rpx] pb-[16rpx] lh16 f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i
                  class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"
                ></i>
                {{ $t('两面') }}
              </div>
              <Rebate @update:odd="changeOdd" :max="item.MaxOdd" :SubType="item.SubType" />
            </div>

            <div
              v-for="(it, idx) in item.PlayCodeOdd"
              class="p-[4rpx]"
              :class="item.PlayCodeOdd.length - idx < 4 ? 'w-[100%]' : 'w-[50%]'"
              :key="it.PlayCode"
              @tap="() => updateBaskets(it.PlayCode, tabCode)"
            >
              <square class="py-[10rpx]" style="width: 100%" :is-sel="isBasket(it.PlayCode, tabCode)" :name="it.Name + ''" :odd="it.Odd" />
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { ref } from 'vue';
import { getBasket } from '../basket';
import Square from '../../components/item/square.vue';
import Rebate from '../../components/item/rebate.vue';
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
