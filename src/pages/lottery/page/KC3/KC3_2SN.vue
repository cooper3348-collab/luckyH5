<template>
  <div>
    <div
      class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row j-s-e f-w mb-[28rpx] bsall bsbox"
      v-for="child in mData.data"
      :key="child.SubType"
    >
      <div class="fz-12 py-[28rpx] f-row f-a-c leading-[34rpx] w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <div class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]" style="background-color: var(--theme-color, #0c186c)"></div>
          {{ child.Name }}
          <div v-if="mData.odd">
            {{ ' - ' + $t('赔率') + mData.odd }}
          </div>
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>

      <div
        v-for="item in child.PlayCodeOdd"
        class="f-row f-cc p-[24rpx] mb-[18rpx] rounded-[12rpx] kc32sn"
        :style="{
          background: !isBasket(item.PlayCode, tabCode) ? '#e5e7eb66' : 'var(--theme-color, #0c186c)',
          color: !isBasket(item.PlayCode, tabCode) ? '#000' : '#fff',
          width: 'calc(50% - 0.1rem)'
        }"
        :class="{ isBask: isBasket(item.PlayCode, tabCode) }"
        :key="item.PlayCode"
        @tap="() => playCodeBasket(item.PlayCode)"
      >
        <div class="f-row f-cc" v-if="typeof item.Name == 'object'">
          <KC3 :result="item.Name" />
        </div>
        <div v-else class="f-cc">{{ item.Name }}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { type Ref, computed, toRef } from 'vue';

import { useRoute } from 'vue-router';
import { getBasket } from '../basket';
import Rebate from '../../components/item/rebate.vue';
import KC3 from '../../components/result/KC3.vue';
const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();
//updateBaskets(item.PlayCode, tabCode)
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
function playCodeBasket(code: string) {
  const nums = code.match(/\d+$/);
  if (nums) {
    const numall = nums[0].split('').map((x) => +x);
    const delCode = numall.length <= 1 ? code + numall[0] : code.slice(0, -1);

    if (isBasket(delCode, props.tabCode)) {
      updateBaskets(delCode, props.tabCode);
    }
    updateBaskets(code, props.tabCode);
  }
}

const mData = computed(() => {
  const d = props.data.map((x) => ({
    ...x,
    PlayCodeOdd: (x.PlayCodeOdd || [])
      .map((c) => {
        const nums = c.PlayCode.match(/\d+$/);
        return {
          ...c,
          Name: nums ? nums[0].split('') : [c.Name]
        };
      })
      .sort((a, b) => +a.Name[0] - +b.Name[0])
  }));

  const odd = Array.from(new Set(props.data.map((x) => (x.PlayCodeOdd || []).map((c) => c.Odd)).flat(2)));

  return { data: d, odd: odd.length == 1 ? odd[0] : undefined };
});
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
.dark {
  .kc32sn {
    background: #3f424b !important;
    &.isBask {
      border: 1px solid #b9a37a9c;
      background-color: #434343 !important;
      color: #ffffff;
    }
  }
}
.dark_green {
  .kc32sn {
    background: #3f424b !important;
    &.isBask {
      border: 1px solid #c9fc019c;
      background-color: #434343 !important;
      color: #ffffff;
    }
  }
}
</style>
