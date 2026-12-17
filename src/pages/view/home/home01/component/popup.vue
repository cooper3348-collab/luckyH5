<template>
  <umy-popup
    :modelValue="mUser.getWebAppDown"
    @update:modelValue="(bool: boolean)=>bool?undefined:mUser.showWebAppDown=false"
    popupClass="bg-[linear-gradient(rgb(255,255,255)0%,rgb(235,243,255)100%)] rounded-[24rpx] web_pop_content"
  >
    <view>
      <view class="web_pop_content_title">{{ $t('添加到屏幕') }}</view>
      <view class="line" />
      <view class="web_pop_content_item_top">
        <view class="web_pop_content_item_top_step">{{ $t('步骤') }}</view>
        <view class="web_pop_content_item_top_step_number">1</view>
      </view>
      <umy-img class="web_pop_content_image" src="/src/static/home/web_app_tip_image1.png" />
      <view class="web_pop_content_tip">{{ $t('点击分享') }}</view>
      <view class="web_pop_content_item_top">
        <view class="web_pop_content_item_top_step">{{ $t('步骤') }}</view>
        <view class="web_pop_content_item_top_step_number">2</view>
      </view>
      <view class="step2">
        <view>{{ $t('添加到主屏幕') }}</view>
        <umy-img src="/src/static/home/web_app_tip_image2.png" />
      </view>
      <view class="web_pop_content_tip">{{ $t('添加到主屏幕') }}</view>
      <view class="web_pop_content_item_top">
        <view class="web_pop_content_item_top_step">{{ $t('步骤') }}</view>
        <view class="web_pop_content_item_top_step_number">3</view>
      </view>
      <view class="step3">
        <view class="step_div">{{ $t('取消') }}</view>
        <view class="step_title">{{ $t('添加到主屏幕') }}</view>
        <view class="step_div step_right">{{ $t('更多') }}</view>
      </view>
      <view class="web_pop_content_tip">{{ $t('点击添加。它将被添加到您的主屏幕。') }}</view>
    </view>
    <umy-modal></umy-modal>
  </umy-popup>
</template>
<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'webapp_popup'
});
</script>

<script setup lang="ts">
import { useUser } from '@/store';
const mUser = useUser();
</script>

<style scoped>
.web_pop_content {
  background-color: white;
  border-radius: 20rpx;
  padding: 30rpx 24rpx 50rpx;
}
.web_pop_content_item_top {
  background-color: rgb(231 232 242);
  border-radius: 8rpx 8rpx 0rpx 0rpx;
  display: flex;
  padding-left: 16rpx;
  padding-top: 7rpx;
  padding-bottom: 7rpx;
}
.web_pop_content_item_top_step {
  color: rgb(51 51 51);
  font-size: 24rpx;
}
.web_pop_content_item_top_step_number {
  color: rgb(237 110 17);
  font-size: 24rpx;
  margin-left: 10rpx;
}
.web_pop_content_title {
  color: rgb(41 50 77);
  font-size: 32rpx;
  text-align: center;
}
.line {
  background-color: rgb(234 235 244);
  height: 2rpx;
  width: 100%;
  margin-top: 29rpx;
}
.web_pop_content_tip {
  color: rgb(68 79 111);
  font-size: 24rpx;
  margin-bottom: 28rpx;
}
.web_pop_content_image {
  height: 68rpx;
}
.step2 {
  background-color: rgb(77 77 80);
  height: 68rpx;
  border-radius: 0rpx 0rpx 8rpx 8rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 24rpx;
  padding-left: 24rpx;
  color: white;
  font-size: 22rpx;
}
.step2 img {
  width: 24rpx;
  height: 24rpx;
}

.step3 {
  background-color: rgb(77 77 80);
  height: 68rpx;
  border-radius: 0rpx 0rpx 8rpx 8rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 24rpx;
  padding-left: 24rpx;
  font-size: 22rpx;
}
.step_div {
  color: rgb(173 221 255);
}
.step_title {
  color: white;
}
.step_right {
  border-color: rgb(255 185 81);
  border-radius: 6rpx;
  padding: 6rpx;
  border-width: 4rpx;
}
</style>
