<template>
  <view class="f-col w_100 pb-[200rpx]">
    <!-- 群组骨架 -->

    <InfoItem v-if="groupLoading" v-for="i in 3" :key="'group-skeleton-' + i" skeleton />
    <!-- 群组内容 -->
    <template v-else>
      <nut-swipe v-for="item in list" :key="item.Code">
        <InfoItem
          :src="item.AvatarUrl"
          :info="item?.Msg?.Content ? transData(item.Msg) : item.Introduction || $t('会员昵称：最新发布的聊天信息')"
          :title="item.Name || $t('公共聊天室')"
          :num="item.UnReadCnt"
          :time="item?.Msg?.SendAt"
          :obj="item"
          @tap="goToChat(item, 2)"
          :skeleton="false"
        />
        <template #right>
          <nut-button style="height: 100%" type="primary" shape="square" @tap="delGroup(item.Code)">{{ $t('删除') }}</nut-button>
        </template>
      </nut-swipe>
    </template>

    <!-- 私聊骨架，仅在 groupLoaded 完成后才显示 -->
    <InfoItem v-if="friendLoading && canShowFriendList" v-for="i in 3" :key="'friend-skeleton-' + i" skeleton />
    <template v-else-if="canShowFriendList">
      <nut-swipe v-for="item in list0" :key="item.Account">
        <InfoItem
          :Head="item.Head"
          :Account="item.Account"
          :info="item?.Msg?.Content ? transData(item?.Msg) : $t('未读消息')"
          :title="(item.NickName || '--') + (item.Remark ? `（${item.Remark}）` : '')"
          :num="item?.UnReadCnt"
          :time="item?.Msg?.SendAt"
          :obj="item"
          @tap="goToChat(item, 1)"
          :skeleton="false"
        />
        <template #right>
          <nut-button style="height: 100%" type="primary" shape="square" @tap="delFriendMsg(item.Account, item?.Msg?.ReqId)">{{
            $t('删除')
          }}</nut-button>
        </template>
      </nut-swipe>
    </template>
    <!-- 私聊内容，仅当 canShowFriendList 为 true 时才显示 -->
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted, watch, watchEffect } from 'vue';
import { getMsgFriendlist } from '@/api/im/friend';
import { t } from '@/i18n';
import { useChat } from '@/store';
import { InfoItem } from '..';
import { goRoute } from '@/utils/route';
import { onShow } from '@dcloudio/uni-app';
const mChat = useChat();

const goToPage = (item: any) => {
  item.UnReadCnt = 0;
  // mChat.ws?.close();
  goRoute({ url: '/pages/chat/chat', query: { Code: item.Account, Name: item.Remark || item.NickName || t('好友'), Type: 'friend' } });
};
const goToPage2 = (item: any) => {
  item.UnReadCnt = 0;
  // mChat.ws?.close();
  goRoute({ url: '/pages/chat/chat', query: { Background: item.Background, Code: item.Code, Name: item.Name || t('公共聊天室'), Type: 'group' } });
};
//防抖
let inter = false;
function goToChat(item: any, typ: 1 | 2) {
  if (inter) return;
  inter = true;
  if (typ == 1) {
    goToPage(item);
  } else {
    goToPage2(item);
  }
  setTimeout(() => {
    inter = false;
  }, 1e3);
}
watch(
  () => mChat.isRead,
  async (read, old) => {
    if (read && read != old) {
      // getData();
    }
  }
);

const list0 = ref<any[]>([]);
const list = ref<any[]>([]);
const groupLoading = ref(true);
const friendLoading = ref(true);
const groupLoaded = ref(false);
const friendLoaded = ref(false);
const canShowFriendList = ref(false); // 控制是否显示好友列表
watch(
  () => [list.value.length, list0.value.length],
  ([l1, l2]) => {
    if (l1 + l2 == 0) {
      mChat.isRead = 0;
    }
  }
);

watchEffect(() => {
  const chats = mChat.getGroupMsgChats;

  groupLoading.value = false;
  groupLoaded.value = true;
  if (friendLoaded.value) canShowFriendList.value = true;

  // 如果 list 为空，先构建一次
  if (list.value.length === 0) {
    list.value = chats
      .map((x) => ({
        ...x,
        Msg: x.Msg || {},
        UnReadCnt: x.UnReadCnt || 0,
        AvatarUrl: x.AvatarUrl || '',
        Introduction: x.Introduction || ''
      }))
      .sort((a, b) => {
        return (b?.Msg?.SendAt || 0) - (a?.Msg?.SendAt || 0);
      });
    return;
  }

  // 遍历 chats 更新 list 中的对应项
  chats.forEach((chatItem) => {
    const oldItem = list.value.find((item) => item.Code === chatItem.Code);
    const newReqId = chatItem.Msg?.ReqId || '';
    if (!oldItem) {
      // 新增群组
      list.value.push({
        ...chatItem,
        Msg: chatItem.Msg || {},
        UnReadCnt: chatItem.UnReadCnt || 0,
        AvatarUrl: chatItem.AvatarUrl || '',
        Introduction: chatItem.Introduction || ''
      });
    } else {
      const oldReqId = oldItem.Msg?.ReqId || '';
      if (newReqId !== oldReqId) {
        console.log(chatItem);
        // oldItem.UnReadCnt=chatItem.UnReadCnt || 0
        // // 有新消息，更新内容
        Object.assign(oldItem, {
          ...chatItem,
          Msg: chatItem.Msg || {},
          UnReadCnt: chatItem.UnReadCnt || 0,
          AvatarUrl: chatItem.AvatarUrl || '',
          Introduction: chatItem.Introduction || ''
        });
      }
    }
  });

  // 删除本地已不存在的群组
  list.value = list.value.filter((item) => {
    return chats.find((c) => c.Code === item.Code);
  });

  // 重新排序
  list.value.sort((a, b) => {
    return (b?.Msg?.SendAt || 0) - (a?.Msg?.SendAt || 0);
  });
});

``;

function delGroup(code: string) {
  // 删除群组逻辑
  console.log('删除群组');
  mChat
    .delChatGroupMsg(code)
    .then(() => {
      // 删除成功后，重新加载群组数据
    })
    .catch((error) => {
      console.error('删除群组失败:', error);
    });
}

function delFriendMsg(account: string, msg: string) {
  // 删除群组逻辑
  console.log('删除群组');
  mChat
    .delChatFriendMsg(account, msg)
    .then(() => {
      // 删除成功后，重新加载群组数据
      list0.value = list0.value.filter((item) => item.Account !== account);
    })
    .catch((error) => {
      console.error('删除群组失败:', error);
    });
}
const transData = (Msg: any) => {
  let obj: any = {};
  try {
    obj = JSON.parse(Msg.Content);
  } catch (error) {
    console.log(error);
  }
  if (Object.keys(obj).length === 0) {
    return Msg.Content;
  }
  if (obj?.shareItem) {
    // try {
    //   obj.shareItem = JSON.parse(obj.shareItem);
    // } catch (error) {
    //   console.log(error);
    // }
    return `【${t('分享注单')}】`;
  }
  if (obj?.ImRedPacketId) {
    return `【${t('福利红包')}】`;
  }
  if (obj?.PlanId) {
    return `【${t('计划')}】`;
  }

  if (Msg.ContentType === 2) {
    if (obj.messageType == 'video') {
      return `【${t('视频')}】`;
    }
    return `【${t('图片')}】`;
  }
  if (typeof obj.message === 'string' && obj.message.length > 0) {
    return obj.message;
  }

  return '';
};
// ✅ 加载群组数据
const getGroupData = async () => {
  mChat.apiGroupMsgList({ Idx: 1, Size: 20 }).then();
};

// ✅ 加载好友数据
const getFriend = async () => {
  try {
    const res = await getMsgFriendlist({ Idx: 1, Size: 20 });
    const newList: any[] = res.data?.List || [];

    // 遍历新数据，逐项更新或新增
    newList.forEach((newItem) => {
      const oldItem = list0.value.find((f) => f.Account === newItem.Account);
      const newReqId = newItem.Msg?.ReqId || '';
      if (!oldItem) {
        // 新增好友
        list0.value.push({
          ...newItem,
          Msg: newItem.Msg || {},
          UnReadCnt: newItem.UnReadCnt || 0,
          AvatarUrl: newItem.AvatarUrl || '',
          Introduction: newItem.Introduction || ''
        });
      } else {
        const oldReqId = oldItem.Msg?.ReqId || '';
        if (newReqId !== oldReqId) {
          // 有新消息，更新内容
          Object.assign(oldItem, {
            ...newItem,
            Msg: newItem.Msg || {},
            UnReadCnt: newItem.UnReadCnt || 0,
            AvatarUrl: newItem.AvatarUrl || '',
            Introduction: newItem.Introduction || ''
          });
        }
      }
    });

    // 删除已不在接口返回列表中的好友
    list0.value = list0.value.filter((item) => newList.find((f) => f.Account === item.Account));

    // 排序（最新消息优先）
    list0.value.sort((a, b) => {
      return (b?.Msg?.SendAt || 0) - (a?.Msg?.SendAt || 0);
    });
  } finally {
    friendLoading.value = false;
    friendLoaded.value = true;
    if (groupLoaded.value) canShowFriendList.value = true;
  }
};

// ✅ 并发加载群组与好友
const getData = () => {
  getGroupData();
  getFriend();
};
onShow(() => {
  getFriend();
});
onMounted(() => {
  groupLoaded.value = false;
  friendLoaded.value = false;
  canShowFriendList.value = false;
  groupLoading.value = true;
  friendLoading.value = true;
  getData();
});
</script>

<style lang="scss" scoped></style>
