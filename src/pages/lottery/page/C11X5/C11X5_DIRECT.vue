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
    <nut-tab-pane v-for="item in mData" :key="item.SubType" :title="item.Name">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <template v-if="item.showInputObj">
            <div class="fz-12 py-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
              <div class="f-row f-a-c">
                <i
                  class="w-[8rpx] h-[24rpx] pt-[12rpx] pb8 rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                  style="background-color: var(--theme-color, #0c186c)"
                ></i>
                <b class="ml-[4rpx] _theme-txt">
                  {{ $t('赔率:') + item.Odd }}
                </b>
              </div>
              <Rebate @update:odd="changeOdd" :Odd="item.Odd" :max="item.MaxOdd" :SubType="item.SubType" />
            </div>
            <div class="px-[20rpx] mt-[20rpx]">
              <nut-textarea
                :modelValue="oddListValue(item.SubType)"
                :style="{ '--van-field-placeholder-text-color': '#999' }"
                @input="(e,x) => inputChange(x, item.SubType)"
                @blur="(e) => handleBlur(e, item)"
                @change="
                  (x) => {
                    if (item.showInputObj && x) format(x, item.SubType, item.showInputObj.len, item.showInputObj.elen, item.showInputObj.ordered);
                  }
                "
                custom-class="text-[#000] bg-[#f5f5f5] border-2 rounded-[20rpx] h-[800rpx] border-[#e1e1e1]"
                :placeholder="
                  $t('说明：') +
                  '\n' +
                  $t('(1)注单间请使用[,] [;] [-]或换行隔开。') +
                  '\n' +
                  $t('(2)并输入正确号码，同组号码请用空格隔开。') +
                  '\n' +
                  $t('(3){such}', {
                    such: item.showInputObj?.such || ''
                  })
                "
              ></nut-textarea>
            </div>
          </template>
          <template v-else>
            <div
              class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox"
              v-for="(dat, index) in item.child"
              :key="dat.SubType"
            >
              <Rebate class="ml-auto mr8" @update:odd="changeOdd" :Odd="dat.Odd" :max="dat.MaxOdd" :SubType="dat.SubType" v-if="index == 0" />
              <div class="fz-12 pb-[28rpx] lh16 f-row f-a-c w-[100%] j-s-e">
                <div class="f-row f-a-c">
                  <i
                    class="w-[8rpx] h-[24rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row mr8"
                    style="background-color: var(--theme-color, #0c186c)"
                  ></i>
                  {{ dat.Name }}
                  <b class="ml-[4rpx] _theme-txt pl-[18rpx]">
                    {{ $t('赔率:') + dat.Odd }}
                  </b>
                </div>
                <ShortCut :Odd="dat.PlayCodeOdd" :SubType="tabCode" />
              </div>
              <div v-for="it in dat.PlayCodeOdd" class="p-[4rpx] w-[20%]" :key="it.PlayCode">
                <Ball
                  style="width: 100%"
                  :name="mName(it.PlayCode)"
                  :odd="it.Odd"
                  :show-odd="false"
                  :is-sel="isBasket(it.PlayCode, tabCode)"
                  @tap="() => updateBaskets(it.PlayCode, tabCode)"
                />
              </div>
            </div>
          </template>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { getBasket } from '../basket';
import { t } from '@/i18n';
import { simplex } from './simplex';
import Ball from '../../components/item/ball.vue';
import Rebate from '../../components/item/rebate.vue';
import ShortCut from '../../components/item/btssc_shortcut.vue';
const topHeight = computed(() => {
  return props.offHeight ? props.offHeight : 0;
});

const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  gameCode: string;
  offHeight: number;
  showInputObj?: {
    code: string;
    len: number;
    elen: number;
    ordered: boolean;
    such: string;
  };
}>();
const { updateBaskets, isBasket, accuracyRebate } = getBasket();
const isAct = ref(0);
interface OL extends OLotteryPalySubType {
  showInputObj?: {
    code: string;
    len: number;
    elen: number;
    ordered: boolean;
  };
}
type TypeOL = Array<OL | { Name: string; SubType: string; child: OLotteryPalySubType[] }>;

const showInputs = [
  /**
   *  len: 4;  校验数字 长度为 4
   *  elen: 2; 0不校验  2是校验 长度为1122，1112，1222这种 1233不合法
   *  ordered: false; 对数字串排序
   */
  {
    code: 'C11X5_DIRECT_F3S',
    len: 3,
    elen: 3,
    ordered: false,
    such: '11 1 2;01 02 11;02 03 04' + t('组长度3位')
  },
  { code: 'C11X5_DIRECT_F2S', len: 2, elen: 2, ordered: false, such: '1 2;01 11;11 01;02 03' + t('组长度2位') }
];

const mData = computed<TypeOL>(() => {
  const obj = [
    {
      Name: t('前二直选'),
      SubType: '_DIRECT_F2_',
      showInputObj: undefined,
      child: props.data.filter((x) => x.SubType.includes('_DIRECT_F2_')) || []
    },
    {
      Name: t('前三直选'),
      SubType: '_DIRECT_F3_',
      showInputObj: undefined,
      child: props.data.filter((x) => x.SubType.includes('_DIRECT_F3_')) || []
    },
    ...props.data
      .filter((X) => X.SubType.match('_F2S|_F3S'))
      .map((x) => ({
        ...x,
        showInputObj: showInputs.find((e) => e.code == x.SubType)
      }))
  ];
  return obj;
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
  mData.value
    .filter((x) => obj.typ.includes(x.SubType))
    .map((item: any) => {
      if (item.child) {
        item.child.map((c: any) => {
          if (c.OOdd == undefined) {
            c.OOdd = c.Odd;
          }
          c.Odd = accuracyRebate(parseFloat(c.OOdd), parseFloat(c.MaxOdd), obj.value) + '';
          c.PlayCodeOdd.map((value: OLotteryPalySubType['PlayCodeOdd'][0]) => {
            if (value.OOdd == undefined) {
              value.OOdd = value.Odd;
            }
            value.Odd = accuracyRebate(value.OOdd, value.MaxOdd, obj.value);
          });
        });
      } else {
        if (item.OOdd == undefined) {
          item.OOdd = item.Odd;
        }
        item.Odd = accuracyRebate(parseFloat(item.OOdd), parseFloat(item.MaxOdd), obj.value) + '';
        console.log(item);
      }
    });
};
const inputMap = ref({});
const handleBlur = (event, dat) => {
  format(inputMap.value[dat.SubType], dat.SubType, dat.showInputObj.len, dat.showInputObj.elen, dat.showInputObj.ordered);
};
const inputChange = (event, subType) => {
  inputMap.value[subType] = event.detail.value;
};
// const mDataSimplex = props.data.filter((X) => X.SubType.match('_F2S|_F3S'))
const mName = computed(() => (s: string) => +(s.match(/\d+$/)?.[0] || 0));
const { oddListValue, format } = simplex(props.data);
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}

.tabh100 {
  height: calc(100vh - 360rpx);
  // padding-bottom: 540rpx;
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
