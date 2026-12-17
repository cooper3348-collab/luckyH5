<script setup lang="ts">
import {lotteryBetCancel, lotteryBetTraceDetail, lotteryBetTraceCancel, lotteryBetTrace} from '@/api/lottery';
import { t } from '@/i18n';
import {useTheme, useUser} from '@/store';
import { computed, onMounted, ref } from 'vue';
import { copy } from '@/utils/copy';
import { imgSrc } from '@/api/axios';
import UmyTheme from '@/components/umy-theme.vue';
import viewHead from '@/pages/view/head.vue';
import * as resultDom from '@/pages/lottery/components/result/doms';
import { goBack, goRoute } from '@/utils/route';
import { onShow } from '@dcloudio/uni-app';
import dayjs from "dayjs";
import {electricHead} from "@/pages/view/heads";
import {formatNumber} from "@/utils/loginTypes";
const mUser = useUser();
const theme = useTheme();
const resultComponent = computed(() => {
  const code = detailData.value?.TypCode;
  return code && resultDom[code] ? resultDom[code] : null;
});
const detailData = ref<any>({});
const orderId = ref('');
const betContent = ref(''); //占位

const obj: any = {
  REMARK_NORMAL: '普通注单',
  REMARK_TRACE: '追号注单',
  REMARK_WIN_STOP: '中奖停止',
  REMARK_LOSE_STOP: '不中即停',
  REMARK_MANUAL: '手动撤单'
};
const statusList3 = [
  {
    name: '<t=未结算',
    value: 1
  },
  {
    name: '<t=输',
    value: 2
  },
  {
    name: '<t=赢',
    value: 3
  },
  {
    name: '<t=和',
    value: 4
  },
  {
    name: '<t=已取消',
    value: 5
  },
  {
    name: '<t=已取消',
    value: 6
  },
  {
    name: '<t=已取消',
    value: 7
  },
  {
    name: '<t=已取消',
    value: 8
  },
  {
    name: '<t=未结算',
    value: 9
  }
];
const getStatusName = (item: any) => {
  return t(statusList3.find((i: any) => i.value === item.State)?.name || '');
};
onShow(() => {
  const data = uni.getStorageSync('lotteryRecordUniDetail');
  if (data) {
    if(data.type==0){
      detailData.value = data;
      orderId.value = data.OrderId;
      betContent.value = detailData.value.BetContent;
    }else{
      lotteryBetTraceDetail(data.TraceOrderId).then((d) => {
        detailData.value = {
          ...d.data.BetTrace,
          type:1,
          FinishAmount:d.data.FinishAmount,
          FinshCount:d.data.FinshCount,
          TotalCount:d.data.TotalCount,
          CancelCount:d.data.CancelCount,
          Detail:d.data.Detail,
        } || {};
        console.log(d.data.BetTrace)
        betContent.value = detailData.value.BetContent;
      });
    }

  }
});
const openContent = computed(() => {
  return (detailData.value?.OpenResult ?? '').split(',');
});

const showCancelDialog = ref(false);
function betCancel() {
  const fun =detailData.value.type==0?lotteryBetCancel:lotteryBetTraceCancel
  fun(detailData.value.Id).then((x) => {
    if (x?.status?.Code == 'ES_1000') {
      if(detailData.value.type==0){
        detailData.value.State = 5;
        detailData.value.stateName = t('已取消');
        uni.setStorageSync('lotteryRecordUniDetail', detailData.value);
        uni.setStorageSync('lotteryRecordCancel', detailData.value.Id);
      }else{
        lotteryBetTraceDetail(detailData.value.Id).then((d) => {
          detailData.value = {
            ...d.data.BetTrace,
            type:1,
            FinishAmount:d.data.FinishAmount,
            FinshCount:d.data.FinshCount,
            TotalCount:d.data.TotalCount,
            CancelCount:d.data.CancelCount,
            Detail:d.data.Detail,
          } || {};
          betContent.value = detailData.value.BetContent;
          uni.setStorageSync('lotteryRecordCancel',  detailData.value.Id);
        });
      }

    }
  });
}
const computedOrderNum = computed(() => {
  if (detailData.value.WinInfo == undefined) {
    return '--';
  }
  const { Mul } = detailData.value.WinInfo;
  if (!Mul || Mul.length === 0) {
    return '--';
  }
  // 如果 Mul 数组有数据，进行叠加，否则返回 1
  if (Mul && Mul.length > 0) {
    // 对 Mul 数组中的数字值进行求和
    return Mul.reduce((acc, value) => acc + parseInt(value, 10), 0);
  } else {
    return 1;
  }
});

function goDetail(item:any) {
  // detailData.value=item
  lotteryBetTrace(item.Id).then(res=>{
    console.log(res)
    detailData.value={
      ...res.data,
      TraceOrderId:item.Id,
      type:0,
      stateName: getStatusName(item),
      typeNameR: ''
    }
  })

}
</script>

<template>
  <umy-theme class="lottery text-[#000]">
    <view-head v-if="!theme.isElectricFamily">
      <nut-icon name="left" custom-color="#000" @tap="goBack()"></nut-icon>
    </view-head>
    <electricHead v-else :title="detailData.type!=0?$t('追号注单明细'):$t('注单明细')" />
    <div class="h-[94rpx] f-row f-cc bg-[#eee]" v-if="!theme.isElectricFamily">{{ detailData.type!=0?$t('追号注单明细'):$t('注单明细') }}</div>
    <scroll-view scroll-y class="p-r w-[100%] " :class="!theme.isElectricFamily?'h-[calc(var(--layout-nonav-view-h)-94rpx)]':'h-[calc(var(--layout-nonav-view-h))]'">
      <div class="bg-[var(--theme-n-color-3,#ffffff)] p-[20rpx_26rpx] top">
        <div class="flex j-s-e">
          <div class="topLeft">
            <div class="font-[700] fz-16">{{ detailData?.LotteryCodeName+(Number(detailData.LiveMul) > 0 ? `-${formatNumber(detailData.LiveMul)}` : '')}}</div>
            <div class="fz-12 text-[var(--theme-txt-color-2,#999)]">{{ $t('第') }}{{ detailData.type!=0?(detailData?.PeriodNos?.length>0?detailData?.PeriodNos[0]:''):detailData?.PeriodNum }}{{ $t('期') }}</div>
          </div>
          <div class="fz-14 text-[var(--theme-txt-color-1,#fff9)]">{{ detailData?.PlayTypName }} {{ detailData?.PlaySubTypName }}</div>
        </div>

        <div class="betBalls flex" v-if="detailData?.OpenResult">
          <component :is="resultComponent" :result="openContent" />
        </div>
      </div>
      <div class="betDetail">
        <div class="line1 flex">
          <div>
            <div style="color: rgb(199, 155, 111)">{{ $t('订单号') }}</div>
            <div>{{ detailData?.OrderId }}</div>
          </div>
          <nut-button type="primary" color="var(--theme-color, #0c186c)" size="small" @tap.stop="copy(detailData?.OrderId)">{{
            $t('复制编号')
          }}</nut-button>
        </div>
        <div class="lines">
          <div class="label">{{ $t('投注币种') }}</div>
          <div class="text currency">
            <img :src="imgSrc(mUser.getWalletItem(detailData?.Currency).Image)" style="width: 14px; margin-right: 6px" />
            <div>{{ detailData?.Currency || '--' }}</div>
          </div>
        </div>
        <div class="lines" v-if="detailData.type!=0">
          <div class="label">{{ $t('追号金额') }}</div>
          <div class="text">{{ detailData?.Amount || '--' }}</div>
        </div>
        <div class="lines" v-else>
          <div class="label">{{ $t('投注金额') }}</div>
          <div class="text">{{ detailData?.BetAmount || '--' }}</div>
        </div>
        <div class="lines" v-if="detailData.type!=0">
          <div class="label">{{ $t('投注时间') }}</div>
          <div class="text">
            {{ dayjs(detailData?.BetAt).format('YYYY/MM/DD HH:mm') }}
          </div>
        </div>
        <view class="f-col" v-if="detailData.type==0">
          <div class="lines f-row j-s-e" >
            <div class="label">{{ $t('投注内容') }}</div>
            <div class="text">
              <nut-ellipsis
                  v-if="betContent != ''"
                  :content="betContent"
                  rows="1"
                  :expandText="$t('展开')"
                  :collapseText="$t('收起')"
                  direction="end"
              />
            </div>
          </div>
          <!-- <div class="lines">
            <div class="label">{{ $t('倍数') }}</div>
            <div class="text">{{ detailData?.Odd || '--' }}</div>
          </div> -->
          <div class="lines">
            <div class="label">{{ $t('赔率') }}</div>
            <div class="text">{{ detailData?.Odds?.join('-') || detailData?.Odd || '--' }}</div>
          </div>
          <div class="lines">
            <div class="label">{{ $t('状态') }}</div>
            <div class="text">{{ detailData?.stateName || '--' }}</div>
          </div>
          <div class="lines">
            <div class="label">{{ $t('单注金额') }}</div>
            <div class="text">{{ detailData?.Amount || '--' }}</div>
          </div>
          <div class="lines">
            <div class="label">{{ $t('中奖金额') }}</div>
            <div class="text">{{ detailData?.SettleAmount || '--' }}</div>
          </div>
          <div class="lines">
            <div class="label">{{ $t('中奖注数') }}</div>
            <div class="text">{{ computedOrderNum }}</div>
          </div>
        </view>
        <view class="f-col" v-else>
          <div class="lines">
            <div class="label">{{ $t('完成金额') }}</div>
            <div class="text">{{ detailData?.BetAmount || '--' }}</div>
          </div>
          <div class="lines">
            <div class="label">{{ $t('取消金额') }}</div>
            <div class="text">{{ detailData?.CancelAmount || '--' }}</div>
          </div>
          <div class="lines">
            <div class="label">{{ $t('起始期号') }}</div>
            <div class="text">{{ detailData?.StartPeriod || '--' }}</div>
          </div>
          <div class="lines f-row j-s-e" >
            <div class="label">{{ $t('玩法') }}</div>
            <div class="text">
              <nut-ellipsis
                  v-if="betContent != ''"
                  :content="betContent"
                  rows="1"
                  :expandText="$t('展开')"
                  :collapseText="$t('收起')"
                  direction="end"
              />
            </div>
          </div>
        </view>

        <!--        <div class="lines">-->
        <!--          <div class="label">{{ $t('退水金额') }}</div>-->
        <!--          <div class="text">{{ '&#45;&#45;' }}</div>-->
        <!--        </div>-->
        <div class="lines">
          <div class="label">{{ $t('盈亏') }}</div>
          <div class="text">{{ detailData?.type==0?detailData?.WinFail:detailData?.WinFailed  || '--' }}</div>
        </div>
        <div class="lines" v-if="detailData?.type==0">
          <div class="label">{{ $t('备注') }}</div>
          <div class="text">{{ obj?.[detailData.Remark] ? $t(obj[detailData.Remark]) : detailData?.typeNameR || detailData.Remark || '--' }}</div>
        </div>
        <div class="f-col" v-else>
          <div class="lines">
            <div class="label">{{ $t('追号设置') }}</div>
            <div class="text"></div>
          </div>
          <div class="f-col w-[100%]">
            <div class="f-row j-s-e f-a-c fz-12 min-h-[60rpx]">
              <span>{{ $t('追号期数') }}</span>
              <span>{{ detailData?.TracePeriodNum }}</span>
            </div>
            <div class="f-row j-s-e f-a-c fz-12 min-h-[60rpx]">
              <span>{{ $t('起始倍数') }}</span>
              <span>{{ detailData?.FirstMul }}</span>
            </div>
            <div class="f-row j-s-e f-a-c fz-12 min-h-[60rpx]">
              <span>{{ $t('间隔期数') }}</span>
              <span>{{ detailData?.Interval }}</span>
            </div>
            <div class="f-row j-s-e f-a-c fz-12 min-h-[60rpx]">
              <span>{{ $t('每次翻倍') }}</span>
              <span>{{ detailData?.Mul }}</span>
            </div>
            <div class="f-row j-s-e f-a-c fz-12 min-h-[60rpx]">
              <span>{{ $t('停追方式') }}</span>
              <span>{{
                  detailData?.TraceStopMethod == 1
                      ? $t('不停追')
                      : detailData?.TraceStopMethod == 2
                          ? $t('中奖即停')
                          : $t('不中即停')
                }}</span>
            </div>
            <div class="f-row j-s-e f-a-c fz-12 min-h-[60rpx]">
              <span>{{ $t('最大可追数') }}{{ detailData?.TotalCount }}{{ $t('期') }}</span>
              <span>{{ $t('完成') + detailData?.FinshCount + $t('期') }} {{ $t('取消') + detailData?.CancelCount + $t('期') }}</span>
            </div>
            <div class="f-col fz-12 min-h-[60rpx]">
              <div class="f-row j-s-e f-a-c fz-12">
                <span class="f-row f-a-c w-[10%] f-cc">{{ $t('期数') }}</span>
                <span class="f-row f-a-c w-[40%] f-cc">{{ $t('期号') }}</span>
                <span class="f-row f-a-c w-[25%] f-cc">{{ $t('状态') }}</span>
                <span class="f-row f-a-c w-[25%] f-cc">{{ $t('详情') }}</span>
              </div>
              <div class="f-row j-s-e f-a-c fz-12" v-for="(item, index) in detailData?.Detail || []" :key="item.Id">
                <span class="f-row f-a-c w-[10%] f-cc">{{ index + 1 }}</span>
                <span class="f-row f-a-c w-[40%] f-cc">{{ item.PeriodNum }}</span>
                <span class="f-row f-a-c w-[25%] f-cc">{{ getStatusName(item) }}</span>
                <span class="f-row f-a-c w-[25%] f-cc" @tap.stop="goDetail(item)"><uni-icons :size="20" type="more" /></span>
              </div>
            </div>
          </div>
        </div>
        <div class="btn">
          <nut-button
            type="primary"
            style="flex: 1"
            @tap.stop="goRoute('/pages/lottery/oddbet', { TypCode: detailData?.TypCode, LotteryCode: detailData?.LotteryCode })"
          >
            {{ $t('再来一注') }}
          </nut-button>
          <nut-button
            type="warning"
            v-if="detailData?.State == 1 && !detailData?.isTrace"
            style="flex: 1; margin-left: 124rpx"
            @tap.stop="showCancelDialog = true"
          >
            {{ $t('撤单') }}
          </nut-button>
        </div>
      </div>
    </scroll-view>
    <nut-dialog
      v-model:visible="showCancelDialog"
      :title="$t('撤单提醒')"
      :content="$t('确认取消订单') + orderId"
      :cancel-text="$t('取消')"
      :ok-text="$t('确认')"
      custom-class="bg-[#fff]"
      @ok="betCancel"
    />
  </umy-theme>
</template>

<style lang="scss" scoped>
.top {
  background-color: #fff;

  .betBalls {
    padding: 24rpx 0;

    .ballItems {
      width: 60rpx;
      height: 60rpx;
      line-height: 56rpx;
      text-align: center;
      font-size: 12px;
      font-weight: bold;
      border-radius: 50%;

      color: rgb(255, 174, 0);
      border: 2rpx solid rgb(255, 174, 0);
      background-image: linear-gradient(90deg, #fff 0%, #e9e9e9 100%);
    }
  }
}

.betDetail {
  background-color: #fff;
  margin-top: 24rpx;
  padding: 26rpx;
  border-radius: 40rpx;
  font-size: 12px;

  .line1 {
    justify-content: space-between;
    border-bottom: 2rpx solid rgb(238, 238, 238);
    padding-bottom: 30rpx;
  }

  .lines {
    border-bottom: 2rpx solid rgb(238, 238, 238);
    min-height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .label {
      color: rgb(153, 153, 153);
      white-space: nowrap;
      margin-right: 20rpx;
    }

    .text {
      color: rgb(51, 51, 51);
    }
    .currency {
      display: flex;
      align-items: center;
      height: 40rpx;
    }
  }

  .btn {
    margin: 20rpx 60rpx 0;
    display: flex;
    justify-content: space-between;
  }
}
:deep(.nut-popup) {
  --nut-white:  #ffffff !important;
}
:deep(.ut-dialog__footer-ok){
  color:white
}
</style>
