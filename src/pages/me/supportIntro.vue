<template>
  <scroll-view scroll-y class="h-full  w-[100%]">
    <umy-img :src="imgSrc(data)" class="w-[100%]"></umy-img>
  </scroll-view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { imgSrc } from '@/api/axios';

const data = ref<any>({});
onShow(() => {
  const item = uni.getStorageSync('support')
  if (item.agnet) {
    if(item.High){
      data.value = item?.AgentSupportInfo?.HighSupportInfo?.RuleImage
    }else{
      data.value = item?.AgentSupportInfo?.NormalSupportInfo?.RuleImage
    }
  } else {
    if(item.High){
      data.value = item?.UserSupportInfo?.HighSupportInfo?.RuleImage
    }else{
      data.value = item?.UserSupportInfo?.NormalSupportInfo?.RuleImage
    }
  }
});
</script>

<style lang="scss" scoped>
.bgbox {
  background: linear-gradient(90deg, #933cf0, #d783fa);
}

.bgCBox {
  background: linear-gradient(0deg, #933cf0, #d783fa);
}
.borderBox {
  border: 2rpx solid #933cf0;
  border-radius: 30px;
}
</style>
