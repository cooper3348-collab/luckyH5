<template>
  <div class="pb170">
    <div
      class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row j-s-e f-w mb-[28rpx] bsall bsbox"
      v-for="child in mData"
      :key="child.SubType"
    >
      <div class="fz-12 py-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i
            class="w-[8rpx] h-[24rpx] py-[28rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
            style="background-color: var(--theme-color, #0c186c)"
          ></i>
          {{ child.Name }}
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>

      <div
        v-for="item in child.PlayCodeOdd"
        class="f-col f-cc p-[20rpx] mb-[16rpx] rounded-[12rpx] kc3ls"
        :style="{
          background: !isBasket(item.PlayCode, tabCode) ? '#e5e7eb66' : 'var(--theme-color, #0c186c)',
          color: !isBasket(item.PlayCode, tabCode) ? '#000' : '#fff',
          width: 'calc(50% - 0.1rem)'
        }"
        :class="{ isBask: isBasket(item.PlayCode, tabCode) }"
        :key="item.PlayCode"
        @tap="() => updateBaskets(item.PlayCode, tabCode)"
      >
        <!-- <item-dice style="width: 100%" :name="item.Name" :odd="item.Odd" /> -->
        <div class="f-row f-cc" v-if="typeof item.Name == 'object'">
          <KC3 :result="item.Name" />
        </div>
        <div v-else class="f-cc">{{ item.Name }}</div>
        <span class="f-row fz14 mt10" style="color: #888">
          {{ item.Odd }}
        </span>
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
const mData = computed(() => {
  const d = props.data.map((x) => ({
    ...x,
    PlayCodeOdd: x.PlayCodeOdd.map((c) => {
      const nums = c.PlayCode.match(/\d+$/);
      return {
        ...c,
        Name: nums ? nums[0].split('') : c.Name
      };
    })
  }));

  return d;
});
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}

.dark {
  .kc3ls {
    background: #3f424b !important;
    &.isBask {
      border: 1px solid #b9a37a9c;
      background-color: #434343 !important;
      color: #ffffff;
    }
  }
}
.dark_green {
  .kc3ls {
    background: #3f424b !important;
    &.isBask {
      border: 1px solid #c9fc019c;
      background-color: #434343 !important;
      color: #ffffff;
    }
  }
}
</style>
