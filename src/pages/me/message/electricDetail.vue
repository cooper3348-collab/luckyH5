<script setup lang="ts">
import { computed, ref } from 'vue';
import { getNoticeList, getMessageList, readMessage } from '@/api/user';
import { getLangApi, t } from '@/i18n';
import {useConfig, useTheme, useUser} from '@/store';
import { onShow, onLoad } from '@dcloudio/uni-app';
import { imgSrcReplace } from '@/utils/imgSrcReplace';
import dayjs from "dayjs";
import {goRoute} from "@/utils/route";
const data=ref({} as any)
const mConfig=useConfig()
onShow(() => {
  data.value=uni.getStorageSync('noticeDetail')||{}
});
const company = () => {
  let name = mConfig.getSys('SYS_NAME');
  if (!name) {
    name = uni.getStorageSync('name');
  }
  return name;
};

function formatTime(datetime) {
  if (!datetime) return '';

  const date = new Date(datetime);
  const now = new Date();

  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();

  if (
      y === now.getFullYear() &&
      m === now.getMonth() &&
      d === now.getDate()
  ) {
    // 今天 => “今天 HH:mm:ss”
    return t('今天')+` ${datetime.slice(11, 19)}`;
  }

  // 不是今天直接返回原格式：2025-04-15 09:51:16
  return datetime;
}

</script>

<template>
  <div class="h-[100%]">
    <scroll-view class="w-[100%] bg-[white] h-[100%]" scroll-y>
      <view class="pb-[20rpx]">
        <view class="messageCard mb-[20rpx]" >
          <view class="text-[#0f0f11c5] fz-18">{{ data.Title }}</view>
          <view class="text-[#888fb1] fz-15 mt-[28rpx]">{{company()+t('发布于: ')+formatTime(data.CreatedAt)}}</view>
          <view class=" bg-[#b5c5db]  h-[3rpx] mt-[28rpx]"/>
          <div class="text-[#0f0f118c] fz-14 mt-[34rpx] " v-html="data.Content" ></div>
        </view>
      </view>
    </scroll-view>
  </div>
</template>

<style lang="scss" scoped>
.empty-content {
  height: calc(100vh - 150rpx) !important;
}
.messageCard {

  padding: 24rpx 28rpx;
  border-radius: 16rpx;

  //   margin: 24rpx 20rpx;
  line-height: 40rpx;

  .title {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 26rpx;
  }
  .date {
    font-size: 28rpx;
    color: #999999;
    margin-bottom: 26rpx;
  }
  :deep(img) {
    max-width: 100% !important;
  }
  :deep(p),
  :deep(span) {
    width: 100% !important;
    text-wrap-mode: wrap !important;
    white-space: normal;
    word-break: break-all;
    overflow-wrap: break-word;
  }
}
</style>
