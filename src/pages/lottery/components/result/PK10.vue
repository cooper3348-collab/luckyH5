<template>
  <view class="f-row f-a-c">
    <view v-if="showLeft" class="f-col f-s" :style="{ width: leftWidth }">
      <view class="fz-12 font-[600]">{{ issue }}</view>
      <view class="fz-11">{{ time?.slice(-14) }} </view>
    </view>
    <view class="f-row f-g" :class="showLeft ? 'f-cc' : 'f-a-c j-s-e'">
      <div v-show="showTyp == 'number'">
        <view class="f-row f-a-c">
          <view
            class="f-row p-r f-cc fz-12 leading-[24rpx] font-[600] bg-size-[100%,100%]"
            :style="{ ...sizeStyle, opacity: Object.keys(showTip || {}).length == 0 || showTip?.[+item] ? 1 : 0.6 }"
            v-for="item in result"
            :key="item"
          >
            <umy-img class="p-a w-[100%] h-[100%]" :src="imgitemBg.PK10(+item).src"></umy-img>
            <span class="p-r z-2 text-[#fff]">
              {{ item }}
            </span>
          </view>
        </view>
      </div>
      <div v-show="showTyp != 'number'">
        <ItemOther class="f-row f-cc f-g" :showTyp="showTyp" :size="sizeStyle" :BsBorder="BsBorder" :result="result" TypCode="PK10" />
      </div>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { rgbValue, oddeven, imgitemBg } from '.';
import ItemOther from './ItemOther.vue';

const props = withDefaults(
  defineProps<{
    result: (number | string)[];
    BsBorder?: number;
    size?: string[] | string;
    time?: string;
    issue?: string;
    showTip?: { [k in any]: boolean };
    leftWidth?: string;
    showTyp?: 'number' | 'pk' | 'oddeven' | 'size';
    showLeft?: boolean;
  }>(),
  { leftWidth: '190rpx', showLeft: false, size: '48rpx', showTyp: 'number' }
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

<style lang="scss" scoped></style>
