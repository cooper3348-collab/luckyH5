<template>
  <view class="w-[730rpx] p-r f-col bg-[#0000]">
    <umy-img src="/src/static/home/share/bg.png"></umy-img>
    <view class="p-a inset-[0_0] w-[100%] h-[100%] px-[64rpx] f-col j-s-e py-[70rpx_50rpx]">
      <span class="text-center w-[100%] fz-26 leading-[60rpx]"> {{ $t('分享赚钱') }} </span>
      <view v-for="item in list" :key="item.head" class="f-row f-a-c j-s-e">
        <view class="f-col w-[362rpx]">
          <span class="fz-20 pb-[22rpx]">
            {{ $t(item.head) }}
          </span>
          <span class="fz-13">
            {{ $t(item.msg) }}
          </span>
        </view>
        <umy-img :src="item.image" class="w-[194rpx] h-[194rpx]" :class="{ 'order-[-1]': item.order }" />
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  setup() {
    const list = [
      {
        head: '<t=您的一级会员',
        image: '/static/home/share/1.png',
        msg: '<t=透过您邀请加入的会员视为您的一级会员，会员进行各式游戏的投注均有回馈给您，是您荷包的一线帮手噢。'
      },
      {
        head: '<t=您的二级会员',
        image: '/static/home/share/2.png',
        order: true,
        msg: '<t=透过您的一级会员邀请加入的会员视为您的二级会员，会员投注时一样有回馈给您，是您荷包的二线帮手噢。'
      },
      {
        head: '<t=回馈拿不完',
        image: '/static/home/share/3.png',
        msg: '<t=所有给您的回馈皆是直接进户不需申请，分享赚钱现在就开始吧！'
      }
    ];
    return {
      list
    };
  }
});
</script>
