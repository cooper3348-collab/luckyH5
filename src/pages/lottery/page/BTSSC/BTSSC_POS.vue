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
          <div
            class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox"
            v-for="(dat, index) in item.child"
            :key="dat.SubType"
          >
            <div class="fz-12 py-[28rpx] rounded-[32rpx] f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i
                  class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"
                ></i>
                {{ dat.name }}
                <b style="color: var(--theme-color, #0c186c)" class="ml8" v-if="index == 0">
                  {{ $t('赔率:') + item.Odd }}
                </b>
              </div>
              <Rebate @update:odd="changeOdd" :SubType="item.SubType" :Odd="item.Odd" :max="item.MaxOdd" v-if="index == 0" />
            </div>
            <div v-for="it in dat.items" class="p-[4rpx] w-[25%]" :key="it.PlayCode">
              <square
                class="py-[10rpx]"
                style="width: 100%"
                :name="it.Name + ''"
                @tap="() => updateBaskets(it.PlayCode, tabCode)"
                :show-odd="false"
                :is-sel="isBasket(it.PlayCode, tabCode)"
              ></square>
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { computed, reactive, type Ref, ref, watch } from 'vue';
import { t } from '@/i18n';
import { getBasket } from '../basket';
import Rebate from '../../components/item/rebate.vue';
import Square from '../../components/item/square.vue';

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
  const nameMap: { [k in string]: any } = { W: t('万位'), K: t('千位'), H: t('百位'), T: t('十位'), U: t('个位') };
  props.data.map((data) => {
    // 按照 U, H, K 分组
    const groupedData = data.PlayCodeOdd.reduce((acc: { [key: string]: any[] }, item) => {
      // 提取 PlayCode 中的前缀（U, H, K）
      const prefix = item.PlayCode.split('_')[3]; // 例如 "BTSSC_BSSD_B3_K_B" 中的 "K"

      if (!Array.isArray(acc[prefix])) {
        acc[prefix] = [];
      }
      acc[prefix].push(item);
      return acc;
    }, {});
    // 将 groupedData 转换为 UHK 的 item 数组
    const resultArray = Object.entries(groupedData).map(([key, items]) => ({
      name: nameMap[key] || key, // 使用 nameMap 转换键为中文名称，如果不存在则保留原键
      items // 对应的分组数据
    }));
    group[data.SubType] = {
      ...data,
      child: resultArray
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
