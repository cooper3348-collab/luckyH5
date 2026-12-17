<script setup lang="ts">
// import { computed, onMounted, onUnmounted, ref } from "vue";
// import Empty from '@/components/Empty/index.vue';
import type { IMatchDetail, IMessageItem } from '@/api/fb';
import dayjs from 'dayjs';
import { useUser } from '@/store';
const userStore = useUser();

const props = defineProps<{
  matchDetail: IMatchDetail;
  messageList: IMessageItem[];
}>();

const isMe = (item: any) => {
  return item.Sender.UserName === userStore.user?.Account;
};

// const getImageUrl = (src: string) => {
//   return new URL(`../../../assets/images/head/${src}.png`, import.meta.url).href;
// };
</script>

<template>
  <div class="chatRoom">
    <template v-if="messageList.length > 0">
      <div v-for="item in messageList" :key="item.MsgId" class="chatItem" :class="isMe(item) && 'chatItem2'">
        <!-- <img :src="getImageUrl(item.Sender.UserHead)" class="head"  /> -->
        <div class="head" :class="['head_' + item.Sender.UserHead]" v-if="item.Sender.UserHead"></div>
        <umy-img class="head" src="@/static/lottery/me/head/1.png" v-else />
        <div class="right">
          <div class="line1">
            <div class="vip">{{ item.Sender.UserLevelName || 'VIP' }}</div>
            <div class="name">{{ item.Sender.UserName }}</div>
            <div class="date">
              {{ dayjs.unix(item.SendTime / 1000).format('YYYY-MM-DD HH:mm') }}
            </div>
          </div>
          <div class="line2">{{ item.Content }}</div>
        </div>
      </div>
    </template>
    <nut-empty :description="$t('暂时没有对话')" v-else />
  </div>
</template>

<style lang="scss" scoped>
.chatRoom {
  padding: 20rpx 30rpx 100rpx;

  .chatItem {
    display: flex;
    clear: both;
    .head {
      border-radius: 50%;
      width: 60rpx;
      height: 60rpx;
      margin-right: 16rpx;
    }

    .line1 {
      display: flex;
      font-size: 24rpx;
      height: 44rpx;
      align-items: center;
      margin-bottom: 4rpx;

      .vip {
        line-height: 36rpx;
        line-height: 36rpx;
        padding: 0 8rpx;
        border-radius: 20rpx;
        background: linear-gradient(90deg, rgb(75, 88, 240) 0%, rgb(16, 31, 112) 100%);
        margin-right: 24rpx;
        color: #fff;
        font-size: 22rpx;
        text-align: center;
      }

      .name {
        color: var(--theme-color, #0c186c);
        margin-right: 16rpx;
      }

      .date {
        color: rgb(153, 153, 153);
        margin-right: 16rpx;
      }
    }

    .line2 {
      height: 76rpx;
      line-height: 76rpx;
      border-radius: 12rpx;
      background-color: rgb(245, 245, 245);
      padding: 0 16rpx;
      display: inline-block;
    }
  }

  .chatItem2 {
    flex-direction: row-reverse;

    .line1 {
      flex-direction: row-reverse;
      .vip {
        margin-right: 0;
      }
    }
    .line2 {
      float: right;
    }
    .head {
      margin-left: 16rpx;
      margin-right: 0;
    }
  }
}
</style>
