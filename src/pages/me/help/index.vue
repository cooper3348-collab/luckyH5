<script setup lang="ts">

import { goRoute } from "@/utils/route";
import { t } from '@/i18n';
import UmyImg from "@/components/umy-img.vue";


const navigateToRule = () => {
  goRoute({
    url: `/pages/me/menu?name=lotteryRule&title=` + t('帮助中心')
  });
};

const navigateToService = () => {
  goRoute({
    url: `/pages/me/menu?name=service&title=` + t('客服')
  })
};

</script>

<template>
  <view class="f-col">
    <view class="bg-[white] mt-[29rpx] f-row f-a-c j-s-e pr-[26rpx] border-b-1 border-[#dadada78]"
      @tap="navigateToRule">
      <view class="f-row f-a-c">
        <umy-img src="@/static/electric_purple/help_rule.png" class="m-[26rpx] w-[40rpx]" />
        <text class="fz-14">{{ t('游戏玩法及倍率介绍') }}</text>
      </view>
      <umy-item-right />
    </view>
    <view class="bg-[white]  f-row f-a-c j-s-e pr-[27rpx]" @tap="navigateToService">
      <view class="f-row f-a-c">
        <umy-img src="@/static/electric_purple/help_service.png" class="m-[26rpx] w-[40rpx]" />
        <text class="fz-14">{{ t('联系客服') }}</text>
      </view>
      <umy-item-right />
    </view>
  </view>
</template>

<style lang="scss" scoped></style>
