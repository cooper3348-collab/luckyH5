<template>
  <nut-tabs v-model="isAct" class="w-[100%]" style="--nut-tab-pane-padding: 0" :swipe-threshold="3">
    <nut-tab-pane v-for="item in data" :key="item.SubType" :title="item.Name">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div
            class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox"
            v-for="child in mData(item.PlayCodeOdd)"
            :key="child.SubType"
          >
            <div class="fz-12 pt-[8rpx] pb-[16rpx] lh16 f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i
                  class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"
                ></i>
                {{ child.Name }}
              </div>
              <Rebate @update:odd="changeOdd" :max="item.MaxOdd" :SubType="item.SubType" />
            </div>
            <template v-if="child.PlayCodeOdd[0].Typ == 'number'">
              <div
                v-for="item in child.PlayCodeOdd"
                class="p-[4rpx]"
                style="width: 16.666667%"
                :key="item.PlayCode"
                @tap="() => updateBaskets(item.PlayCode, tabCode)"
              >
                <mark-six style="width: 100%" :name="+item.Name" :number="item.Name" :odd="item.Odd" :is-sel="isBasket(item.PlayCode, tabCode)" />
              </div>
            </template>
            <template v-else>
              <div
                v-for="(item, idx) in child.PlayCodeOdd"
                class="p-[4rpx]"
                :class="child.PlayCodeOdd.length - idx < 4 ? 'w-[100%]' : 'w-[50%]'"
                :key="item.PlayCode"
                @tap="() => updateBaskets(item.PlayCode, tabCode)"
              >
                <square class="py-[10rpx]" style="width: 100%" :name="item.Name + ''" :odd="item.Odd" :is-sel="isBasket(item.PlayCode, tabCode)" />
              </div>
            </template>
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

import { t } from '@/i18n';
import Square from '../../components/item/square.vue';
import MarkSix from '../../components/item/markSix.vue';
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
  console.log(props.data);
  props.data
    .filter((x) => x.SubType == obj.typ)
    .map((item) => {
      console.log(item);
      item.PlayCodeOdd.map((value) => {
        if (value.OOdd == undefined) {
          value.OOdd = value.Odd;
        }
        value.Odd = accuracyRebate(value.OOdd, value.MaxOdd, obj.value);
      });
    });
};
const mData = computed<(p: OLotteryPlayCodeOdd[]) => OLotteryPalySubType[]>(() => (PlayCodeOdd) => {
  const obj: OLotteryPalySubType[] = [
    { Name: t('号码'), Image: '', SubType: 'HM', Odds: [], PlayCodeOdd: [], MaxOdd: '' },
    { Name: t('两面'), Image: '', SubType: 'BS', Odds: [], PlayCodeOdd: [], MaxOdd: '' }
  ];
  const playcodeMap = PlayCodeOdd.map((x) => {
    const nums = x.PlayCode.match(/\d+$/);

    return {
      ...x,
      MaxOdd: x.MaxOdd,
      Typ: nums ? 'number' : '',
      Name: x.Name
    };
  });

  obj[0].PlayCodeOdd = playcodeMap.filter((x) => x.Typ === 'number');
  // obj[0].MaxOdd=obj[0].PlayCodeOdd[0].MaxOdd
  obj[1].PlayCodeOdd = playcodeMap.filter((x) => x.Typ !== 'number');
  // obj[1].MaxOdd=obj[1].PlayCodeOdd[0].MaxOdd
  return obj;
});
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
.overy {
  overflow: hidden auto;
  height: calc(100% - 76rpx);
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
