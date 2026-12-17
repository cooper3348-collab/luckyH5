<template>
  <view class="w-[100%] f-row rounded-[20rpx] bg-[#fff] f-a-c j-s-e p-[15rpx_20rpx] h-[120rpx] text-[var(--theme-n-color-4)]">
    <view class="f-col" @tap="mUser.isLogin ? undefined : mUser.popupSign('in')">
      <view class="fz-12">
        {{ $t('欢迎来到{url}', { url: mConfig.getSys('SYS_NAME') }) }}
      </view>
      <b class="fz-14 text-[var(--theme-n-color-1)]">{{ mUser.isLogin ? mUser.user.Account : $t('立即加入') }}</b>
    </view>
    <view class="f-row f-a-c">
      <view class="f-col f-cc pl-[44rpx]" v-for="item in right" @tap.stop="goRoute(item.h5tab.url + $t(item.name))" :key="item.name">
        <view class="bg-size-[100%_100%] w-[60rpx] h-[60rpx]" :class="'otehrbg-' + item.id"></view>
        <span class="fz-11">{{ $t(item.name) }}</span>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { useConfig, useUser } from '@/store';
import { defineComponent } from 'vue';
import { goRoute } from '@/utils/route';
import { t } from '@/i18n';

export default defineComponent({
  setup() {
    const right = [
      { id: 'cz', name: '<t=充值', h5tab: { url: '/pages/me/menu?name=replenish&title=' } },
      { id: 'tx', name: '<t=提现', h5tab: { url: '/pages/me/menu?name=withdraw&title=' } },
      { id: 'zz', name: '<t=余额', h5tab: { url: '/pages/me/menu?name=yuebao&title=' } }
    ];
    const mUser = useUser();
    const mConfig = useConfig();
    return {
      right,
      mUser,
      goRoute,
      mConfig
    };
  }
});
</script>

<style lang="scss" scoped></style>
