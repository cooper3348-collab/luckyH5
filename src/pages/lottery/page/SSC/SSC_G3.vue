<template>
  <nut-tabs v-model="isAct" class="w-[100%]" :swipe-threshold="3" :title-gutter="10" :ellipsis="false"
    style="--nut-tab-pane-padding: 0; --nut-tabs-horizontal-titles-item-min-width: auto" title-scroll swipeable>
    <nut-tab-pane v-for="item in data" :key="item.SubType" class="h-[100%]" :title="item.Name">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_34px)]">
          <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox">
            <div class="fz-14 f-row f-a-c w-[100%] j-s-e" v-if="tabCode.includes('BTSSC')&&mConfig.isBTSSCShortCutConfig">
              <Rebate class="ml-auto" @update:odd="changeOdd" :max="getMaxOdd(item.PlayCodeOdd) + ''"
                :Odd="getMax(item.PlayCodeOdd) + ''" :SubType="item.SubType" />
            </div>
            <div class="fz-14 w-[100%] f-row f-a-c w-[100%] j-s-e mb-[20rpx]">
              <div class="f-row f-a-c">
                <i class="w-[8rpx] h-[28rpx] pt-[12rpx] pb-[12rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"></i>
                {{ item.Name }}
                <b style="color: var(--theme-color, #0c186c)" class="ml-[8rpx]">
                  {{ $t('赔率:') + item.Odd }}
                </b>
              </div>
               <ShortCut v-if="tabCode.includes('BTSSC')&&mConfig.isBTSSCShortCutConfig" :Odd="item.PlayCodeOdd" :SubType="tabCode" />
              <Rebate @update:odd="changeOdd" :max="getMaxOdd(item.PlayCodeOdd) + ''"
                :Odd="getMax(item.PlayCodeOdd) + ''" :SubType="item.SubType" v-else/>
            </div>
            <div v-for="it in item.PlayCodeOdd" class="p-[4rpx]" :style="{ width: '20%' }" :key="it.PlayCode">
              <ball style="width: 100%" :name="mName(it.PlayCode)" :odd="it.Odd" class="py-[10rpx]" :show-odd="false"
                :isSel="isBasket(it.PlayCode, tabCode)" @tap="() => updateBaskets(it.PlayCode, tabCode)" />
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
// import {ItemBall, Rebate, ShortCut} from '..';
import { computed, ref } from 'vue';
import { getBasket } from '../basket';
import Ball from '../../components/item/ball.vue';
import Rebate from '../../components/item/rebate.vue';
import ShortCut from '../../components/item/btssc_shortcut.vue';
import {useConfig} from "@/store";
const mConfig = useConfig();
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
const getMax = (item: any) => {
  return Math.max(
    ...item.map((child: any) => {
      return parseFloat(child.Odd);
    })
  );
};
const getMaxOdd = (item: any) => {
  return Math.max(
    ...item.map((child: any) => {
      return parseFloat(child.MaxOdd);
    })
  );
};
const mName = computed(() => (s: string) => +(s.match(/\d+$/)?.[0] || 0));
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
</style>
