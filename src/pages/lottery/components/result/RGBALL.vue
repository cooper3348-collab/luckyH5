<template>
  <view class="f-row f-a-c">
    <view v-if="showLeft" class="f-col f-s" :style="{ width: leftWidth }">
      <view class="fz-12 font-[600]">{{ issue }}</view>
      <view class="fz-11">{{ time?.slice(-14) }} </view>
    </view>
    <view class="f-row " :class="showLeft ? 'f-cc' : 'f-a-c j-s-e'">
      <view class="f-row f-a-c">
        <view
          class="f-row mr-[4rpx] RGBALL text-[#fff] p-r f-cc fz-12 leading-[24rpx] font-[600] bg-size-[100%,100%]"
          v-for="item in result"
          :style="{ ...sizeStyle, opacity: Object.keys(showTip || {}).length == 0 || showTip?.[+item] ? 1 : 0.6 }"
          :key="item"
          :class="'RGBALL_' + item"
        >
          <span>{{ +item }}</span>
          <!-- <umy-img class="p-a w-[100%] h-[100%]" :src="imgitemBg.(+item).src"></umy-img> -->
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { rgbValue, oddeven, imgitemBg } from '.';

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
    showLeft?: boolean;
  }>(),
  { leftWidth: '200rpx', showLeft: false, size: '52rpx' }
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
</script>

<style lang="scss" scoped>
.RGBALL {
  border-radius: 160rpx;
  &_0,
  &_2,
  &_4,
  &_6,
  &_8 {
    b {
      color: #fff !important;
    }
    background-color: rgb(236 99 86) !important;
    border: 1px solid rgb(236 99 86);
  }

  &_1,
  &_3,
  &_5,
  &_7,
  &_9 {
    b {
      color: #fff !important;
    }
    border: 1px solid rgb(149 201 63);
    background: rgb(149 201 63) !important;
  }
  &_5,
  &_0 {
    background-image: linear-gradient(167deg, rgb(100 55 191) 50%, transparent 50%, transparent 100%) !important;
  }
}
</style>
