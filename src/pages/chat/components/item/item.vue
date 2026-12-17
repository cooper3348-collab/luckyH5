<template>
  <view class="w_100 f-row f-a-c j-s-e pl-[30rpx] pr-[30rpx] h-[120rpx] fitem">
    <view class="f-row f-a-c">
      <img v-if="show" class="w-[84rpx] h-[84rpx] over rounded-full" :src="imgSrc(src)" loading="lazy" @error="show = false" />
      <div v-else="show" class="w-[84rpx] h-[84rpx] f-row f-cc errorImg rounded-full"></div>
      <view class="name f-col ml-[20rpx]">
        <view class="f-row f-a-c fz-14">
          {{ name || $t('未知的') }}
        </view>
        <view v-if="subName" class="fz-12 f-row f-a-c text-[#bbb]">
          {{ subName }}
          <svg
            t="1730103639159"
            class="icon w-[40rpx] h-[40rpx]"
            v-if="copy"
            @tap.stop="textCopy(copy)"
            viewBox="0 0 1024 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="1509"
            width="200"
            height="200"
          >
            <path
              d="M853.333333 224h-53.333333V170.666667c0-40.533333-34.133333-74.666667-74.666667-74.666667H170.666667C130.133333 96 96 130.133333 96 170.666667v554.666666c0 40.533333 34.133333 74.666667 74.666667 74.666667h53.333333V853.333333c0 40.533333 34.133333 74.666667 74.666667 74.666667h554.666666c40.533333 0 74.666667-34.133333 74.666667-74.666667V298.666667c0-40.533333-34.133333-74.666667-74.666667-74.666667zM160 725.333333V170.666667c0-6.4 4.266667-10.666667 10.666667-10.666667h554.666666c6.4 0 10.666667 4.266667 10.666667 10.666667v554.666666c0 6.4-4.266667 10.666667-10.666667 10.666667H170.666667c-6.4 0-10.666667-4.266667-10.666667-10.666667z m704 128c0 6.4-4.266667 10.666667-10.666667 10.666667H298.666667c-6.4 0-10.666667-4.266667-10.666667-10.666667v-53.333333H725.333333c40.533333 0 74.666667-34.133333 74.666667-74.666667V288H853.333333c6.4 0 10.666667 4.266667 10.666667 10.666667v554.666666z"
              fill="#16257c"
              p-id="1510"
            ></path>
            <path
              d="M576 416h-96V320c0-17.066667-14.933333-32-32-32s-32 14.933333-32 32v96H320c-17.066667 0-32 14.933333-32 32s14.933333 32 32 32h96V576c0 17.066667 14.933333 32 32 32s32-14.933333 32-32v-96H576c17.066667 0 32-14.933333 32-32s-14.933333-32-32-32z"
              fill="#16257c"
              p-id="1511"
            ></path>
          </svg>
        </view>
      </view>
    </view>
    <div class="f-row f-cc">
      <slot></slot>
    </div>
  </view>
</template>

<script lang="ts" setup>
import { imgSrc } from '@/api/axios';
import { ref } from 'vue';

defineProps<{
  name?: string;
  src?: string;
  copy?: string;
  subName?: string;
}>();
const show = ref(true);
const textCopy = (data: string) => {
  uni.setClipboardData({
    data: data,
    success: function () {
      console.log('success');
    }
  });
};
const getSrc = (s?: string) => imgSrc(s || '');
</script>

<style scoped lang="scss">
.errorImg {
  background-color: rgb(253, 176, 26);
  background-image: url(@/static/home/chatRoom.png);
  background-size: 52rpx 52rpx;
  background-position: center;
  background-repeat: no-repeat;
}
.fitem {
  // box-shadow: 4rpx 4rpx 12rpx 0 rgba(0, 0, 0, 0.1), -2rpx -2rpx 6rpx 0 rgba(0, 0, 0, 0.05);
  background-color: #fff;
  margin-bottom: 2rpx;
}
.dark {
  .fitem {
    background-color: #31343b;
    box-shadow: none;
  }
}
.dark_green {
  .fitem {
    background-color: #31343b;
    box-shadow: none;
  }
}
</style>
