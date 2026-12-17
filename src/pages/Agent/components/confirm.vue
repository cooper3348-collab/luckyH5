<template>
  <nut-loading-page v-if="!data.State" />
  <div class="f-col f-a-c j-s-e w-[100%] rounded-[16rpx]" v-else-if="data.State != 4">
    <div class="f-row j-s-e w-[100%] pt-[40rpx] pb-[20rpx] showBorder pr-[40rpx]">
      <div class="f-col f-a-c ml-[40rpx]">
        <p>{{ $t('当月可结算金额') }} ({{ query.Currency || '--' }})</p>
        <span>{{ data.KickbackAmount || 0 }}</span>
      </div>
      <nut-button type="primary" v-if="data.State == 2" class="mr-[40rpx]" @tap.stop="confirm(+query.Id)"> {{ $t('确认结算') }}</nut-button>
    </div>
    <div class="f-col w-[100%]">
      <div class="f-row">
        <div class="f-col f-cc w-[25%] p-[24rpx] pl-[2rpx] pr-[2rpx] showBorder">
          <p>{{ $t('投注总额') }}</p>
          <span>{{ data.BetAmount || 0 }}</span>
        </div>
        <div class="f-col f-cc w-[25%] p-[24rpx] pl-[2rpx] pr-[2rpx] showBorder">
          <p>{{ $t('盈利总额') }}</p>
          <span>{{ data.ProfitAmount || 0 }}</span>
        </div>
        <div class="f-col f-cc w-[25%] p-[24rpx] pl-[2rpx] pr-[2rpx] showBorder">
          <p>{{ $t('抵用总额') }}</p>
          <span>{{ data.DeductAmount || 0 }}</span>
        </div>
        <div class="f-col f-cc w-[25%] p-[24rpx] pl-[2rpx] pr-[2rpx] showBorder">
          <p>{{ $t('返点总额') }}</p>
          <span>{{ data.ReturnAmount || 0 }}</span>
        </div>
      </div>
      <div class="f-row">
        <div class="f-col f-cc w-[25%] p-[24rpx] pl-[2rpx] pr-[2rpx] showBorder">
          <p>{{ $t('下级佣金') }}</p>
          <span>{{ data.LowerKickbackAmount }}</span>
        </div>
        <div class="f-col f-cc w-[25%] p-[24rpx] pl-[2rpx] pr-[2rpx] showBorder">
          <p>{{ $t('佣金费率') }}</p>
          <span>{{ data.RewardRate || 0 }}</span>
        </div>
        <div class="f-col f-cc w-[25%] p-[24rpx] pl-[2rpx] pr-[2rpx] showBorder">
          <p>{{ $t('平台费率') }}</p>
          <span>{{ data.PlatRate || 0 }}</span>
        </div>
        <div class="f-col f-cc w-[25%] p-[24rpx] pl-[2rpx] pr-[2rpx] showBorder">
          <p>{{ $t('其他调整') }}</p>
          <span>{{ data.ManualAmount || 0 }}</span>
        </div>
      </div>
      <div class="f-row f-cc p-[24rpx] showBorder">{{ $t('调整说明') }}: {{ data.ManualRemark || $t('暂无') }}</div>
    </div>
    <Order :query="timeObj" />
  </div>
  <div class="w-[100%] f-col" v-else-if="data.State == 4">
    <div class="f-col f-a-c showBorder borr-[10rpx] p-[20rpx]">
      <div class="f-row w-[100%] j-s-e">
        <span> {{ $t('当月可结算金额') }} </span>
        <span>
          {{ query.Currency || '--' }}
        </span>
      </div>
      <b class="w-[100%] fz-16" v-numfmt="data.KickbackAmount || 0"></b>
    </div>
    <div class="mt10 f-col">
      <div class="f-row j-s-e p-[20rpx] showBorder">
        <p>{{ $t('投注总额') }}</p>
        <span v-numfmt="data.BetAmount || 0"></span>
      </div>
      <div class="f-row j-s-e p-[20rpx] showBorder">
        <p>{{ $t('盈利总额') }}</p>
        <span v-numfmt="data.ProfitAmount || 0"></span>
      </div>
      <div class="f-row j-s-e p-[20rpx] showBorder">
        <p>{{ $t('抵用总额') }}</p>
        <span v-numfmt="data.DeductAmount || 0"></span>
      </div>
      <div class="f-row j-s-e p-[20rpx] showBorder">
        <p>{{ $t('返点总额') }}</p>
        <span v-numfmt="data.ReturnAmount || 0"></span>
      </div>
      <div class="f-row j-s-e p-[20rpx] showBorder">
        <p>{{ $t('下级佣金') }}</p>
        <span v-numfmt="data.LowerKickbackAmount || 0"></span>
      </div>
      <div class="f-row j-s-e p-[20rpx] showBorder">
        <p>{{ $t('其他调整') }}</p>
        <span v-numfmt="data.ManualAmount || 0"></span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { agentSettleConfirm, agentSettledDetail } from '@/api/agent';
import Order from './order.vue';
import { computed, onMounted, type Ref, ref, toRef } from 'vue';
import dayjs from 'dayjs';
import { t } from '@/i18n';
import { onLoad } from '@dcloudio/uni-app';

const data = ref<OAgentUer>({} as OAgentUer);
const query = ref<{ Id: string; Currency: string; DateMonth: string }>({});
onLoad((opt: any) => {
  getSettledDetail(+opt?.Id);
  query.value = opt;
});
const timeObj = computed(() => {
  const DateMonth = dayjs(query.value.DateMonth);
  const m = DateMonth.month();
  const y = DateMonth.year();

  return {
    StartTime: dayjs(y + '/' + (m + 1) + '/01').format('YYYY-MM-DD 00:00:00'),
    EndTime: dayjs(y + '/' + (m + 2) + '/00').format('YYYY-MM-DD 23:59:59')
  };
});

function confirm(Id: number) {
  agentSettleConfirm(Id).then((res) => {
    if (res.status.Code == 'ES_1000') {
      uni.showToast({ icon: 'success', title: t('操作成功') });
      getSettledDetail(+query.value.Id);
    }
  });
}

function getSettledDetail(Id: number) {
  agentSettledDetail(Id).then((res: any) => {
    console.log(res.data);
    data.value = res.data;
  });
}
</script>

<style lang="scss" scoped>
.showBorder {
  border: 2rpx solid #eee;
}
</style>
