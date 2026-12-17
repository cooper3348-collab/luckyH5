<template>
  <div class="w_100 f-row f-a-c p-[20rpx] pl-[30rpx] pr-[30rpx] lh-[11rpx] borr6 over infoItem">
    <img :src="getSrc(src)" class="w-[96rpx] h-[96rpx] mr-[20rpx] rounded-full over f-s img" v-if="src" />
    <view v-else class="mr-[20rpx] w-[96rpx] h-[96rpx]">
      <umy-avatar width="96rpx" font-size="16px" :user="{ Head: Head || '', Account: Account || '' }" :class="[skeleton ? '!bg-[#f2f3f5]' : '']" />
    </view>
    <view class="f-col j-s-e h-[96rpx] fight">
      <view class="fz-16 lh-[44rpx] f-row over j-s-e text-n-e" style="color: rgb(51 51 51)">
        <view class="over text-n-e">{{ title || (skeleton ? '' : $t('未知标题')) }}</view>
        <view class="fz-12 f-s ml-[8rpx]" style="color: rgb(153 153 153)" v-if="time">{{ dayjs(time).format('MM-DD HH:mm') }} </view>
      </view>
      <view class="f-row over f-s fz-14 j-s-e lh22">
        <view class="over fz-14 lh22 text-n-e" style="color: rgb(153 153 153)" v-if="info" >{{info}}</view>
        <view class="over fz-14 lh22 text-n-e" style="color: rgb(153 153 153)" v-else>{{ skeleton ? '' : $t('无') }}</view>
        <view v-if="num" class="numText">
          {{ num }}
        </view>
      </view>
    </view>
  </div>
</template>

<script lang="ts" setup>
import { showHtml } from '@/utils/imgSrcReplace';
import dayjs from 'dayjs';
import { imgSrc } from '@/api/axios';
defineProps<{
  name?: string;
  src?: string;
  Head?: string;
  Account?: string;
  title?: string;
  info?: string;
  num?: number | string;
  time?: any;
  obj?: any;
  skeleton?: boolean;
}>();
const getSrc = (s?: string) => imgSrc(s || '');
</script>

<style scoped lang="scss">
.dark {
  .infoItem {
    background-color: #31343b;
    margin-bottom: 2rpx;
    box-shadow: none;
  }
}
.dark_green {
  .infoItem {
    background-color: #31343b;
    margin-bottom: 2rpx;
    box-shadow: none;
  }
}
.fight {
  width: calc(100% - 116rpx);
  .numText {
    font-size: 12px;
    color: #fff;
    background-color: rgb(255, 62, 36);
    border-radius: 200rpx;
    height: 40rpx;
    line-height: 40rpx;
    padding: 0 12rpx;
    text-align: center;
  }
}
.img {
  background-color: rgb(253, 176, 26);
}
.errorImg {
  background-color: rgb(253, 176, 26);
  background-image: url(@/static/home/chatRoom.png);
  background-size: 52rpx 52rpx;
  background-position: center;
  background-repeat: no-repeat;
}
.infoItem {
  // box-shadow: 2px 2px 6px 0 rgba(0, 0, 0, 0.1), -1px -1px 3px 0 rgba(0, 0, 0, 0.05);
  margin-bottom: 2rpx;
  background-color: #fff;
}
</style>
