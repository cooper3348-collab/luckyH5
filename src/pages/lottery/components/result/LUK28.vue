<template>
  <view class="f-row f-a-c">
    <view v-if="showLeft" class="f-col f-s" :style="{ width: leftWidth }">
      <view class="fz-12 font-[600]">{{ issue }}</view>
      <view class="fz-11">{{ time?.slice(-14) }} </view>
    </view>
    <view class="f-row f-a-c j-s-e f-g">
      <div v-show="showTyp === 'number'">
        <view class="f-row f-a-c">
          <view
            class="f-row mr-[4rpx] p-r f-cc fz-12 leading-[24rpx] font-[600] bg-size-[100%,100%]"
            :style="{ ...sizeStyle, opacity: Object.keys(showTip || {}).length == 0 || showTip?.[+item] ? 1 : 0.6 }"
            v-for="item in result"
            :key="item"
          >
            <umy-img class="p-a w-[100%] h-[100%]" :src="imgitemBg.LUK28().src"></umy-img>
            <span class="p-r z-2">
              {{ item }}
            </span>
          </view>
        </view>
      </div>
      <div v-show="showTyp !== 'number'" class="w-[100%]">
        <ItemOther class="f-row f-cc f-g" :showTyp="showTyp" :size="sizeStyle" :BsBorder="BsBorder" :result="result" TypCode="LUK28" />
      </div>
      <div v-show="typeof SumBsBorder == 'number' && showTyp == 'number'">
        <view class="f-row f-a-c fz-12 leading-[24rpx]">
          <span class="f-row f-a-c mr-[6rpx] fz-13 text-[#333]">
            {{ $t('总和') }}
          </span>

          <view class="f-row f-cc mr-[4rpx] p-r" :style="sizeStyle" :class="rgbValue(sumObj.sum)">
            <span class="p-r z-2">
              {{ sumObj.sum }}
            </span>
          </view>
          <view class="f-row p-r f-cc mr-[4rpx]" :style="sizeStyle" :class="sumObj.size">
            <umy-img class="p-a w-[100%] h-[100%]" :src="oddeven(sumObj.size == 'S')"></umy-img>
            <span class="p-r z-2">
              {{ sumObj.size == 'L' ? $t('大') : $t('小') }}
            </span>
          </view>
          <view class="f-row p-r f-cc mr-[4rpx]" :style="sizeStyle" :class="sumObj.oddeven">
            <umy-img class="p-a w-[100%] h-[100%]" :src="oddeven(sumObj.size == 'odd')"></umy-img>
            <span class="p-r z-2">
              {{ sumObj.oddeven == 'odd' ? $t('单') : $t('双') }}
            </span>
          </view>
        </view>
      </div>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { rgbValue, oddeven, imgitemBg, pkResult } from '.';
import ItemOther from './ItemOther.vue';
const props = withDefaults(
  defineProps<{
    result: (number | string)[];
    SumBsBorder?: number;
    BsBorder?: number;
    size?: string[] | string;
    time?: string;
    issue?: string;
    showTip?: { [k in any]: boolean };
    leftWidth?: string;
    showTyp?: 'number' | 'pk'[];
    showLeft?: boolean;
  }>(),
  { leftWidth: '200rpx', showLeft: false, size: '52rpx', showTyp: 'number' }
);
const sizeStyle = computed(() => {
  if (typeof props.size == 'string') {
    return {
      width: props.size || '52rpx',
      height: props.size || '52rpx'
    };
  } else if (props.size && props.size.length) {
    return {
      width: props.size[0] || '52rpx',
      height: props.size[1] || '52rpx'
    };
  } else {
    return {};
  }
});

const sumObj = computed(() => {
  const sum = (props.result || []).map((x) => +x).reduce((acc, cur) => acc + cur, 0);
  const oddeven = sum % 2 == 0 ? 'even' : 'odd';
  const size = sum >= (props.SumBsBorder || (3 * 9) / 2) ? 'L' : 'S';
  return {
    sum,
    size,
    oddeven
  };
});
</script>

<style lang="scss" scoped>
.item_0 {
  color: #b5b1c6;
  background-color: #f7fbff;
  border: #b5b1c6 solid 2rpx;
  border-radius: 50%;
}
.item_22 {
  color: #18c66b;
  background-color: #e7fbef;
  border-radius: 50%;
  border: #18c66b solid 2rpx;
}
.item_23 {
  color: #ff6363;
  background-color: #ffefef;
  border-radius: 50%;
  border: #ff6363 solid 2rpx;
}
.item_1 {
  color: #0094ef;
  background-color: #e7f7ff;
  border-radius: 50%;
  border: #0094ef solid 2rpx;
}
</style>
