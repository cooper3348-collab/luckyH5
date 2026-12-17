<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useUser } from '@/store';
import { getUserRptInfo } from '@/api/user';
import dayjs from 'dayjs';
import viewHead from '@/pages/view/head.vue';
const mData = reactive<UserRptInfo>({});
const date = ref<Date[]>([new Date(), new Date()]);
const mUser = useUser();
const query = reactive<{
  StartTime?: string;
  EndTime?: string;
  Currency: string;
}>({
  Currency: mUser.user.Currency || 'CYN',
  StartTime: dayjs(Date()).format('YYYY-MM-DD 00:00:00'),
  EndTime: dayjs(Date()).format('YYYY-MM-DD 23:59:59')
});
const getData = () => {
  getUserRptInfo(query).then((res) => {
    Object.assign(mData, res.data);
  });
};
const changeDate = () => {
  query.StartTime = dayjs(date.value[0]).format('YYYY-MM-DD 00:00:00');
  query.EndTime = dayjs(date.value[1]).format('YYYY-MM-DD 23:59:59');

  getData();
};

onMounted(() => {
  getData();
});
const goBack = () => {
  //强制关闭本页
  uni.navigateBack();
};
</script>

<template>
  <umy-theme class="text-[#000]">
    <view-head>
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </view-head>
    <div class="h-[94rpx] f-row f-cc bg-[#eee]">{{ $t('佣金明细') }}</div>
    <umy-date v-model="date" @change="() => changeDate()" />

    <div class="bg-[white] rounded-[16rpx] m-[20rpx] pl-[36rpx] pr-[36rpx] pt-[40rpx] pb-[40rpx] f-col">
      <div class="f-row">
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('团队人数') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.TeamNum }}</span>
        </div>
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('活跃人数') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.ActiveNum }}</span>
        </div>
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('新增人数') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.NewUserNum }}</span>
        </div>
      </div>
      <div class="f-row mt-[42rpx]">
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('充值') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.RechargeAmount }}</span>
        </div>
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('提现') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.WithdrawAmount }}</span>
        </div>
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('中奖') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.WinAmount }}</span>
        </div>
      </div>
      <div class="f-row mt-[42rpx]">
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('投注') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.BetAmount }}</span>
        </div>
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('返水') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.RebateAmount }}</span>
        </div>
        <div class="f-col flex-1 f-cc">
          <span class="text-[24rpx] text-[#999]">{{ $t('净盈利') }}</span>
          <span class="text-[48rpx] text-[#333]">{{ mData.ProfitAmount }}</span>
        </div>
      </div>
      <div class="mt-[42rpx] bg-[#f5f5f5] rounded-[16rpx] pt-[4rpx] pb-[4rpx] f-cc f-col">
        <span class="text-[24rpx] text-[#999]">{{ $t('团队余额') }}</span>
        <span class="text-[48rpx] text-[#333]">{{ mData.TeamBalance }}</span>
      </div>
    </div>
  </umy-theme>
</template>

<style lang="scss" scoped></style>
