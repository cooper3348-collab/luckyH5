<template>
  <umy-theme class="lottery text-[#000]">
    <view-head>
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </view-head>
    <div class="h-[94rpx] f-row f-cc bg-[#eee]">{{ $t('选择') + $t(!query.oneShare ? '分享' : '转发') }}</div>
    <scroll-view scroll-y class="scroll-content h-[var(--layout-nonav-view-h)]">
      <nut-checkbox-group v-model="shares">
        <nut-cell-group>
          <template #title>
            <div class="f-row f-a-c j-s-e ml-[20rpx]">
              <p>{{ $t(!query.oneShare ? '分享' : '转发') + $t('到群聊') }}</p>
              <!-- <van-button class="share_box" @tap.stop="groupShare">
                {{ $t('全选') }}
              </van-button> -->
            </div>
          </template>
          <PageGroup share>
            <template #share="{ item }">
              <nut-button style="--van-button-default-height: 28px" v-if="query.oneShare" type="primary" @tap.stop="groupShare(item)">
                {{ $t('转发') }}
              </nut-button>
              <div class="w-[60rpx] h-[60rpx]" v-else>
                <nut-checkbox :label="JSON.stringify([item, 'group'])" class="group_share_box w-[30px] h-[30px]" icon-size="26px"></nut-checkbox>
              </div>
            </template>
          </PageGroup>
        </nut-cell-group>
        <nut-cell-group>
          <template #title>
            <div class="f-row f-a-c j-s-e ml-[20rpx]">
              <p>{{ $t(!query.oneShare ? '分享' : '转发') + $t('到私聊') }}</p>

              <!-- <van-button class="share_box" @tap.stop="friendShare">
                {{ $t('全选') }}
              </van-button> -->
            </div>
          </template>
          <PageFriend share>
            <template #share="{ item }">
              <nut-button style="--van-button-default-height: 28px" v-if="query.oneShare" type="primary" @tap.stop="friendShare(item)">
                {{ $t('转发') }}
              </nut-button>
              <div class="w-[30px] h-[30px]" v-else>
                <nut-checkbox :label="JSON.stringify([item, 'friend'])" class="friend_share_box w-[30px] h-[30px]" icon-size="26px"></nut-checkbox>
              </div>
            </template>
          </PageFriend>
        </nut-cell-group>
      </nut-checkbox-group>
    </scroll-view>
    <div v-if="!query.oneShare" style="width: 100%; position: fixed; bottom: 32rpx" class="f-row f-cc">
      <nut-button type="primary" :loading="sending" @tap.stop="shareInfo" :disabled="!shares.length" style="width: 300px">
        {{ $t('分享') }}{{ shares.length ? `(${shares.length})` : '' }}
      </nut-button>
    </div>
  </umy-theme>
</template>

<script lang="ts" setup>
import PageGroup from './components/page/group.vue';
import PageFriend from './components/page/friend.vue';
import { useChat, useConfig, useLotteryData as useLottery, useUser } from '@/store';
import { ref } from 'vue';
import { type userInfo } from '@/api/im/friend';
import { v4 as uuidv4 } from 'uuid';
import { EMsgTyp, type Msg } from '@/api/im/message';
import WsChat from '@/api/im/ws';
import { type groupDetail } from '@/api/im/group';
import viewHead from '@/pages/view/head.vue';
import { t } from '@/i18n';
import UmyTheme from '@/components/umy-theme.vue';
import { goReplace } from '@/utils/route';

const mChat = useChat();
mChat.init();
const shares = ref([]);
const mLottery = useLottery();
const userStore = useUser();

import { useQuery } from '@/utils/useQuery';
const query = useQuery((options) => {});
const goBack = () => {
  uni.navigateBack();
};
function groupShare(item: groupDetail) {
  goReplace({
    url: '/pages/chat/chat',
    query: { Code: item.Code, Name: item.Name, Background: item.Background, oneShare: query.value.oneShare }
  });
}

function friendShare(item: userInfo) {
  goReplace({
    url: '/pages/chat/chat',
    query: { Code: item.Account, Name: item.NickName || t('好友'), Type: 'friend', oneShare: query.value.oneShare }
  });
}

const mShares = () => {
  const data = shares.value.map((x) => JSON.parse(x) as [userInfo | groupDetail, 'friend' | 'group']);
  const friends = (data.filter((x) => x[1] == 'friend') || [])?.map((x) => x[0] as userInfo);
  const groups = (data.filter((x) => x[1] == 'group') || [])?.map((x) => x[0] as groupDetail);
  return {
    friends,
    groups
  };
};
const sending = ref(false);
const shareBet = (ws: { sendMsg: (msg: Msg) => void }, uuid: string) => {
  if (sending.value) {
    return;
  }
  sending.value = true;
  const share = mLottery.getBetBasketJson;
  console.log(share);
  const mSharesData = mShares();
  const mConfig = useConfig();

  if (share?.result && share?.bet && Object.keys(share.result)?.length > 0 && Object.keys(share.bet)?.length > 0) {
    const content = {
      user: userStore.user,
      shareItem: share
    };

    if (mSharesData.friends.length) {
      ws.sendMsg({
        ReqId: uuid,
        Sender: userStore.user.Account,
        // Token: userStore.token,
        Receiver: mSharesData.friends.map((c) => c.Account).join(','),
        MsgTyp: EMsgTyp.MSG_TYP_SHARE_FRIEND,
        ContentType: 1,
        UserDefType: 1, // 注单 分享2
        Content: JSON.stringify(content),
        SendAt: new Date().getTime()
      });
      mLottery.oldBasket = {} as ILotteryBetAdd;
      mLottery.betResult = {} as OLotteryBetAdd;
    }
    if (mSharesData.groups.length) {
      ws.sendMsg({
        ReqId: uuid,
        Sender: userStore.user.Account,
        // Token: userStore.token,
        Receiver: mSharesData.groups.map((c) => c.Code).join(','),
        MsgTyp: EMsgTyp.MSG_TYP_SHARE_GROUP,
        ContentType: 1,
        UserDefType: 2, // 注单 分享2
        Content: JSON.stringify(content),
        SendAt: new Date().getTime()
      });
    }
    if (mSharesData.groups.length + mSharesData.friends.length == 1) {
      // mChat.ws?.close();
      if (mSharesData.groups.length) {
        goReplace({
          url: '/pages/chat/chat',
          query: { Code: mSharesData.groups[0].Code, Name: mSharesData.groups[0].Name, Background: mSharesData.groups[0].Background }
        });
      } else {
        goReplace({
          url: '/pages/chat/chat',
          query: {
            Code: mSharesData.friends[0].Account,
            Name: mSharesData.friends[0].NickName || t('好友'),
            Type: 'friend'
          }
        });
      }
    } else {
      mConfig.setNavName('TAB1');
      goReplace({
        url: '/pages/view/index'
      });
    }
    sending.value = false;
  } else {
    uni.showToast({ title: t('注单错误，分享失败！') });
    sending.value = false;
  }
};

function shareInfo() {
  const uuid = uuidv4();
  if (mChat.ws) {
    shareBet(mChat.ws, uuid);
  } else {
    mChat.ws = WsChat();
    // 检测连接 并发送
    mChat.ws.open(() => {
      shareBet(mChat.ws!, uuid);
    });
  }
  mChat.ws.setInfo((_infoData) => {});
}
</script>

<style scoped lang="scss">
.share_box {
  line-height: 30px;
  height: 30px;
  font-size: 12px;
}
</style>
