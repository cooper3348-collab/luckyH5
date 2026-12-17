<template>
  <view class="f-row f-a-c lhcbox" :class="{ leftWidth }">
    <view v-if="showLeft" class="f-col f-s left" :style="{ width: leftWidth }">
      <view class="fz-12 font-[600]">{{ issue }}</view>
      <view class="fz-11">{{ time?.slice(-14) }} </view>
    </view>
    <view class="f-row f-g" :class="showLeft ? 'f-cc' : 'f-a-c j-s-e'">
      <view class="f-row f-a-c">
        <view
          class="f-row mr-[4rpx] p-r f-cc lchItem fz-12 leading-[24rpx] font-[600] bg-size-[100%,100%]"
          :class="{ addIcon }"
          :style="{ ...sizeStyle, opacity: Object.keys(showTip || {}).length == 0 || showTip?.[+item] ? 1 : 0.6 }"
          v-for="item in result"
          :key="item"
        >
          <umy-img class="p-a w-[100%] h-[100%]" :src="imgitemBg.LHC(+item).src"></umy-img>
          <span class="p-r z-2 text-[#000]">
            {{ item }}
          </span>
          <span class="p-a l-[0] w-[100%] f-row f-cc h-[100%] fz-14 z-1" style="transform: translateY(80%)">
            {{ images[numKey(+item, time)] }}
          </span>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { rgbValue, oddeven, imgitemBg } from '.';
import { shengxiao } from './shengxiao';
const { numKey, images } = shengxiao();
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
    // showTyp?: 'number';
    showLeft?: boolean;
    addIcon?: boolean;
  }>(),
  { leftWidth: '200rpx', showLeft: false, size: '52rpx', addIcon: true }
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
.lchItem.addIcon {
  &:last-of-type {
    margin-left: 40rpx;
    &::before {
      content: '➕';
      position: absolute;
      width: 40rpx;
      height: 100%;
      color: #000;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      left: -40rpx;
    }
  }
}
.leftWidth {
  //   margin: 20rpx;
  .left {
    transform: translateY(20rpx);
  }
}
.lhcbox + .lhcbox {
  padding-top: 40rpx;
}
</style>
