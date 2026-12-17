<template>
  <view class="f-col f-a-c ">
      <umy-img :src="imgSrc(data)" class="w-[750rpx]"/>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import {invitePlanCfg} from "@/api/user";
import {ref} from "vue";
import {imgSrc} from "@/api/axios";
const data=ref({} as any)
function getHome() {
 data.value=uni.getStorageSync("shareDescDetail")
}
onShow(getHome);
</script>

<style lang="scss" scoped></style>
