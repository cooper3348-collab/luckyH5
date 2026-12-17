<template>
  <umy-theme class="lottery text-[#000]">
    <view-head>
    </view-head>
    <view class="h-[94rpx] f-row f-cc bg-[#eee] p-r">
      <view>{{ query.typ == 'array' ? $t('添加微群') : $t('添加微友') }}</view>
      <view class="p-a inset-[0_0_0_0] px-[20rpx] f-row f-a-c j-s-e h-[100%] z-1 w-[100%]">
        <view>
          <uni-icons type="arrow-left" @tap="goBack" size="46rpx" />
        </view>
      </view>
    </view>
    <div class="f-col p-[20rpx] pt-[28rpx] h-[100%] back_box bg-[var(--theme-n-color-2,#eeeeee)]">
      <div class="f-col f-a-c p-[24rpx] bg-[var(--theme-n-color-3,#ffffff)]" v-if="query.typ != 'array'">
        <nut-input
          class="w-[100%] rounded-[12rpx] p-[32rpx] mb-[12rpx]"
          style="border: 1px solid #ededed"
          v-model="user.Uid"
          :placeholder="$t('请输入会员Id')"
        />
        <nut-input
          class="w-[100%] rounded-[12rpx] p-[16rpx] mb-[12rpx]"
          style="border: 1px solid #ededed"
          v-model="user.Account"
          :placeholder="$t('请输入会员账号')"
        />
        <nut-button
          type="primary"
          class="mt-[56rpx] mg-[24rpx] w-[100%]"
          :disabled="!user.Account && !user.Uid"
          color="var(--theme-color, #0c186c)"
          @tap.stop="addFriendApply"
        >
          {{ $t('添加') }}
        </nut-button>
      </div>
      <div v-else class="f-col f-a-c p-[24rpx]" style="background-color: #fff">
        <nut-input
          class="w-[100%] h-[88rpx] rounded-[12rpx] p-[32rpx] mb-[12rpx]"
          style="border: 2rpx solid #ededed"
          v-model="user.GroupCode"
          :placeholder="$t('请输入群编号')"
        />
        <nut-button
          type="primary"
          class="mt-[24rpx] mg-[24rpx] w-[100%]"
          @tap.stop="enterGroup"
          :disabled="!user.GroupCode"
          color="var(--theme-color, #0c186c)"
          >{{ $t('添加') }}</nut-button
        >
      </div>
    </div>
  </umy-theme>
</template>

<script lang="ts" setup>
import { inject, onMounted, reactive } from 'vue';
import { addFriend } from '@/api/im/friend';
import { t } from '@/i18n';
import { useChat } from '@/store';
import { UserEnterGroup } from '@/api/im/group';
import UmyTheme from '@/components/umy-theme.vue';
import { useQuery } from '@/utils/useQuery';
import viewHead from '@/pages/view/head.vue';
// import { goReplace } from '@/utils/route';
const query = useQuery((options) => {});
const user = reactive({
  Uid: '',
  Account: '',
  GroupCode: ''
});
const mChat = useChat();

onMounted(() => {
  mChat.init();
});

const goBack = () => {
  uni.navigateBack();
};

function enterGroup() {
  UserEnterGroup(user.GroupCode).then((res) => {
    if (res.status?.Code == 'ES_1000') {
      uni.showToast({ title: t('入群成功') });
      mChat.apiGroupList({ Idx: 1 });
      uni.navigateBack();
      // uni
      //   .showModal({
      //     title: t('入群成功'),
      //     content: t('是否跳转到群里列表'),
      //     showCancel: true,
      //     cancelText: t('继续添加'),
      //     confirmText: t('群列表')
      //   })
      //   .then((c) => {
      //     if (c.confirm) {
      //       goReplace(`/pages/view/index?nav=` + 'TAB1&tab=PageGroup');
      //     }
      //   });
    }
  });
}

function addFriendApply() {
  if (isNaN(+user.Uid)) {
    return uni.showToast({ icon: 'none', title: t('会员Id必须纯数字') });
  }
  addFriend({ Uid: +user.Uid, Account: user.Account }).then((x) => {
    if (x.status?.Code == 'ES_1000') {
      uni.showToast({ title: t('添加成功') });
      mChat.apiFriends({ Idx: 1 });
      uni.navigateBack();
      // uni
      //   .showModal({
      //     title: t('添加成功'),
      //     content: t('是否跳转到好友列表'),
      //     showCancel: true,
      //     cancelText: t('继续添加'),
      //     confirmText: t('好友列表')
      //   })
      //   .then((c) => {
      //     if (c.confirm) {
      //       goReplace(`/pages/view/index?nav=` + 'TAB1&tab=PageGroup');
      //     }
      //   });
    }
  });
}
</script>

<style scoped lang="scss"></style>
