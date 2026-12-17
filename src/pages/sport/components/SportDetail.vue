<script setup lang="ts">
import { onMounted, ref, computed, onUnmounted } from 'vue';
// import nut-empty from '@/components/nut-empty/index.vue';
import { getLangApi, t } from '@/i18n';
// import { showToast, useCurrentLang } from 'vant';
// import { GetDetailRequestBody, getMatchDetail, getChatNoticeList } from '@/api/match';
// import { useRouter, useRoute } from 'vue-router';
import { type IMatchDetail, getList, type ListItem, type GetDetailRequestBody, getMatchDetail } from '@/api/fb';
import { useUser as useUserStore } from '@/store';
import { useBetCart as useBetCartStore } from '@/store';
// import { findItemFun } from '@/views/Sport/util';

import GameInfo from '../Detail/GameInfo.vue';
import DetailBox from '../Detail/DetailBox.vue';
import ChatRoom from '../Detail/ChatRoom.vue';
// import { LanguageType, LanguageTypeJSON } from '@/enum/language';
import { findItemFun } from '../olympic';
import { getChatNoticeList } from '@/api/user';
import { goBack, goRoute } from '@/utils/route';
import { baseUrl } from '@/api/axios';
import { onLoad } from '@dcloudio/uni-app';

const showToast = (title: string) => uni.showToast({ title, icon: 'none' });
// const router = useRouter();
// const route = useRoute();
const userStore = useUserStore();
const betCartStore = useBetCartStore();
const { checkHasItem } = betCartStore;

const activeTab = ref('bet');
const betActiveTab = ref('a');
const collapseAll = ref(false);
const matchDetail = ref({} as IMatchDetail);
const matchList = ref([] as ListItem[]);
const visible = ref(false);

const isLogin = computed(() => !!userStore.user.Id);

// const host = window.location.host;
// const start = window.location.href.startsWith('https://') ? 'wss' : 'ws';
// const wsUrl = 'ws://18.163.200.211:9001/uapi/v2/ws';
const wsUrl = `${baseUrl.replace(/^http/, 'ws')}/uapi/v2/ws`;
const messageList = ref([]);
const msg = ref('');
const roomDetail: any = ref({});

const id = ref('');

function LanguageTypeJSON(k:string) {
  return  {
    /** ENGLISH */
    'en': 'ENG',
    /** CHINESE */
    'zh-cn': 'CMN'
  }[k] || 'CMN'
}

const getListData = (leagueId: number) => {
  getList({
    current: 1,
    languageType: LanguageTypeJSON(getLangApi()),
    orderBy: 0,
    isPC: true,
    leagueId,
    sportId: 1
  }).then((res) => {
    const { code, data } = res.data;
    if (code == 0 && data) {
      const { records = [] } = data;
      matchList.value = records;
    }
  });
};

const fetchData = () => {
  const payload: GetDetailRequestBody = {
    matchId: Number(id.value),
    languageType: LanguageTypeJSON(getLangApi())
  };
  getMatchDetail(payload).then((res) => {
    console.log('getList', res);
    if (res.data.code === 0) {
      matchDetail.value = res.data.data;
      getListData(matchDetail.value.lg.id);
      connectWebSocket();
    }
  });
  // 获取聊天室公告
  getChatNoticeList({
    MatchId: Number(id.value),
    Lang: getLangApi() as any
    // Typ: 0
  }).then((res) => {
    console.log('getChatNoticeList', res);
  });
};

const onCollapseAllClick = () => {
  collapseAll.value = !collapseAll.value;
};

function onClickLeft() {
  // router.back();
  goBack();
}
const onLeagueSelectorClick = () => {
  if (matchList.value.length > 0) {
    visible.value = true;
  } else {
    showToast(t('暂无更多比赛'));
  }
};

const onToolbarClick = () => {
  showToast(t('未定義行為'));
};
let socket: any;

// 连接 WebSocket
const connectWebSocket = () => {
  socket = uni.connectSocket({
    url: wsUrl,
    success: () => {
      console.log('WebSocket 连接发起成功');
    },
    fail: (err) => {
      console.error('WebSocket 连接失败', err);
    }
  });

  const [mtoken] = JSON.parse(localStorage.getItem('token') || '["",0]');

  socket.onOpen(() => {
    console.log('WebSocket 已连接');
    sendMessage({
      ClientMsgId: '001',
      UserId: userStore.user.Id,
      Group: isLogin.value ? 2 : 1,
      MctId: userStore.user.MctId || 2,
      MatchId: matchDetail.value.id,
      SendTime: new Date().getTime(),
      Type: 3,
      Content: mtoken || undefined,
      Seq: 0
    });
  });

  socket.onError((error) => {
    console.error('WebSocket 出错', error);
  });

  socket.onMessage((event) => {
    console.log('收到消息', event.data);
    const data = JSON.parse(event.data as string);
    if ([1, 2].includes(data.Type)) {
      messageList.value = messageList.value.concat(data);
    }
    if (data.Type === 3) {
      roomDetail.value = data;
    }
    if (data.Type === 400) {
      showToast(data.Content);
    }
  });

  socket.onClose(() => {
    console.log('WebSocket 已关闭');
  });
};

// 发送消息
const sendMessage = (data: any) => {
  if (socket) {
    socket.send({
      data: JSON.stringify(data),
      success: () => {
        console.log('消息已发送', data);
      },
      fail: (err) => {
        console.error('消息发送失败', err);
      }
    });
  } else {
    console.error('WebSocket 未连接');
  }
};

// 页面卸载时关闭连接
onUnmounted(() => {
  sendMessage({
    UserId: userStore.user.Id,
    Group: isLogin.value ? 2 : 1,
    MctId: userStore.user.MctId,
    MatchId: matchDetail.value.id,
    SendTime: new Date().getTime(),
    Type: 4
  });
  socket?.close();
});

// const sendMessage = (data: any) => {
//   if (socket.value && socket.value.readyState === WebSocket.OPEN) {
//     socket.value.send(JSON.stringify(data));
//   } else {
//     console.error('WebSocket 连接未建立');
//   }
// };

const send = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    sendMessage({
      // ClientMsgId: "001", // roomDetail.value.ClientMsgId,
      UserId: userStore.user.Id, //用户ID （可以不传，以登陆的token解析为准,后面的消息都不需要）
      Group: isLogin.value ? 2 : 1,
      MctId: userStore.user.MctId,
      MatchId: matchDetail.value.id,
      SendTime: new Date().getTime(),
      Type: 1, // 1 文本 2 跟单
      Content: msg.value
      // Seq: 0,
    });
    msg.value = '';
  }
};
const disabled = computed(() => {
  if (!isLogin.value) {
    return true;
  }
  return userStore.user?.Level?.Level < 3;
  // TODO ChatLock 这个禁言怎么都是禁言
  // return userStore.user?.Level?.Level < 3 || userStore.user?.Level?.ChatLock
});

onUnmounted(() => {
  sendMessage({
    // ClientMsgId: "001", //客户端消息ID （客户端根据自己情况确定是否要传）
    UserId: userStore.user.Id, //用户ID （可以不传，以登陆的token解析为准,后面的消息都不需要）
    Group: isLogin.value ? 2 : 1,
    MctId: userStore.user.MctId,
    MatchId: matchDetail.value.id,
    SendTime: new Date().getTime(),
    Type: 4
    // Content: localStorage.getItem("token") || undefined,
    //   Seq: 0,
  });
  socket.value.close();
});

// watch(lang, fetchData);

const showBet = (mksChild: any, opSon: any, mgItem: any, matchDetail: any, e: MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();
  console.log(matchDetail, mgItem);
  // if (isLogin.value) {
  // 暂时这样
  betCartStore.addItems([
    {
      unitStake: '',
      showKeyboard: false,
      gameItem: matchDetail,
      mksChild,
      opSon,
      mgItem
    }
  ]);
  // } else {
  // router.push({ name: 'login' })
  // }
};

onLoad((opt: any) => {
  id.value = opt.id;
  fetchData();
});
</script>

<template>
  <div id="sport-detail " class="h-[var(--layout-nonav-view-h)] over f-col bg-[#fff]" style="--nut-tab-pane-padding: 0">
    <view class="h-[88rpx] f-row f-cc fz-12 bg-[#eee] f-s p-r">
      <p @tap="onLeagueSelectorClick" class="p-[16rpx_24rpx] rounded-[20rpx] bg-[#fff] max-w-[680rpx] f-row f-cc">
        <span class="text-n1">
          {{ matchDetail?.lg?.na }}
        </span>
        <nut-icon name="triangle-down" custom-class="ml-[16rpx]" size="24rpx" />
      </p>
      <div class="f-row f-cc p-a right-[20rpx]" @tap="goRoute(`/pages/me/menu?name=record&tabIndex=3&title=` + $t('投注记录'))">
        <nut-icon name="horizontal-n" />
      </div>
    </view>
    <!--比賽動畫-->
    <section class="game-live p-r f-s h-[520rpx]">
      <GameInfo :data="matchDetail" class="mt-[20rpx]" />
      <!--曲線圖片-->
      <div class="toolbar p-a bottom-[0]">
        <div class="toolbar-actions" @tap="onToolbarClick">
          <umy-img src="@/static/lottery/icons/statics.svg" />
        </div>
        <umy-img src="@/static/lottery/sportDetail/toolbar.png" class="w-[100%]" />
      </div>
    </section>
    <scroll-view :scroll-y="true" class="h-[calc(var(--layout-nonav-view-h)-608rpx)]">
      <nut-tabs v-model="activeTab" line-width="0" auto-height animated  >
        <nut-tab-pane pane-key="bet" :title="$t('投注')" >
          <div v-if="matchDetail.mg?.length > 0" >
            <nut-tabs v-model="betActiveTab" line-width="0" title-scroll title-gutter="10" swipeable class="bet-sub-tabs" v-show="activeTab=='bet'">
              <template #nav-left>
                <umy-img
                    class="collapseAllBtn"
                    :class="{ rotated: !collapseAll }"
                    src="@/static/lottery/icons/collpase-all.svg"
                    @tap="onCollapseAllClick"
                    width="24"
                />
              </template>
              <nut-tab-pane key="all" :title="$t('所有盘口')" >
                <DetailBox :collapseAll="collapseAll" :odd-type="0" :matchDetail="matchDetail" />
              </nut-tab-pane>
              <nut-tab-pane :title="child.nm" v-for="child in matchDetail.mg" :key="child.nm">
                <DetailBox :collapseAll="collapseAll" :odd-type="child.mty" :matchDetail="matchDetail" :oneItem="child" />
              </nut-tab-pane>
            </nut-tabs>
          </div>
          <nut-empty :description="$t('暂无数据')" v-else />
        </nut-tab-pane>

        <!--聊天-->
        <nut-tab-pane pane-key="chat" :title="$t('聊天')">
          <div>
            <ChatRoom :matchDetail="matchDetail" v-if="matchDetail.id" :message-list="messageList" />
          </div>
        </nut-tab-pane>

        <!--主播-->
        <nut-tab-pane pane-key="anchor" :title="$t('主播')">
          <div>
            <nut-empty :description="$t('敬请期待')" image="error" />
          </div>
        </nut-tab-pane>

        <!--預測-->
        <nut-tab-pane pane-key="predict" :title="$t('预测')">
          <div>
            <nut-empty :description="$t('敬请期待')" image="error" />
          </div>
        </nut-tab-pane>
      </nut-tabs>
    </scroll-view>

    <nut-popup v-model:visible="visible" position="bottom" round teleport="body">
      <div class="matchBottom bg-[#fff]">
        <div class="bottomBox">
          <div class="lgTitle">{{ matchDetail?.lg?.na }}</div>
          <nut-icon name="close" @tap="visible = false" size="30rpx" class="close" />
          <nut-row class="line1">
            <nut-col span="8">
              <div class="lgBtn active">{{ $t('独赢') }}</div>
            </nut-col>
            <nut-col span="8">
              <div class="lgBtn">{{ $t('让局') }}</div>
            </nut-col>
            <nut-col span="8">
              <div class="lgBtn">{{ $t('大小') }}</div>
            </nut-col>
          </nut-row>
          <div class="lgTitle2">{{ matchDetail?.lg?.na }}</div>
          <div v-for="item in matchList" class="matchItem">
            <div class="flex itemLine1">
              <div>{{ $t('盘2 局3') }}</div>
              <div class="tmsText">
                {{ item.tms ?? '0' }}
                <van-icon name="arrow" size="10" />
              </div>
            </div>
            <div class="flex itemLine2">
              <div class="itemLeft">
                <div v-for="child in item.ts">{{ child.na }}</div>
              </div>
              <div class="flex">
                <umy-img
                  src="@/static/lottery/game/lock.png"
                  alt=""
                  v-if="item.mg.length === 0 || !findItemFun(item, 1005) || findItemFun(item, 1000).mks[0].op[0].od < 0"
                  class="lockImg"
                />
                <div
                  class="rightItem"
                  v-else
                  @tap="(e) => showBet(findItemFun(item, 1005).mks[0], findItemFun(item, 1005).mks[0].op[0], findItemFun(item, 1005), item, e)"
                  :class="checkHasItem(findItemFun(item, 1005).mks[0].id, findItemFun(item, 1005).mks[0].op[0]) && 'chooseActive'"
                >
                  <div>{{ $t('主') }}</div>
                  <div class="odd">{{ item.mg.length > 0 ? findItemFun(item, 1005)?.mks[0].op[0].bod : '-' }}</div>
                </div>
                <umy-img
                  src="@/static/lottery/game/lock.png"
                  alt=""
                  v-if="item.mg.length === 0 || !findItemFun(item, 1005) || findItemFun(item, 1000).mks[0].op[1].od < 0"
                  class="lockImg"
                />
                <div
                  class="rightItem"
                  v-else
                  @tap="(e) => showBet(findItemFun(item, 1005).mks[0], findItemFun(item, 1005).mks[0].op[1], findItemFun(item, 1005), item, e)"
                  :class="checkHasItem(findItemFun(item, 1005).mks[0].id, findItemFun(item, 1005).mks[0].op[1]) && 'chooseActive'"
                >
                  <div>{{ $t('客') }}</div>
                  <div class="odd">{{ item.mg.length > 0 ? findItemFun(item, 1005)?.mks[0].op[1].bod : '-' }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nut-popup>
  </div>
</template>

<style scoped lang="scss">
.dark {
  #sport-detail {
    background-color: #202125;
    .header-btn {
      color: #fff;
    }
    :deep(.van-tabs) {
      .van-tabs__nav {
        --van-tabs-nav-background: #000;
      }
      .van-tab--active.tab-item .van-tab__text > div,
      .van-tab--active.sub-tab-item .van-tab__text > div {
        background-color: #b9a37a;
      }
    }
  }
}
.dark_green {
  #sport-detail {
    background-color: #202125;
    .header-btn {
      color: #fff;
    }
    :deep(.van-tabs) {
      .van-tabs__nav {
        --van-tabs-nav-background: #000;
      }
      .van-tab--active.tab-item .van-tab__text > div,
      .van-tab--active.sub-tab-item .van-tab__text > div {
        background-color: #c9fc01;
        color: #000;
      }
    }
  }
}
#sport-detail {
  background: #ffffff;
}

:deep(.detail-box) {
  min-height: 50vh;
  background: #0000;
}
.game-live {
  display: flex;
  flex-direction: column;
  position: relative;
  box-sizing: border-box;

  .toolbar {
    position: absolute;
    bottom: 0;

    .toolbar-actions {
      position: absolute;
      display: flex;
      width: 100%;
      justify-content: center;
      padding: 20rpx 0 0 0;
    }
  }
}

:deep(.nut-tabs__titles-item) {
  padding: 0 20rpx;
}
.nut-tab-pane {
  &.tab-item .van-tab__text > div,
  &.sub-tab-item .van-tab__text > div {
    font-size: 28rpx;
    height: 60rpx;
    width: 160rpx;
    border-radius: 200rpx;
    color: rgb(51, 51, 51);
    background: #ffffff;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  &--active.tab-item .van-tab__text > div,
  &--active.sub-tab-item .van-tab__text > div {
    background: var(--theme-color, #0c186c);
    color: #ffffff;
  }

  &.sub-tab-item .van-tab__text > div {
    width: fit-content;
    padding: 20rpx;
  }
}

.bet-sub-tabs :deep(.van-tabs__wrap) {
  box-shadow: 0 20rpx 20rpx -12rpx rgba(0, 0, 0, 0.1);
}

.bet-sub-tabs :deep(.van-tabs__content) {
  margin-top: 20rpx;
  margin-bottom: 20rpx;
}

.header-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 276rpx;

  // white-space: nowrap;
  // text-overflow: ellipsis;
  // overflow: hidden;
  padding: 0 8rpx;
  height: 52rpx;
  font-weight: normal;
  border-radius: 8rpx;
  box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(106, 106, 106, 0.18);
  font-size: 30rpx;
  margin: 6rpx;
  color: rgb(35, 38, 47);
}

.collapseAllBtn {
  transition: transform 0.3s ease-out;

  &.rotated {
    transform: rotate(180deg);
  }
}

.messageBox {
  color: rgb(153, 153, 153);
  z-index: 999;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  width: 100%;
  height: 100rpx;
  border-top: 2rpx solid #ccc;
  box-shadow: 0rpx 4rpx 12rpx rgba(177, 177, 177, 0.18);
  background-color: #fff;

  .boxes {
    position: relative;
    z-index: 999;
  }
}
.matchBottom {
  padding: 32rpx 0 0;
  .bottomBox {
    position: relative;
  }
  .lgTitle {
    text-align: center;
    font-size: 32rpx;
    line-height: 44rpx;
    color: rgb(35, 38, 47);
  }
  .close {
    position: absolute;
    right: 20rpx;
    top: 10rpx;
    font-size: 40rpx;
  }
  .line1 {
    margin: 30rpx 0rpx;
    padding-inline: 20rpx;
    .lgBtn {
      height: 64rpx;
      line-height: 60rpx;
      border: 2rpx solid rgb(229, 229, 229);
      text-align: center;
      border-radius: 200rpx;
      margin-inline: 6rpx;
    }
    .active {
      background-color: var(--theme-color, #0c186c);
      color: #fff;
      border: 0;
      line-height: 64rpx;
    }
  }
  .lgTitle2 {
    padding: 0 20rpx;
    line-height: 76rpx;
    box-shadow: 0rpx 4rpx 12rpx rgba(127, 127, 127, 0.25);
    margin-bottom: 16rpx;
  }
  .matchItem {
    margin: 16rpx 20rpx 0;
    padding-bottom: 30rpx;
    border-bottom: 2rpx solid rgb(238, 238, 238);
    .itemLine1 {
      line-height: 56rpx;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16rpx;

      .tmsText {
        height: 36rpx;
        color: #fff;
        background-color: var(--theme-color, #0c186c);
        padding: 0 10rpx;
        border-radius: 8rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 72rpx;
      }
    }
    .itemLine2 {
      justify-content: space-between;
    }
    .rightItem {
      background-color: rgb(247, 248, 249);
      height: 100rpx;
      width: 112rpx;
      border-radius: 8rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 24rpx;
      color: rgb(153, 153, 153);
      margin-left: 10rpx;
      .odd {
        color: #000;
        font-size: 30rpx;
        font-weight: bold;
      }
    }
    .chooseActive {
      color: #fff;
      background-color: var(--theme-color, #0c186c) !important;
      > div {
        color: #fff !important;
      }
    }

    .lockImg {
      width: 112rpx;
      height: 100rpx;
      margin-left: 10rpx;
    }
  }
}
:deep(.nut-tab-pane){
  overflow: unset !important;
}
:deep(.nut-tabs){
  overflow: unset !important;
}
</style>
