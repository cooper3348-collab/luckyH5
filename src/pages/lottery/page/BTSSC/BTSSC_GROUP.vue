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
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div
            class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox"
            v-for="(dat, index) in item.child"
            :key="dat.SubType"
          >
            <div class="f-col w-[100%]" v-if="item.SubType.includes('_SM_')">
              <div class="fz-12 reading-[32rpx] f-row f-a-c j-s-e pt-[10rpx]" v-if="item.Odds.length == 0 || !dat.codeType.includes('_C')">
                <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx]">
                  {{ $t('赔率:') + dat.items[0].Odd }}
                </b>
                <Rebate @update:odd="changeOdd" :SubType="dat.codeType" :Odd="dat.items[0].Odd" :max="dat.items[0].MaxOdd" />
              </div>
              <div class="fz-12 reading-[32rpx] f-col w-[100%] pl-[16rpx] pt-[10rpx]" v-else>
                <b style="color: var(--theme-color, #0c186c)">
                  {{ $t('赔率:') + (item.Odds.length > 0 ? item.Odds.join('//') : item.Odd) }}
                </b>
                <Rebate @update:odd="changeOdd" :SubType="dat.codeType" :Odd="dat.items[0].Odd" class="mt-[10rpx]" :max="dat.items[0].MaxOdd" />
              </div>
              <div class="fz-12 reading-[32rpx] f-row f-a-c w-[100%] j-s-e mt-[16rpx] pb-[16rpx]">
                <div class="f-row f-a-c">
                  <i
                    class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                    style="background-color: var(--theme-color, #0c186c)"
                  ></i>
                  {{ dat.name }}
                </div>
                <ShortCut :Odd="dat.items" :SubType="tabCode" />
              </div>
            </div>
            <div class="f-col w-[100%]" v-else>
              <Rebate
                v-if="(item.Odds || []).length > 0 && index == 0"
                @update:odd="changeOdd"
                :SubType="dat.codeType"
                class="ml-[16rpx] pt-[28rpx]"
                :Odd="item.Odd"
                :max="item.MaxOdd"
              />
              <div
                class="fz-12 reading-[32rpx] f-row f-a-c w-[100%] j-s-e"
                :class="[(item.Odds || []).length > 0 && index == 0 ? 'pt-[10rpx]' : 'pt-[28rpx]']"
                v-if="!dat.showInputObj && index == 0"
              >
                <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx]">
                  {{ $t('赔率:') + (item.Odds.length > 0 ? item.Odds.join('//') : item.Odd) }}
                </b>
                <Rebate v-if="(item.Odds || []).length == 0" @update:odd="changeOdd" :SubType="dat.codeType" :Odd="item.Odd" :max="item.MaxOdd" />
              </div>
              <div class="fz-12 py-[28rpx] reading-[32rpx] f-row f-a-c w-[100%] j-s-e">
                <div class="f-row f-a-c">
                  <i
                    class="w-[8rpx] h-[24rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx] f-row"
                    style="background-color: var(--theme-color, #0c186c)"
                  ></i>
                  {{ dat.name }}
                  <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx]" v-if="dat.showInputObj && item.child.length == 1">
                    {{ $t('赔率:') + (item.Odds.length > 0 ? item.Odds.join('//') : item.Odd) }}
                  </b>
                </div>
                <Rebate
                  @update:odd="changeOdd"
                  :SubType="dat.codeType"
                  :Odd="item.Odd"
                  :max="item.SubType.includes('_SM_') ? dat.items[0].MaxOdd : item.MaxOdd"
                  v-if="dat.showInputObj && item.child.length == 1"
                />
                <ShortCut v-if="!dat.showInputObj && dat.isNumber" :Odd="dat.items" :SubType="tabCode" />
              </div>
            </div>

            <template v-if="dat.showInputObj">
              <nut-textarea
                :modelValue="oddListValue(isAct)"
                @input="(e,x) => inputChange(x)"
                @blur="(e) => handleBlur(e, dat)"
                @change="(x) => x && format(x, isAct, dat.showInputObj.len, dat.showInputObj.elen, dat.showInputObj.ordered)"
                custom-class="text-[#000] bg-[#f5f5f5] rounded-[20rpx] border-[4rpx] mx-[20rpx] h-[800rpx] border-[#e1e1e1]"
                :placeholder="
                  $t('说明：') + '\n' + $t('1.注单间请使用[,] [ ] [;] [-]或换行隔开。') + '\n' + t('2.输入组合例如：') + dat.showInputObj.such
                "
              ></nut-textarea>
            </template>
            <template v-else-if="!dat.isNumber">
              <div v-for="it in dat.items" class="p-[4rpx] w-[20%]" :key="it.PlayCode">
                <square
                  style="width: 100%"
                  :name="it.Name + ''"
                  class="py-[10rpx]"
                  @tap="() => updateBaskets(it.PlayCode, tabCode)"
                  :show-odd="false"
                  :is-sel="isBasket(it.PlayCode, tabCode)"
                ></square>
              </div>
            </template>
            <template v-else>
              <div v-for="it in dat.items" class="p-[4rpx]" :class="[item.child.length > 2 ? 'w-[10%]' : 'w-[20%]']" :key="it.PlayCode">
                <ball
                  style="width: 100%"
                  :name="it.Name"
                  :odd="it.Odd"
                  :small="item.child.length > 2"
                  :show-odd="false"
                  :is-sel="isBasket(it.PlayCode, tabCode)"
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
import { computed, ref, watch, type Ref, reactive } from 'vue';
import { t } from '@/i18n';
import { getBasket } from '../basket';
import { simplex } from './simplex';
import Square from '../../components/item/square.vue';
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

const showInputs = [
  /**
   *  len: 4;  校验数字 长度为 4
   *  elen: 2; 0不校验  2是校验 长度为1122，1112，1222这种 1233不合法
   *  ordered: false; 对数字串排序
   */
  { code: 'BTSSC_S4_S41', len: 4, elen: 4, ordered: false, such: '1234;1235;1256;1234 ' + t('数字长度4位') },
  { code: 'BTSSC_B3_B31', len: 3, elen: 3, ordered: false, such: '123;213;124;234' + t('数字长度3位') },
  { code: 'BTSSC_M3_M31', len: 3, elen: 3, ordered: false, such: '123;213;124;234' + t('数字长度3位') },
  { code: 'BTSSC_F3_M31', len: 3, elen: 3, ordered: false, such: '123;213;124;234' + t('数字长度3位') },
  { code: 'BTSSC_F2_M31', len: 2, elen: 2, ordered: false, such: '12;13;23;34 ' + t('数字长度2位') },
  { code: 'BTSSC_B2_M31', len: 2, elen: 2, ordered: false, such: '12;24;13;34 ' + t('数字长度2位') }
];
const inputMap = ref({});
const handleBlur = (event, dat) => {
  format(inputMap.value[isAct.value], isAct.value, dat.showInputObj.len, dat.showInputObj.elen, dat.showInputObj.ordered);
};
const inputChange = (event) => {
  inputMap.value[isAct.value] = event.detail.value;
};
//
// const mData = computed(() => props.data.filter((x) => x.PlayCodeOdd.length));
const isAct = ref('');
watch(
  () => props.data,
  () => {
    isAct.value = props.data[0].SubType;
  },
  { immediate: true }
);

const { updateBaskets, isBasket, accuracyRebate, basketsArrs } = getBasket();
// baskets
const { oddListValue, format, check } = simplex(props.data);

const mGroups = computed(() => {
  const group = {} as { [k in string]: any };

  props.data.map((data) => {
    const nameMap: { [k in string]: any } = {
      C: t('组选'),
      W: t('万位'),
      K: t('千位'),
      H: t('百位'),
      T: t('十位'),
      U: t('个位'),
      M: t('位置'),
      N: t('单号'),
      S: t('单号')
    };
    let groupedData;
    groupedData = data.PlayCodeOdd.reduce((acc: { [key: string]: any[] }, item) => {
      // 计算 PlayCode 中 _ 的数量
      const underscoreCount = (item.PlayCode.match(/_/g) || []).length;

      // 根据 _ 的数量选择提取逻辑
      let prefix;
      if (underscoreCount === 4) {
        // _ 是 4 个时，使用原来的逻辑（取第 4 部分）
        prefix = item.PlayCode.split('_')[3];
      } else if (underscoreCount === 3) {
        // _ 是 3 个时，使用 MO1 的逻辑（取第 3 部分）
        if (data.SubType === 'BTSSC_S4_SC6') {
          prefix = t('二重号');
        } else {
          prefix = data.Name;
        }
      } else {
        // 其他情况，使用默认值
        prefix = 'default';
      }
      if (!Array.isArray(acc[prefix])) {
        acc[prefix] = [];
      }
      acc[prefix].push(item);
      return acc;
    }, {} as { [key: string]: any[] });
    // 将 groupedData 转换为 UHK 的 item 数组
    const resultArray = Object.entries(groupedData).map(([key, items]) => {
      let name = nameMap[key] || key; // 使用 nameMap 转换键为中文名称，如果不存在则保留原键
      if (key === 'N' || (key === 'M' && (data.SubType.includes('S12') || data.SubType.includes('SC4')))) {
        if (items[0].Name.length == 2) {
          name = t('二重号');
        } else if (items[0].Name.length == 3) {
          name = t('三重号');
        } else if (items[0].PlayCode.includes('SM')) {
          name = t('和值');
        }
      } else if (key === 'S') {
        if (items[0].PlayCode.includes('2SM') || items[0].PlayCode.includes('3SM')) {
          name = t('和值');
        } else if (items[0].PlayCode.includes('_SM_')) {
          name = t('直选');
        }
      } else if (key === 'T') {
        if (items[0].PlayCode.includes('_SM_')) {
          name = t('尾数');
        }
      }
      let codeType = data.SubType;
      let showInput = showInputs.find((x) => x.code == data.SubType);
      if (items[0].PlayCode.includes('BTSSC_SM')) {
        codeType = items[0].PlayCode.replace(/_\d+$/, '');
      } else if (items[0].PlayCode.includes('BTSSC_OP_O2S_N')) {
        showInput = { code: 'BTSSC_OP', len: 2, elen: 2, ordered: false, such: '12;23;13;34' + t('数字长度2位') };
      } else if (items[0].PlayCode.includes('BTSSC_OP_O3S_N')) {
        showInput = { code: 'BTSSC_OP_O3S', len: 3, elen: 3, ordered: false, such: '123;235;124;234' + t('数字长度3位') };
      } else if (items[0].PlayCode.includes('BTSSC_OP_O4S_N')) {
        showInput = { code: 'BTSSC_OP_O4S', len: 4, elen: 4, ordered: false, such: '1234;2345;1247;1234 ' + t('数字长度4位') };
      } else if (items[0].PlayCode.includes('BTSSC_CB_O2S_N')) {
        showInput = { code: 'BTSSC_CB_O2S', len: 2, elen: 2, ordered: false, such: '12;23;13;34 ' + t('数字长度2位') };
      } else if (items[0].PlayCode.includes('BTSSC_CB_O3S_N')) {
        showInput = { code: 'BTSSC_CB_O3S', len: 3, elen: 3, ordered: false, such: '123;235;124;234' + t('数字长度3位') };
      } else if (items[0].PlayCode.includes('BTSSC_CB_O6S_N')) {
        showInput = { code: 'BTSSC_CB_O6S', len: 3, elen: 3, ordered: false, such: '123;235;124;234' + t('数字长度3位') };
      } else if (items[0].PlayCode.includes('BTSSC_CB_O3MX_N')) {
        showInput = { code: 'BTSSC_CB_O3MX', len: 3, elen: 3, ordered: false, such: '123;235;124;234 ' + t('数字长度3位') };
      }

      // 判断 name 是否是数字
      const isNumber = !isNaN(parseFloat(items[0].Name)) && isFinite(items[0].Name);
      return {
        codeType: codeType,
        name,
        items,
        // 功能未完成
        showInputObj: showInput,
        isNumber // 添加一个字段表示 name 是否是数字
      };
    });
    group[data.SubType] = {
      ...data,
      child: resultArray
    };
  });
  return group;
});
const changeOdd = (obj: any) => {
  props.data
    .filter((x) => obj.typ.includes(x.SubType))
    .map((item) => {
      if (item.OOdd == undefined) {
        item.OOdd = item.Odd;
      }
      item.Odd = accuracyRebate(parseFloat(item.OOdd), parseFloat(item.MaxOdd), obj.value) + '';
      item.PlayCodeOdd.filter((x) => x.PlayCode.includes(obj.typ)).map((value) => {
        if (value.OOdd == undefined) {
          value.OOdd = value.Odd;
        }
        value.Odd = accuracyRebate(value.OOdd, value.MaxOdd, obj.value);
      });
    });
};
watch(
  () => basketsArrs.value, // 监听 props.code
  (newValue, oldValue) => {
    if (props.tabCode == 'BTSSC_CB' || props.tabCode == 'BTSSC_OP') {
      for (const key in mGroups.value) {
        const group = mGroups.value[key];
        if (group.child && Array.isArray(group.child)) {
          group.child.forEach((child) => {
            if (child.showInputObj !== undefined) {
              check(props.tabCode, child.codeType);
            }
          });
        }
      }
    }
  }
);
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
.TypePlayTypeBox {
  background-color: rgb(245, 245, 245);
  border-radius: 16rpx;
  font-family: 'PingFang SC Medium', sans-serif;
  font-size: 30rpx;
  color: rgb(51, 51, 51);
  text-align: center;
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
</style>
