<template>
  <div class="w-[100%] h-[220rpx] px-[24rpx] py-[20rpx] f-row borttbox f-a-c">
    <div class="w-[120rpx] h-[120rpx] rounded-[120rpx]">
      <umy-img class="w-[120rpx] h-[120rpx]" :src="src"></umy-img>
    </div>
    <div class="w-[100%] h-[100%] ml-[20rpx] f-col f-j-c">
      <div class="f-col">
        <b class="fz-14 f-row">
          {{ title || '----' }}
        </b>
        <view class="f-row fz-14 f-a-c">
          <view class="fz-14 ordercolor">{{ $t('开奖倒数') }}</view>
          <umy-fps :time="time || 0" class="ml-[10rpx] fz-15" />
          <!-- <nut-countdown style="font-size: 30rpx" :end-time="time || 0" custom-class="ml-[10rpx] TNum" /> -->
        </view>
      </div>
      <span class="fz-12 mt-[4px] mb-[12rpx] ordercolor f-row f-a-c"> {{ $t('期号') }} {{ order || '---' }} </span>
      <slot> </slot>
    </div>
    <nut-button type="primary" size="normal" class="h-[60rpx] px-[72rpx]">{{ $t('投注') }}</nut-button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'openCard'
});
</script>

<script setup lang="ts">
defineProps<{
  title?: string;
  order?: string;
  time?: number;
  src: string;
}>();
</script>

<style lang="scss" scoped>
// .dark {
//   .borttbox + .borttbox {
//     border-top: 1px solid #454545;
//   }
//   .ordercolor {
//     color: #aaa;
//   }
// }
// .dark_green {
//   .borttbox + .borttbox {
//     border-top: 1px solid #454545;
//   }
//   .ordercolor {
//     color: #aaa;
//   }
// }
.borttbox + .borttbox {
  border-top: 1px solid #efefef;
}

.borttbox {
  &:first-of-type {
    border-radius: 30rpx 30rpx 0 0;

    &:last-of-type {
      border-radius: 30rpx;
    }
  }

  &:last-of-type {
    border-radius: 0 0 30rpx 30rpx;
  }
}

.ordercolor {
  color: #888;
}
:deep(.nut-button--primary) {
  height: 60rpx;
  padding: 0 72rpx;
  border-radius: 36rpx;
}
</style>
