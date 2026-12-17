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
    <nut-tab-pane :title="$t(mDataName[mDataOne.length] || '选择')">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div
            class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox"
            v-for="(child, index) in mDataOne"
            :key="child.SubType"
          >
            <div class="fz-12 py-[28rpx] f-row f-a-c j-s-e lh17 w-[100%]">
              <div class="f-row f-a-c">
                <div class="f-row f-a-c">
                  <div
                    class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]"
                    style="background-color: var(--theme-color, #0c186c)"
                  ></div>
                  {{ child.Name }}
                </div>
                <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx] mr-[10rpx]" v-if="index == 0">
                  {{ $t('赔率:') + child.Odd }}
                </b>
              </div>
              <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" v-if="index == 0" />
            </div>
            <!-- w-[16.66%] -->
            <div v-for="(item, idx) in child.PlayCodeOdd" class="w-[33%] p-[4rpx]" :key="item.PlayCode">
              <div
                class="w-[100%] f-col f-cc rounded-[10rpx] py-[10rpx]"
                :class="isBasket(item.PlayCode, tabCode) ? 'bg-[var(--theme-color,#0c186c)]' : 'bg-[#eee]'"
                @tap="() => updateBaskets(item.PlayCode, tabCode)"
              >
                <PK6 :result="[item.PlayCode.match(/[0-9]$/)?.[0] || idx + 1]" size="72rpx" />
                <!-- <span>{{ item.Odd }}</span> -->
              </div>
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
    <nut-tab-pane :title="mDataNum?.[0]?.Name ? '' + mDataNum?.[0]?.Name : $t('号码')">
      <div>
        <div class="f-col overflow-y-auto h-[calc(100%_-_68rpx)]">
          <div
            class="w-[100%] rounded-[16rpx] p-[8rpx] pt-[12rpx] pb-[24rpx] f-row f-w mb-[28rpx] bsall bsbox"
            v-for="child in mDataNum"
            :key="child.SubType"
          >
            <div class="fz-12 py-[28rpx] f-row f-a-c j-s-e lh17 w-[100%]">
              <div class="f-row f-a-c">
                <div class="f-row f-a-c">
                  <div
                    class="w-[8rpx] pt-[12rpx] pb-[16rpx] rounded-[8rpx] ml-[10rpx] mr-[6rpx]"
                    style="background-color: var(--theme-color, #0c186c)"
                  ></div>
                  {{ child.Name }}
                </div>
                <b style="color: var(--theme-color, #0c186c)" class="ml-[16rpx] mr-[10rpx]">
                  {{ $t('赔率:') + child.Odd }}
                </b>
              </div>
              <Rebate @update:odd="changeOdd" :max="child.MaxOdd" :SubType="child.SubType" />
            </div>
            <p class="num_tip ml-[16rpx] mr-[16rpx]">{{ t(tip) }}</p>
            <div v-for="(item, idx) in child.PlayCodeOdd" class="w-[33%] text-[#000] p-[4rpx]" :key="item.PlayCode">
              <!-- {{ item.PlayCode.match(/[0-9]$/)?.[0] || idx + 1 }} -->
              <div class="bg-[#eee] w-[100%] f-col f-cc rounded-[10rpx] py-[10rpx]" @tap="() => clickItem(item.PlayCode, item.Name + '')">
                <PK6 :result="[item.PlayCode.match(/[0-9]$/)?.[0] || idx + 1]" size="72rpx" />
                <!-- <span>{{ item.Odd }}</span> -->
              </div>
              <!-- <PK6 :result="[item.PlayCode.match(/[0-9]$/)?.[0] || idx + 1]" @tap="() => clickItem(item.PlayCode, item.Name + '')" /> -->
            </div>
            <div class="f-col">
              <p class="num_tip ml-[16rpx] mr-[16rpx]">{{ inputError }}</p>
              <div>
                <nut-tag
                  :show="item.disabled"
                  style="--nut-tag-padding: 6rpx 8rpx; --nut-tag-font-size: 26rpx"
                  class="m-[2rpx] px-[8rpx]"
                  closeable
                  type="primary"
                  @close="closeItem(item)"
                  :key="item.name.join('-')"
                  v-for="item in chooseDataList"
                >
                  {{ item.name.join('-') }}
                </nut-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nut-tab-pane>
  </nut-tabs>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import { getBasket } from '../basket';
import { t } from '@/i18n';
import Rebate from '../../components/item/rebate.vue';
import PK6 from '../../components/result/PK6.vue';

interface ChooseData {
  code: string[];
  name: string[];
  disabled: boolean;
}
const topHeight = computed(() => {
  return props.offHeight ? props.offHeight : 0;
});
const props = defineProps<{
  data: OLotteryPalySubType[];
  tabCode: string;
  offHeight: number;
  gameCode: string;
}>();
const isAct = ref(0);
const isInject = ref(false);
console.log(props.data);
const mDataName = {
  2: '冠亚',
  3: '前三',
  4: '前四',
  5: '前五'
} as any;
const inputError = ref(''); // 使用 ref 来定义响应式变量
const chooseDataList = ref<ChooseData[]>([]);
function closeItem(item: ChooseData) {
  item.disabled = false;
  updateBaskets(item.code.join(','), props.tabCode);
  const indexToRemove = chooseDataList.value.findIndex((data) => data.code.join(',') === item.code.join(','));
  if (indexToRemove !== -1) {
    // 使用 splice 来删除选中的项
    chooseDataList.value.splice(indexToRemove, 1);
  }
}

function arraysAreEqual(arr1: string[], arr2: string[]) {
  if (arr1.length !== arr2.length) return false;
  return arr1.every((element, index) => element === arr2[index]);
}
function clickItem(code: string, name: string) {
  if (!isInject.value) {
    isInject.value = true;
    watch(
      () => baskets.value,
      () => {
        if (baskets.value) {
          chooseDataList.value = chooseDataList.value.filter((item) => {
            return isBasket(item.code.join(','), props.tabCode);
          });
        }
      }
    );
  }

  if (chooseDataList.value.length === 0) {
    chooseDataList.value.push({
      code: [code],
      name: [name],
      disabled: true
    });
  } else {
    const data = chooseDataList.value[0];
    if (data.code.length < mDataOne.value.length) {
      if (data.code.includes(code)) {
        inputError.value = t('不能选择同一个号码');
      } else {
        const isDuplicate = chooseDataList.value.some((existingData) => arraysAreEqual(existingData.code, [...data.code, code]));
        if (isDuplicate) {
          inputError.value = t('已有重复的');
          return;
        }
        inputError.value = '';

        data.code.push(code);
        data.name.push(name);

        if (data.code.length === mDataOne.value.length) {
          updateBaskets(data.code.join(','), props.tabCode).then((res) => {
            chooseDataList.value = chooseDataList.value.filter((item) => {
              console.log(item.code);
              console.log(baskets.value);
              console.log(item.code.join(','), isBasket(item.code.join(','), props.tabCode));
              // return true
              return isBasket(item.code.join(','), props.tabCode);
            });
          });
        }
      }
    } else {
      chooseDataList.value.splice(0, 0, {
        code: [code],
        name: [name],
        disabled: true
      });
    }
  }
}
const changeOdd = (obj: any) => {
  mDataOne.value
    .filter((x) => x.SubType == obj.typ)
    .map((item) => {
      if (item.OOdd == undefined) {
        item.OOdd = item.Odd;
      }
      item.Odd = accuracyRebate(parseFloat(item.OOdd), parseFloat(item.MaxOdd), obj.value) + '';
    });
  mDataNum.value
    .filter((x) => x.SubType == obj.typ)
    .map((item) => {
      if (item.OOdd == undefined) {
        item.OOdd = item.Odd;
      }
      item.Odd = accuracyRebate(parseFloat(item.OOdd), parseFloat(item.MaxOdd), obj.value) + '';
    });
};
const mDataOne = computed(() => props.data.filter((x) => x.PlayCodeOdd.length && !x.SubType.includes('_NUM')));
const mDataNum = computed(() => props.data.filter((x) => x.PlayCodeOdd.length && x.SubType.includes('_NUM')));
const tip = `数字代表：饿小宝/01、盒马/02、票票/03、虾仔/04、支小宝/05、欢猩/06, 任意选择${mDataOne.value.length}个号码组成一注，支持多注投注`;
const { updateBaskets, isBasket, baskets, accuracyRebate } = getBasket();
</script>

<style lang="scss" scoped>
.bsbox {
  background-color: #fff;
}
.overy {
  overflow: hidden auto;
  height: calc(100% - 76rpx);
}

.van-tabs {
  --van-tabs-bottom-bar-color: #fff0;
  --van-tab-font-size: 22rpx;
  --van-tabs-line-height: 72rpx;
  --van-padding-sm: 4rpx 0;
  .TypePlayTypeBox {
    background-color: #fafafa;
    color: rgb(102 102 102);
    font-size: 28rpx;
  }
  :deep(.van-tab--active) {
    .TypePlayTypeBox {
      background-color: var(--theme-color, #0c186c);
      color: rgb(255 255 255);
    }
  }
}
.num {
  font-size: 30rpx;

  color: #333;
}

.num_tip {
  font-size: 26rpx;
  color: #666;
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
