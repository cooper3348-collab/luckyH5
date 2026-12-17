<template>
  <div class="pb170">
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in mData" :key="child.SubType">
      <div class="fz-12 py-[28rpx] f-row f-a-c j-s-e lh17 w-[100%]">
        <div class="f-row f-a-c">
          <div class="f-row f-a-c">
            <div
              class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]"
              style="background-color: var(--theme-color, #0c186c)"
            ></div>
            {{ child.Name }}
          </div>
          <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx] mr-[10rpx]" v-if="!child.SubType.includes('PK6_BSSD')">
            {{ $t('赔率:') + child.Odd }}
          </b>
        </div>
        <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
      </div>
      <template v-if="child.SubType.includes('PK6_BSSD')">
        <div v-for="item in child.PlayCodeOdd" class="p-[2px] w-[25%]" :key="item.PlayCode">
          <square
            style="width: 100%"
            :name="item.Name + ''"
            @tap="() => updateBaskets(item.PlayCode, tabCode)"
            :odd="item.Odd"
            class="py-[10rpx]"
            :is-sel="isBasket(item.PlayCode, tabCode)"
          ></square>
        </div>
      </template>
      <template v-else>
        <div v-for="(item, idx) in child.PlayCodeOdd" class="w-[33%] p-[4rpx]" :key="item.PlayCode">
          <!-- <item-animal
            :name="item.PlayCode.match(/[0-9]$/)?.[0] || idx + 1"
            :odd="item.Odd"
            typNum
            :is-sel="isBasket(item.PlayCode, tabCode)"
            @tap="() => updateBaskets(item.PlayCode, tabCode)"
          /> -->
          <div
            class="w-[100%] f-col f-cc rounded-[10rpx] py-[10rpx]"
            :class="isBasket(item.PlayCode, tabCode) ? 'bg-[var(--theme-color,#0c186c)]' : 'bg-[#eee]'"
            @tap="() => updateBaskets(item.PlayCode, tabCode)"
          >
            <PK6 :result="[item.PlayCode.match(/[0-9]$/)?.[0] || idx + 1]" size="72rpx" />
            <!-- <span>{{ item.Odd }}</span> -->
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { getBasket } from '../basket';
import Rebate from '../../components/item/rebate.vue';
import Square from '../../components/item/square.vue';
import PK6 from '../../components/result/PK6.vue';
const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
}>();
const mData = computed(() => props.data.filter((x) => x.PlayCodeOdd.length));
const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const changeOdd = (obj: any) => {
  mData.value
    .filter((x) => x.SubType == obj.typ)
    .map((item) => {
      if (item.OOdd == undefined) {
        item.OOdd = item.Odd;
      }
      item.Odd = accuracyRebate(parseFloat(item.OOdd) - parseFloat(item.MaxOdd) * obj.value) + '';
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
</style>
