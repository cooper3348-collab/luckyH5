<template>
  <div class="w-[100%] h-[220rpx] px-[24rpx] py-[20rpx] f-row f-a-s borttbox">
    <div class="w-[48rpx] h-[48rpx] rounded-[48rpx]">
      <umy-img class="w-[48rpx] h-[48rpx]" :src="src"></umy-img>
    </div>
    <div class="w-[100%] h-[100%] ml-[12rpx] f-col">
      <div class="f-row f-a-e">
        <b class="fz-14 f-row">
          {{ title || '----' }}
        </b>
        <umy-fps class="ml-[20rpx] fz-18" :time="time || 0" />
        <!-- <nut-countdown style="font-size: 36rpx" :end-time="time || 0" custom-class=" ml-[20rpx] TNum" /> -->
      </div>
      <span class="fz-12 mt-[8rpx] mb-[12rpx] ordercolor f-row f-a-c">
        {{ order || '---' }}
      </span>
      <slot> </slot>
    </div>
    <uni-icons type="right" color="#000" size="40rpx" />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  title?: string;
  order?: string;
  time?: number;
  src: string;
}>();

// computed(() => formatSeconds(props.time ? Math.max(0, props.time - Date.now()) : 0));
</script>

<style lang="scss" scoped>
// .dark {
//   .borttbox + .borttbox {
//     border-top: 2rpx solid #454545;
//   }
//   .ordercolor {
//     color: #aaa;
//   }
// }
// .dark_green {
//   .borttbox + .borttbox {
//     border-top: 2rpx solid #454545;
//   }
//   .ordercolor {
//     color: #aaa;
//   }
// }
.borttbox + .borttbox {
  border-top: 2rpx solid #efefef;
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
</style>
