<template>
  <div>
    <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox" v-for="child in mData" :key="child.SubType">
      <div class="f-row j-s-e w-[100%]" v-show="showRebate">
        <div class="f-row f-a-c">
          <div class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]" style="background-color: var(--theme-color, #0c186c)"></div>
          <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx] mr-[10rpx]">
            {{ $t('赔率:') + oddMap[child.CodeType] }}
          </b>
        </div>
        <Rebate
          @update:odd="changeOdd"
          class="ml-auto"
          @update:show="showRebate = true"
          :Odd="oddMap[child.CodeType] + ''"
          :max="props.parent.MaxOdd"
          :SubType="child.CodeType"
        />
      </div>
      <div class="fz-12 pt-[20rpx] pb-[28rpx] f-row f-a-c j-s-e lh17 w-[100%]">
        <div class="f-row f-a-c">
          <div class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]" style="background-color: var(--theme-color, #0c186c)"></div>
          {{ child.Name }}
          <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx] mr-[10rpx]" v-if="!showRebate">
            {{ $t('赔率:') + oddMap[child.CodeType] }}
          </b>
        </div>
        <Btssc_shortcut :Odd="child.child" :SubType="tabCode" />
      </div>
      <div v-for="item in child.child" class="p-[4rpx] w-[10%]" :key="item.PlayCode">
        <ball
          :name="item.Name + ''"
          class="py-[4rpx] w-[100%]"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
          :show-odd="false"
          :small="true"
          odd="0"
          :is-sel="isBasket(item.PlayCode, tabCode)"
        ></ball>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { getBasket } from '../basket';
import { t } from '@/i18n';
import Ball from '../../components/item/ball.vue';
import Rebate from '../../components/item/rebate.vue';
import Btssc_shortcut from '../../components/item/btssc_shortcut.vue';
const props = defineProps<{
  data: OLotteryPalySubType[];
  parent: OLotteryListOdd;
  tabCode: string;
  gameCode: string;
}>();
const showRebate = ref(false);
const oddMap = ref({} as { [k in string]: number });
const mData = computed(() => {
  const obj = [
    {
      Name: t('第一球'),
      SubType: '_1_',
      CodeType: '',
      child: [] as OLotteryPlayCodeOdd[]
    },
    {
      Name: t('第二球'),
      SubType: '_2_',
      CodeType: '',
      child: [] as OLotteryPlayCodeOdd[]
    },
    {
      Name: t('第三球'),
      SubType: '_3_',
      CodeType: '',
      child: [] as OLotteryPlayCodeOdd[]
    }
  ];

  obj[0].child = props.data[0].PlayCodeOdd.filter((x) => x.PlayCode.includes(obj[0].SubType));
  obj[1].child = props.data[0].PlayCodeOdd.filter((x) => x.PlayCode.includes(obj[1].SubType));
  obj[2].child = props.data[0].PlayCodeOdd.filter((x) => x.PlayCode.includes(obj[2].SubType));
  obj[0].CodeType = obj[0].child[0].PlayCode.replace(/_\d+$/, '');
  obj[1].CodeType = obj[1].child[0].PlayCode.replace(/_\d+$/, '');
  obj[2].CodeType = obj[2].child[0].PlayCode.replace(/_\d+$/, '');
  oddMap.value[obj[0].CodeType] = parseFloat(props.parent.Odd);
  oddMap.value[obj[1].CodeType] = parseFloat(props.parent.Odd);
  oddMap.value[obj[2].CodeType] = parseFloat(props.parent.Odd);
  return obj;
});
const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const changeOdd = (obj: any) => {
  oddMap.value[obj.typ] = accuracyRebate(parseFloat(props.parent.Odd), parseFloat(props.parent.MaxOdd), obj.value);
  // props.data
  props.data
    .filter((x) => obj.typ.includes(x.SubType))
    .map((item) => {
      item.PlayCodeOdd.filter((x) => x.PlayCode.includes(obj.typ)).map((value) => {
        value.Odd = oddMap.value[obj.typ];
      });
    });
};
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
</style>
