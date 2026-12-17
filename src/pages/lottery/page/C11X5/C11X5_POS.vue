<template>
  <div class="pb170">
    <div
      class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox"
      v-for="(child, index) in mGroups.PlayCodeOdd"
      :key="child.name"
    >
      <Rebate
        v-if="index == 0"
        class="mr8 ml-auto"
        @update:odd="changeOdd"
        :max="props.parent.Odd != undefined ? props.parent.MaxOdd : mGroups.MaxOdd"
        :Odd="oddMap[mGroups.SubType] + ''"
        :SubType="mGroups.SubType"
      />
      <div class="fz-12 pb-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
        <div class="f-row f-a-c">
          <i class="w-[8rpx] h-[24rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row" style="background-color: var(--theme-color, #0c186c)"></i>
          {{ child.name }}
          <b class="ml-[2px] _theme-txt" v-if="index == 0">
            {{ $t('赔率:') + oddMap[mGroups.SubType] }}
          </b>
          <b class="ml-[2px] _theme-txt" v-else>
            {{ $t('赔率:') }}
          </b>
        </div>
        <ShortCut :Odd="child.items" :SubType="tabCode" />
      </div>
      <div v-for="item in child.items" class="w-[20%] p-[4rpx]" :key="item.PlayCode">
        <ball
          style="width: 100%"
          :name="item.Name"
          :show-odd="false"
          :odd="item.Odd"
          class="py-[6rpx]"
          @tap="() => updateBaskets(item.PlayCode, tabCode)"
          :is-sel="isBasket(item.PlayCode, tabCode)"
        />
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
import ShortCut from '../../components/item/btssc_shortcut.vue';

const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  parent: OLotteryListOdd;
  gameCode: string;
}>();
const oddMap = ref({} as { [k in string]: number });
const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const changeOdd = (obj: any) => {
  if (props.parent.Odd != undefined) {
    oddMap.value[obj.typ] = accuracyRebate(parseFloat(props.parent.Odd), parseFloat(props.parent.MaxOdd), obj.value);
  } else {
    props.data
      .filter((x) => obj.typ.includes(x.SubType))
      .map((item) => {
        oddMap.value[obj.typ] = accuracyRebate(parseFloat(item.Odd), item.MaxOdd, obj.value);
      });
  }
};
const mGroups = computed(() => {
  const nameMap: { [k in string]: any } = {
    W: t('万位'),
    K: t('千位'),
    H: t('百位'),
    T: t('十位'),
    U: t('个位'),
    F3: t('不定位')
  };
  const d = props.data.map((data) => {
    let groupedData = data.PlayCodeOdd.reduce((acc: { [key: string]: any[] }, item) => {
      // 计算 PlayCode 中 _ 的数量
      // 根据 _ 的数量选择提取逻辑
      let prefix = item.PlayCode.split('_')[2];
      if (!Array.isArray(acc[prefix])) {
        acc[prefix] = [];
      }
      acc[prefix].push(item);
      return acc;
    }, {} as { [key: string]: any[] });
    // 将 groupedData 转换为 UHK 的 item 数组
    const resultArray = Object.entries(groupedData).map(([key, items]) => {
      let name = nameMap[key] || key; // 使用 nameMap 转换键为中文名称，如果不存在则保留原键
      return {
        name,
        items
      };
    });
    return {
      ...data,
      PlayCodeOdd: resultArray
    };
  });
  d.map((item) => {
    if (item.Odd != undefined) {
      oddMap.value[item.SubType] = parseFloat(item.Odd);
    } else {
      oddMap.value[item.SubType] = parseFloat(props.parent.Odd);
    }
  });
  return d[0];
});
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
._theme-txt {
  color: var(--theme-color);
}
</style>
