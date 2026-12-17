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
    <nut-tab-pane v-for="item in itemData" :key="item.SubType" :name="item.SubType" :title="item.Name">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox">
            <Rebate
              v-if="!item.showInputObj"
              class="ml-auto mr8"
              @update:odd="changeOdd"
              :max="item.MaxOdd"
              :Odd="item.Odd"
              :SubType="item.SubType"
            />
            <div class="fz-12 pb-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i
                  class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"
                ></i>
                <b class="ml-[4rpx] _theme-txt">
                  {{ $t('赔率:') + item.Odd }}
                </b>
              </div>
              <ShortCut v-if="!item.showInputObj" :Odd="item.PlayCodeOdd" :SubType="tabCode" />
              <Rebate v-else @update:odd="changeOdd" :max="item.MaxOdd" :Odd="item.Odd" :SubType="item.SubType" />
            </div>
            <template v-if="item.showInputObj">
              <nut-textarea
                :modelValue="oddListValue(item.SubType)"
                @input="(e,x) => inputChange(x)"
                @blur="(e) => handleBlur(e, item)"
                @change="
                  (x) => {
                    if (item.showInputObj && x) format(x, item.SubType, item.showInputObj.len, item.showInputObj.elen, item.showInputObj.ordered);
                  }
                "
                class="text-[#000] bg-[#f5f5f5] border-2 mx-[20rpx] h-[800rpx] border-[#e1e1e1]"
                :placeholder="
                  $t('说明：') +
                  '\n' +
                  $t('(1)注单间请使用[,] [;] [-]或换行隔开。') +
                  '\n' +
                  $t('(2)并输入正确号码，同组号码请用空格隔开。') +
                  '\n' +
                  $t('(3){such}', {
                    such: item.showInputObj.such
                  })
                "
              ></nut-textarea>
            </template>
            <template v-else>
              <div v-for="it in item.PlayCodeOdd" class="p-[4rpx] w-[20%]" :key="it.PlayCode">
                <Ball
                  style="width: 100%"
                  :name="mName(it.PlayCode)"
                  :odd="it.Odd"
                  :show-odd="false"
                  :isSel="isBasket(it.PlayCode, tabCode)"
                  @tap="() => updateBaskets(it.PlayCode, tabCode)"
                />
              </div>
            </template>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { getBasket } from '../basket';
import { simplex } from './simplex';
import { t } from '@/i18n';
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

const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const isAct = ref(props.data[0].SubType);
const showInputs = [
  /**
   *  len: 4;  校验数字 长度为 4
   *  elen: 2; 0不校验  2是校验 长度为1122，1112，1222这种 1233不合法
   *  ordered: false; 对数字串排序
   */
  { code: 'C11X5_GROUP_FIRST_TWOS', len: 2, elen: 2, ordered: true, such: '1 2;1 11' + t('组长度2位且排序去重 例如（1 2;2 1）最终保留01 02') },
  {
    code: 'C11X5_GROUP_FIRST_THREES',
    len: 3,
    elen: 3,
    ordered: true,
    such: '1 2 3;2 2 11;1 2 11' + t('组长度3位且排序去重 例如（1 2 3;2 3 1;1 3 2）最终保留01 02 03')
  }
];
//C11X5_GROUP_FIRST_TWOS
const changeOdd = (obj: any) => {
  props.data
    .filter((x) => x.SubType == obj.typ)
    .map((item) => {
      if (item.OOdd == undefined) {
        item.OOdd = item.Odd;
      }
      item.Odd = accuracyRebate(parseFloat(item.OOdd), parseFloat(item.MaxOdd), obj.value) + '';
      if (!showInputs.find((e) => e.code == obj.typ)) {
        item.PlayCodeOdd.map((value) => {
          if (value.OOdd == undefined) {
            value.OOdd = value.Odd;
          }
          value.Odd = accuracyRebate(value.OOdd, value.MaxOdd, obj.value);
        });
      }
    });
};
interface OL extends OLotteryPalySubType {
  showInputObj?: {
    code: string;
    len: number;
    elen: number;
    ordered: boolean;
    such: string;
  };
}
const itemData = computed<OL[]>(() => {
  return props.data.map((x) => ({
    ...x,
    showInputObj: showInputs.find((e) => e.code == x.SubType)
  }));
});

const inputMap = ref({});
const handleBlur = (event, dat) => {
  format(inputMap.value[isAct.value], isAct.value, dat.showInputObj.len, dat.showInputObj.elen, dat.showInputObj.ordered);
};
const inputChange = (event) => {
  inputMap.value[isAct.value] = event.detail.value;
};
const { oddListValue, format } = simplex(itemData.value);
const mName = computed(() => (s: string) => +(s.match(/\d+$/)?.[0] || 0));
</script>
<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
.tabh100 {
  height: calc(100vh - 360rpx);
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
  .van-field__control {
    height: 800rpx;
  }
  .van-tabs__nav--line {
    padding-bottom: 0 !important;
    height: unset;
  }
  .van-tabs__wrap {
    height: unset;
  }
}

._theme-txt {
  color: var(--theme-color);
}
</style>
