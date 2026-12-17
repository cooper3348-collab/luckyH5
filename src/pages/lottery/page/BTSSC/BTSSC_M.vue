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
    <nut-tab-pane v-for="(item, Code) in mGroups" :key="Code" :pane-key="Code" :title="item.Name">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_34px)]">
          <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox">
            <div class="fz-12 pt-[28rpx] reading-[32rpx] f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx]">
                  {{ $t('赔率:') + item.Odd }}
                </b>
              </div>
              <Rebate @update:odd="changeOdd" :Odd="item.Odd" :max="item.MaxOdd" :SubType="item.SubType" />
            </div>
            <div class="fz-12 pt-[20rpx] pb-[28rpx] reading-[32rpx] f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i
                  class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"
                ></i>
                {{ item.Name }}
              </div>
              <ShortCut :Odd="item.PlayCodeOdd" :SubType="tabCode" />
            </div>

            <div v-for="it in item.PlayCodeOdd" class="p-[8rpx_4rpx] w-[20%]" :key="it.PlayCode">
              <ball
                style="width: 100%"
                :name="it.Name + ''"
                @tap="() => updateBaskets(it.PlayCode, tabCode)"
                :show-odd="false"
                :is-sel="isBasket(it.PlayCode, tabCode)"
              ></ball>
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import { t } from '@/i18n';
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
const isAct = ref('');
watch(
  () => props.data,
  () => {
    isAct.value = props.data[0].SubType;
  },
  { immediate: true }
);

// const mData = computed(() => props.data.filter((x) => x.PlayCodeOdd.length));
const { updateBaskets, isBasket, accuracyRebate } = getBasket();

const mGroups = computed(() => {
  const group = {} as { [k in string]: any };
  props.data.map((data) => {
    group[data.SubType] = {
      ...data
    };
  });
  return group;
});
const changeOdd = (obj: any) => {
  props.data
    .filter((x) => x.SubType == obj.typ)
    .map((item) => {
      if (item.OOdd == undefined) {
        item.OOdd = item.Odd;
      }
      item.Odd = accuracyRebate(parseFloat(item.OOdd), parseFloat(item.MaxOdd), obj.value) + '';
    });
};
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
.TypePlayTypeBox {
  background-color: rgb(245, 245, 245);
  border-radius: 8px;
  font-family: 'PingFang SC Medium', sans-serif;
  font-size: 15px;
  color: rgb(51, 51, 51);
  text-align: center;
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
