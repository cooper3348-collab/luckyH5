<template>
  <view class="f-col py-[24rpx] bg-[white] h-[100%]">
    <view v-for="k in muens" :key="k.text" class="f-row px-[26rpx] f-a-c j-s-e h-[102rpx]" @tap="handleTap(k)">
      <view class="f-row f-a-c flex-1">
        <umy-img :src="k.id" class=" h-[38rpx] mr-[24rpx]" />
        <b class="text-[#404565] fz-15 flex-1">{{ $t(k.text) }}</b>
      </view>
      <umy-item-right />
    </view>
  </view>
</template>

<script setup lang="ts">

import { inject, type Ref, ref } from "vue";
const navCode = inject<Ref<string>>('navCode');
const navTitle = inject<Ref<string>>('headTitle');
const bind = inject<Ref<Record<string, any>>>('bind')
const muens = [
  {
    page: 'agentWallet',
    id: '/static/venture/icon/1.png',
    text: '<t=代充钱包'
  },
  {
    page: 'finance',
    bind: { tap: 3 },
    id: '/static/venture/icon/2.png',
    text: '<t=游戏记录'
  },
  {
    page: 'coopHelpOrderPage',
    id: '/static/venture/icon/3.png',
    text: '<t=扶持红利记录'
  },
  {
    page: 'finance',
    bind: { tap: 2 },
    id: '/static/venture/icon/4.png',
    text: '<t=佣金报表'
  },
  {
    page: 'agentRecord',
    id: '/static/venture/icon/5.png',
    text: '<t=代充记录' //
  },
  {
    page: 'finance',
    bind: { tap: 1 },
    id: '/static/venture/icon/6.png',
    text: '<t=平台报表'
  },
  {
    page: 'CommissionRecord',
    id: '/static/venture/icon/7.png',
    text: '<t=提成记录'
  },
  {
    page: 'MemberReport',
    id: '/static/venture/icon/8.png',
    text: '<t=会员报表'
  },
  {
    page: 'activationRecord',
    id: '/static/venture/icon/9.png',
    text: '<t=活动优惠'
  }
];
// 点击菜单项
function handleTap(k: any) {
  if (k.page) {
    bind.value = k.bind || {}
    navCode.value = k.page
    navTitle.value = k.text
    if (navCode.value == 'agentRecord') {
      uni.setStorageSync('agentRecord', 1)
    }

  }
}
</script>

<style lang="scss" scoped>
.orange .text-\[\#404565\] {
  color: #32343f !important;
}
</style>
