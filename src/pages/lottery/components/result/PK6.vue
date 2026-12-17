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
            class="f-row mr-[4rpx] p-r f-cc fz-12 leading-[24rpx] font-[600] bg-size-[100%,100%]"
            :style="{
              ...sizeStyle,
              opacity: Object.keys(showTip || {}).length == 0 || showTip?.[+item] ? 1 : 0.6,
              width: `calc(${1.24} * ${sizeStyle.height})`
            }"
            v-for="item in result"
            :key="item"
          >
            <umy-img class="p-a w-[100%] h-[100%]" :src="imgitemBg.PK6(+item).src"></umy-img>
          </view>
        </view>
      </div>
      <div v-show="showTyp != 'number'">
        <ItemOther class="f-row f-cc f-g" :showTyp="showTyp" :size="sizeStyle" :BsBorder="BsBorder" :result="result" TypCode="PK6" />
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
    showTyp?: 'number' | 'pk' | 'oddeven' | 'size';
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
</script>

<style lang="scss" scoped>
.item_0 {
  color: #b5b1c6;
  background-color: #f7fbff;
  border: #b5b1c6 solid 1px;
  border-radius: 50%;
}
.item_22 {
  color: #18c66b;
  background-color: #e7fbef;
  border-radius: 50%;
  border: #18c66b solid 1px;
}
.item_23 {
  color: #ff6363;
  background-color: #ffefef;
  border-radius: 50%;
  border: #ff6363 solid 1px;
}
.item_1 {
  color: #0094ef;
  background-color: #e7f7ff;
  border-radius: 50%;
  border: #0094ef solid 1px;
}
</style>
