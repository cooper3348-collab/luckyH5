<script setup lang="ts">
import { ref, onMounted, computed, reactive } from 'vue';
import {
  getGroupUserPage,
  type groupUserInfo,
  UserExitGroup,
  pullUserToGroup,
  removeGroupUser,
  getGroupAdmin,
  imSetGroupUser,
  imSetGroupMsgCnt
} from '@/api/im/group';
import { useChat, useUser } from '@/store';
import { t } from '@/i18n';
import { getGroupAddUser } from '@/api/im/friend';
import { goRoute } from '@/utils/route';
import { useQuery } from '@/utils/useQuery';
import viewHead from '@/pages/view/head.vue';
import { electricHead } from '../view/heads';
const query = useQuery((options) => {});
const uChat = useChat();
const adminList = ref([] as groupUserInfo[]); // 群管理员列表
const list = ref<groupUserInfo[]>([]);
const userStore = useUser();
const showAll = ref(false);
// 弹窗
const keyword = ref('');
// const listAll = ref([] as groupUserInfo[]);
const show = ref(false);
const checkedList = ref([] as string[]);
const loading = ref(false);
const operateType = ref('');

const userIdx = ref(1);
const finished2 = ref(false);
const loading2 = ref(false);
const ShowGroupMsgCnt = ref(false);
const ShowGroupUser = ref(false);

onMounted(() => {
  // mChat.friends = [];
  // mChat.Counts.friends.idx = 0;
  getGroupAdmin({ GroupCode: `${query.value.Code}` }).then((res) => {
    adminList.value = res.data;
    console.log(adminList);
    uChat.getGroupChats
      .filter((item) => item.Code === query.value.Code)
      .forEach((item) => {
        ShowGroupMsgCnt.value = item.ShowGroupUserCnt;
        ShowGroupUser.value = item.ShowGroupUser;
        if (ShowGroupUser.value || isManager.value) {
          getData();
        } else {
          list.value = [...adminList.value];
        }
      });
  });
});

const onLoad3 = () => {
  if (showAll.value) {
    userIdx.value++;
    getData();
  }
};

const onLoad2 = () => {
  userIdx.value++;
  getData();
};
// 获取群成员列表
const getData = () => {
  if (loading2.value) {
    return;
  }
  if (userIdx.value == 1) {
    finished2.value = false;
  }
  loading2.value = true;
  getGroupUserPage({ GroupCode: `${query.value.Code}`, Account: keyword.value || undefined, Idx: userIdx.value, Size: 50 }).then((res) => {
    loading2.value = false;
    if (res.status?.Code === 'ES_1000') {
      if (userIdx.value == 1) {
        list.value = [];
      }
      const Rows = res.data?.Rows || [];
      list.value = [...list.value, ...Rows];
      if (list.value?.length >= res.data.Count) {
        finished2.value = true;
      }
    } else {
      finished2.value = true;
    }
  });
};

const handleShowAll = () => {
  if (ShowGroupUser.value || isManager.value) {
    showAll.value = !showAll.value;
    if (!finished2.value) {
      onLoad2();
    }
  }
};

const exitGroup = () => {
  UserExitGroup(`${query.value.Code}`).then((res: any) => {
    if (res.status.Code === 'ES_1000') {
      uni.showToast({
        title: t('退出成功'),
        icon: 'success',
        duration: 2000
      });
      uni.navigateBack({
        delta: 2
      });
    } else {
      uni.showToast({
        title: res.status.Msg || t('操作失败'),
        icon: 'none',
        duration: 2000
      });
    }
  });
};

const getName = (Account: string) => {
  return Account[0] + '***' + Account[Account?.length - 1];
};
const goToPage = () => {
  goRoute({
    url: '/pages/chat/limitConfig',
    query: { ...query.value }
  });
};

// 是否管理员
const isManager = computed(() => {
  if (adminList.value?.length > 0) {
    return !!adminList.value.find((item: groupUserInfo) => item.Account === userStore.user.Account && [1, 2].includes(item.MemberType));
  }
  return false;
});

function onSubKyword(e) {
  keyword.value = e;
  userIdx.value = 1;
  getData();
}

// 邀请
const handleInvite = () => {
  loading.value = true;
  pullUserToGroup({ GroupCode: `${query.value.Code}`, UserAccount: checkedList.value }).then((res: any) => {
    if (res.status.Code === 'ES_1000') {
      uni.showToast({
        title: t('操作成功'),
        icon: 'success',
        duration: 2000
      });
      getData();
      show.value = false;
      loading.value = false;
    } else {
      uni.showToast({
        title: res.status.Msg || t('操作失败'),
        icon: 'none',
        duration: 2000
      });
      loading.value = false;
    }
  });
};

// 移除
const handleDelete = () => {
  loading.value = true;
  removeGroupUser({ GroupCode: `${query.value.Code}`, UserAccount: checkedList.value }).then((res: any) => {
    if (res.status.Code === 'ES_1000') {
      uni.showToast({
        title: t('操作成功'),
        icon: 'success',
        duration: 2000
      });
      getData();
      show.value = false;
      loading.value = false;
    } else {
      uni.showToast({
        title: res.status.Msg || t('操作失败'),
        icon: 'none',
        duration: 2000
      });
      loading.value = false;
    }
  });
};
const dataAddUser = reactive({
  loading: false,
  finished: false,
  Idx: 0,
  lists: [] as any[],
  count: 0
});

async function getFriends(Idx: number) {
  if (dataAddUser.loading) {
    return;
  }
  dataAddUser.loading = true;
  dataAddUser.Idx = Idx;
  console.log(keyword.value);
  const data = await getGroupAddUser({
    GropCode: query.value.Code + '',
    Key: keyword.value ? keyword.value : undefined,
    Page: { Idx: dataAddUser.Idx, Size: 20 }
  });
  const lis = data.data?.Rows || [];
  if (data.status?.Code == 'ES_1000') {
    dataAddUser.count = data.data?.Count;
    if (Idx == 1) {
      dataAddUser.lists = lis; //data.data?.data?.Rows || [];
    } else {
      dataAddUser.lists.push(...lis);
    }
  }
  if (dataAddUser.count === dataAddUser.lists.length || lis.length == 0) {
    dataAddUser.finished = true;
  }
  dataAddUser.loading = false;
}

function onLoad() {
  getFriends(dataAddUser.Idx + 1);
}

function onLoadkKyword(e) {
  keyword.value = e;
  dataAddUser.Idx = 0;
  dataAddUser.finished = false;
  onLoad();
}

const operateUser = (type: string) => {
  checkedList.value = [];
  operateType.value = type;
  keyword.value = '';
  show.value = true;
};
const newList = computed(() => {
  const arr = [...list.value];
  return showAll.value ? arr : arr.splice(0, 5);
});
function setGroupUser(value: boolean) {
  imSetGroupUser({ Enable: value, GroupCode: `${query.value.Code}` }).then((res: any) => {
    if (res.status?.Code === 'ES_1000') {
      ShowGroupUser.value = value;
      uChat.init();
      uni.showToast({
        title: t('操作成功'),
        icon: 'success',
        duration: 2000
      });
    } else {
      uni.showToast({
        title: res.status?.Msg || t('操作失败'),
        icon: 'none',
        duration: 2000
      });
    }
  });
  console.log(value);
}
function setGroupMsgCnt(value: boolean) {
  imSetGroupMsgCnt({ Enable: value, GroupCode: `${query.value.Code}` }).then((res: any) => {
    if (res.status?.Code === 'ES_1000') {
      ShowGroupMsgCnt.value = value;
      uni.showToast({
        title: t('操作成功'),
        icon: 'success',
        duration: 2000
      });
      uChat.init();
    } else {
      uni.showToast({
        title: res.status?.Msg || t('操作失败'),
        icon: 'none',
        duration: 2000
      });
    }
  });
  console.log(value);
}
const goBack = () => {
  uni.navigateBack();
};
</script>

<template>
  <umy-theme class="lottery text-[#000]" v-slot="{ theme }">
    <template v-if="!['electric_purple','orange'].includes(theme)">
      <view-head>
        <view class="pr-[10rpx]" @tap="goBack">
          <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
        </view>
      </view-head>
      <div class="h-[94rpx] f-row f-cc bg-[#eee]">{{ $t('设置') }}</div>
    </template>
    <electricHead v-else :title="$t('设置')" />
    <div class="commonContent bg-[var(--theme-n-color-6,#eeeeee)]">
      <div class="flex line1 fz-14" @tap.stop="handleShowAll">
        <div>{{ $t('成员') }}</div>
        <div class="right" v-if="ShowGroupUser || isManager">
          {{ $t('查看所有成员') }}
          <nut-icon :name="!showAll ? 'rect-right' : 'rect-down'" :class="{ 'nut-icon-am-jump': showAll }" class="nut-icon-am-infinite" />
        </div>
      </div>
      <div class="p-r">
        <scroll-view scroll-y class="line2" @scrolltolower="onLoad3" lower-threshold="100">
          <view class="flex f-w pt-[10rpx]">
            <view v-for="item in newList" :key="item.Account" class="userItem">
              <umy-avatar :user="item" width="80rpx" />
              <view class="text text-[var(--theme-color-txt,#000)]">{{ item.NickName || getName(item.Account) }}</view>
            </view>

            <template v-if="isManager">
              <view class="userItem" style="opacity: 0" v-for="dd in 2" :key="'m' + dd">
                <view class="iconBtn"></view>
                <view class="text"></view>
              </view>
            </template>
          </view>
        </scroll-view>

        <div
          v-if="isManager"
          :class="[showAll ? 'h-[120rpx] pt-[8rpx]' : 'h-[148rpx]  pt-[8rpx]']"
          class="p-a w-[200rpx] right-[30rpx] but_data f-row"
          style="bottom: 0"
        >
          <div class="userItem">
            <div class="iconBtn f-row f-cc" @tap="operateUser('add')">
              <nut-icon name="plus" size="24" />
            </div>
            <div class="text"></div>
          </div>
          <div class="userItem">
            <div class="iconBtn f-row f-cc" @tap="operateUser('delete')">
              <nut-icon name="minus" size="24" />
            </div>
            <div class="text"></div>
          </div>
        </div>
      </div>

      <div class="flex line1">
        <div>{{ $t('微群名称') }}</div>
        <div class="right">
          {{ query.Name }}
          <nut-icon name="right" />
        </div>
      </div>
      <div class="flex line1" @tap="goToPage" v-if="isManager">
        <div>{{ $t('发言限制') }}</div>
        <div class="right">
          <nut-icon name="right" />
        </div>
      </div>
      <div class="flex line1" v-if="isManager">
        <div>{{ $t('显示成员数量') }}</div>
        <div class="right">
          <nut-switch v-model="ShowGroupMsgCnt" @change="setGroupMsgCnt" />
        </div>
      </div>
      <div class="flex line1" v-if="isManager">
        <div>{{ $t('显示成员列表') }}</div>
        <div class="right">
          <nut-switch v-model="ShowGroupUser" @change="setGroupUser" />
        </div>
      </div>
      <div class="line3">
        <div class="title">{{ $t('公告') }}</div>
        <div class="bottom flex">
          <div>{{ $t('公共区域请勿发联系方式与广告') }}</div>
          <nut-icon name="right" />
        </div>
      </div>
      <nut-popup v-model:visible="show" custom-class="h-[var(--layout-view-h)]" position="bottom" :style="{ padding: 0, maxWidth: '100%' }">
        <div class="searchContent f-col">
          <nut-navbar
            :title="operateType === 'add' ? $t('邀请新成员') : ''"
            :border="false"
            class="bg-[var(--theme-n-color-3,#ffffff)]"
            custom-color="#000"
          >
            <template #left>
              <nut-icon name="close" class="text-[var(--theme-color-txt,#000)]" @tap="show = false" />
            </template>
            <template #right>
              <nut-button
                v-if="operateType === 'delete'"
                size="small"
                type="primary"
                class="deleteBtn"
                :disabled="checkedList.length === 0"
                @tap="handleDelete"
                :loading="loading"
              >
                {{ $t('移除') }}
                {{ checkedList.length > 0 ? `(${checkedList.length})` : '' }}
              </nut-button>
            </template>
          </nut-navbar>

          <div class="flex searchArea f-s">
            <umy-search
              v-model="keyword"
              :placeholder="$t('请输入账号或备注')"
              @change="
                (e) => {
                  operateType == 'add' ? onLoadkKyword(e) : onSubKyword(e);
                }
              "
              background="#fff"
            />
          </div>
          <div class="userList f-g">
            <scroll-view v-if="operateType === 'add'" scroll-y class="scroll-area" @scrolltolower="onLoad" lower-threshold="100">
              <nut-checkbox-group v-model="checkedList">
                <view class="popItem" v-for="item in dataAddUser.lists || []" :key="item.Account">
                  <nut-checkbox :label="item.Account" />
                  <umy-avatar :user="item" width="80rpx" />
                  <view class="f-col text text-[var(--theme-color-txt,#000)]">
                    <view>{{ item.NickName }}</view>
                    <text>{{ item.Account }}</text>
                  </view>
                </view>
              </nut-checkbox-group>
            </scroll-view>

            <scroll-view v-else scroll-y class="scroll-area" @scrolltolower="onLoad2" lower-threshold="100">
              <nut-checkbox-group v-model="checkedList">
                <view class="popItem" v-for="item in list || []" :key="item.Account">
                  <nut-checkbox :label="item.Account" />
                  <umy-avatar :user="item" width="80rpx" />
                  <view class="f-col text text-[var(--theme-color-txt,#000)]">
                    <view>{{ item.NickName }}</view>
                    <text>{{ item.Account }}</text>
                  </view>
                </view>
              </nut-checkbox-group>
            </scroll-view>
          </div>
          <div class="btns f-s" v-if="operateType === 'add'">
            <nut-button type="primary" block @tap="handleInvite" :disabled="checkedList.length === 0" :loading="loading">
              {{ $t('立即邀请') }} （{{ checkedList.length }}）
            </nut-button>
          </div>
        </div>
      </nut-popup>
    </div>
  </umy-theme>
</template>

<style lang="scss" scoped>
:deep(.nut-button--primary) {
  --nut-white: #ffffff;
}
.line1 {
  height: 88rpx;
  align-items: center;
  justify-content: space-between;
  padding: 0 30rpx;
  margin-top: 2rpx;
  background-color: var(--theme-color-n-1, #ffffff);
  color: var(--theme-color-txt, #000);
  .right {
    color: var(--theme-color-txt, rgb(102, 102, 102));
  }
  .anime {
    transform: rotateZ(90deg);
  }
}
.line2 {
  display: flex;
  margin-top: 2rpx;
  margin-bottom: 16rpx;
  min-height: 160rpx;
  max-height: 656rpx;
  background-color: var(--theme-n-color-3, #ffffff);
  padding: 0 30rpx;
  font-size: 24rpx;
  align-items: center;
  overflow: auto;
  width: 100%;
  .userItem {
    text-align: center;
    width: calc((100% - 60rpx) / 7 - 20rpx);
    margin: 0 10rpx;
    .iconBtn {
      width: 80rpx;
      height: 80rpx;
      text-align: center;
      display: flex;
      border: 2rpx solid rgb(185, 185, 185);
      border-radius: 50%;
    }
    .text {
      font-size: 24rpx;
      line-height: 44rpx;
      height: 44rpx;
      margin-top: 4rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: center;
    }
  }
}

.but_data {
  .userItem {
    text-align: center;
    width: calc((100% - 60rpx) / 7 - 20rpx);
    margin: 0 10rpx;
    .iconBtn {
      font-size: 26rpx;
      width: 80rpx;
      height: 80rpx;
      text-align: center;
      border: 2rpx solid rgb(185, 185, 185);
      color: rgb(185, 185, 185);
      border-radius: 50%;
    }
  }
}

.line3 {
  margin-top: 16rpx;
  padding: 20rpx 30rpx;
  background-color: #fff;
  .title {
    font-size: 32rpx;
    margin-bottom: 20rpx;
  }
  .bottom {
    color: rgb(102, 102, 102);
    justify-content: space-between;
    align-items: center;
    height: 44rpx;
  }
}
.btn {
  position: absolute;
  bottom: 34rpx;
  left: 40rpx;
  right: 40rpx;
}

.searchContent {
  height: var(--layout-view-h);
  width: 100%;
  overflow: hidden;
  background-color: rgb(245, 245, 245);

  .deleteBtn {
    background-color: var(--theme-color, #0c186c);
    color: #fff;
    min-width: 130rpx;
    height: 60rpx;
    padding: 0;
    font-size: 28rpx;
  }

  .searchArea {
    height: 112rpx;
    align-items: center;
    padding: 0 20rpx;
    background-color: var(--theme-n-color-3, #ffffff);
  }

  .userList {
    // max-height: calc(100vh - 348rpx);
    overflow: hidden auto;
  }

  .popItem {
    display: flex;
    height: 120rpx;
    align-items: center;
    padding: 0 30rpx;
    margin-top: 2rpx;
    background-color: var(--theme-n-color-3, #ffffff);

    .text {
      margin-left: 20rpx;
      font-size: 32rpx;
    }
  }
  .btns {
    padding: 40rpx;
    background-color: #fff;
    bottom: 70rpx;
    left: 40rpx;
    right: 40rpx;
    z-index: 10;
  }
}
</style>
