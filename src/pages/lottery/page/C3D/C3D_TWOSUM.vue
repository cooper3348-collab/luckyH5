<template>
  <div class="w-[100%] p-a l0 t0 f-col j-s-e" style="background-color: #eee">
    <div class="w-[100%] h-[72rpx] f-row f-a-s f-s fixed" style="background-color: #eee">
      <div
        id="tabBox"
        class="w-[160rpx] h-[68rpx] leading-[68rpx] f-row rounded-[8rpx] ml-[12rpx] f-cc fz-12"
        v-for="(data, idx) in tabData"
        :key="data.id"
        :class="{ isAct: isAct == idx }"
        @tap.stop="isAct = idx"
      >
        {{ $t(data.name) }}
      </div>
    </div>
    <div class="h-[72rpx]"></div>

    <div class="f-col w-[100%] f-g f-s overy pt-[20rpx]">
      <div
        class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[20rpx] pb-[24rpx] f-row j-s-e f-w mb-[28rpx] bsall bsbox no_bg"
        v-for="child in mData"
        :key="child.SubType"
      >
        <div class="fz-12 py-[28rpx] f-row f-a-c lh17 w-[100%] j-s-e">
          <div class="f-row f-a-c">
            <div
              class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]"
              style="background-color: var(--theme-color, #0c186c)"
            ></div>
            {{ child.Name }}
          </div>
          <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
        </div>
        <div :key="item.PlayCode" class="w-[50%] p-[4rpx]" v-for="item in child.PlayCodeOdd">
          <square
            style="width: 100%"
            :name="item.Name + ''"
            :odd="item.Odd"
            class="py-[10rpx]"
            :is-sel="isBasket(item.PlayCode, tabCode)"
            @tap="() => updateBaskets(item.PlayCode, tabCode)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { type Ref, computed, toRef } from 'vue';
import { useRoute } from 'vue-router';
import { ref } from 'vue';
import { getBasket } from '../basket';
import Rebate from '../../components/item/rebate.vue';
import Square from '../../components/item/square.vue';
const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();
const isAct = ref(0);
const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const tabData: { id: string; name: string }[] = [
  { id: 'HTS', name: '百十和数' },
  { id: 'HOS', name: '百个和数' },
  { id: 'TS', name: '十个和数' }
];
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
const mData = computed<OLotteryPalySubType[]>(() => {
  return props.data.filter((res) => {
    const sub = res.SubType.split(/\_/g).slice(0, 2);
    const tab = [...sub, tabData[isAct.value].id].join('_');
    return res.SubType.includes(tab);
  });
});
</script>

<style lang="scss" scoped>
.dark {
  #tabBox {
    color: #ffffff;
    background-color: #b9a37a20;
    border: 2rpx solid #b9a37a9c !important;

    &.isAct {
      background-color: #b9a37a;
    }
  }
  .overy {
    background-color: #202125;
    .bsbox {
      background-color: #31343b !important;
    }
  }
}
.dark_green {
  #tabBox {
    color: #ffffff;
    background-color: #c9fc0120;
    border: 2rpx solid #c9fc019c !important;

    &.isAct {
      background-color: #c9fc01;
    }
  }
  .overy {
    background-color: #202125;
    .bsbox {
      background-color: #31343b !important;
    }
  }
}
.bsbox {
  background-color: #fff;
}
#tabBox {
  background-color: #fafafa;
  color: #666;
  &.isAct {
    color: #fff;
    background-color: var(--theme-color, #0c186c);
  }
}
.overy {
  // padding-bottom: 270rpx;
}
</style>
