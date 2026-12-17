<script setup lang="ts">
import { ref, watch } from 'vue';
import { lotteryBetList, lotteryTraceList } from '@/api/lottery';
import { t } from '@/i18n';

import { useUser } from '@/store';
import { formatDateTime } from '@/utils/time';
import { imgSrc } from '@/api/axios';
import { onLoad,onShow } from '@dcloudio/uni-app';
import { goRoute } from '@/utils/route';
const props = defineProps<{ query: { Typ: string; Code: string,sel1:number }; classAdd?: string }>();
// const query = props.query || {};
uni.setNavigationBarTitle({ title: t('游戏订单') });
const orderType = ref(0);
const State = ref(1);
const list: any = ref([]);
const TotalOrder = ref({ Total: 0, BetAmount: '0', SettleAmount: '0', ProfitAmount: '0' });
const dates = ref<(Date | string)[]>([new Date(), new Date()]);
const showDate = ref(false);
const mUser = useUser();
const Idx = ref(1);
const loading = ref(false);
const finished = ref(false);
const pages = ref(0);
const status = ref('more');

// 類型tab
const typeList = [
  { name: '<t=普通注单', value: 0 },
  { name: '<t=追号注单', value: 1 }
];
const statusList = [
  {
    name: '<t=未结算',
    value: 1
  },
  {
    name: '<t=已结算',
    value: 2
  },
  {
    name: '<t=已取消',
    value: 3
  }
];
const statusList2 = [
  {
    name: '<t=进行中',
    value: 1
  },
  {
    name: '<t=已完成',
    value: 2
  },
  {
    name: '<t=已取消',
    value: 3
  }
];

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

const getData = () => {
  const fun = orderType.value === 0 ? lotteryBetList : lotteryTraceList;

  if (loading.value) {
    return;
  }
  loading.value = true;
  fun({
    Page: { Idx: Idx.value, Size: 20 },
    State: State.value,
    LotteryCode: props.query?.Code || '',
    StartAt: dates.value[0] ? formatDateTime(new Date(dates.value[0])) : undefined,
    EndAt: dates.value[1] ? formatDateTime(new Date(dates.value[1]), true) : undefined
  }).then((res) => {
    loading.value = false;
    if (res.status?.Code === 'ES_1000') {
      TotalOrder.value = { Total: res.data.Total, ...res.data.TotalOrder };
      if (Idx.value === 1) {
        list.value = res.data?.Rows || [];
      } else if (res.data?.Rows?.length > 0) {
        list.value = [...list.value, ...res.data?.Rows];
      }
      if (list.value.length === res.data.Total || res.data.Rows == null) {
        console.log('finished', finished.value);
        finished.value = true;
      }
      pages.value = Math.ceil(res.data.Total / 20);
    } else {
      // 500 就结束
      finished.value = true;
    }
  });
};
const changeTab = (val: number) => {
  console.log('val', val);
  list.value=[]
  orderType.value=val
  Idx.value = 1;
  finished.value = false;
  State.value = 1;
  if (orderType.value === 1 && State.value === 3) {
    State.value = 2
  }
  getData();
};
// const changeStatus = (item: any) => {
//   // console.log('val', val)
//   Idx.value = 1;
//   finished.value = false;
//   getData();
// };
// const onLoad = () => {
//   Idx.value++;
//   getData();
// };

const goDetail = (item: any) => {
  console.log(item)
  uni.setStorageSync('lotteryRecordUniDetail', {
    ...item,
    type:item.TracePeriodNum!=undefined?1:0,
    stateName: getStatusName(item),
    typeNameR: t(item.TracePeriodNum==undefined ? (item.State == 5 ? '<t=手动撤单' : '<t=普通注单') : '')
  });
  goRoute({
    url: '/pages/lottery/lotteryRecordDetail'
  });
  //   router.push({ name: 'lotteryDetail' });
};

const getStatusName = (item: any) => {
  const list = orderType.value === 0 ? statusList3 : statusList2;
  if (item.AwardLevel !== '' && item.AwardLevel !== undefined) {
    return item.AwardLevel;
  }
  return t(list.find((i: any) => i.value === item.State)?.name || '');
};
onShow(() => {
  // TODO 分页
  if(uni.getStorageSync("lotteryRecordCancel")){
    const targetId = uni.getStorageSync("lotteryRecordCancel");
    const index = list.value.findIndex((x: any) => x.Id === targetId);
    if (index !== -1) {
      list.value.splice(index, 1);
    }
    uni.removeStorageSync("lotteryRecordCancel")
  }
});
onLoad((opt: any) => {
  if (!isNaN(+opt.sel1)) {
    orderType.value = +opt.sel1;
  }
  if (!isNaN(+opt.sel2)) {
    State.value = +opt.sel2;
  }
  if(!isNaN(+props.query.sel1)){
    orderType.value = +props.query.sel1;
  }
  getData();
});

const onReachBottom = () => {
  if (Idx.value >= pages.value) {
    status.value = 'nomore';
    return;
  }
  if (loading.value || finished.value) return;
  status.value = 'loading';
  Idx.value = ++Idx.value;
  getData();
  setTimeout(() => {
    if (Idx.value >= pages.value) {
      status.value = 'nomore';
    } else {
      status.value = 'more';
    }
  }, 1000);
};

watch(dates, getData);
// const hasFooter = computed(() => query.name === 'lotteryRecord');
</script>

<template>
  <view class="lotteryRecord f-col over" :class="[classAdd || 'h-[100%]']">
    <view class="f-s over">
      <view class="f-row f-s f-a-c j-auto px-[20rpx] pt-[10rpx]">
        <view
            class="tab-item w-[320rpx] rounded-[10rpx] fz-14 text-center h-[60rpx] text-[#fff] leading-[60rpx]"
            v-for="list in typeList"
            :key="list.value"
            :class="[orderType == list.value ? 'bg-[var(--theme-color)] font-[600]' : 'bg-[#ddd]']"
            @tap="changeTab(list.value)"
        >
          {{ $t(list.name) }}
        </view>
      </view>
      <view class="f-row f-s f-a-c j-auto px-[20rpx] fz-15 leading-[70rpx]">
        <view
            class="tab-item w-[40%] text-center border-b-[4rpx]"
            v-for="item in orderType === 0 ? statusList : statusList2"
            :key="item.value"
            :class="[State == item.value ? 'border-b-[var(--theme-color)] text-[var(--theme-color)] font-[600]' : 'border-b-[#0000]']"
            @tap="(State = item.value), getData()"
        >
          {{ $t(item.name) }}
        </view>
      </view>
      <umy-date class="w-[100%]" v-model="dates" />
      <view class="f-col f-s h-[80rpx]" v-if="orderType == 0">
        <view class="f-row f-cc py-[5rpx] bg_total_bet text-[#444]">
          <p style="width: 33%" class="textc f-col f-a-c fz-12">
            <span>
              {{ t('投注总额') }}
            </span>
            <span>
              {{ TotalOrder.BetAmount || 0 }}
            </span>
          </p>
          <p style="width: 33%" class="textc f-col f-a-c fz-12">
            <span>
              {{ t('派奖总额') }}
            </span>
            <span>
              {{ TotalOrder.SettleAmount || 0 }}
            </span>
          </p>
          <p style="width: 33%" class="textc f-col f-a-c fz-12">
            <span>
              {{ t('盈利总额') }}
            </span>
            <span>
              {{ TotalOrder.ProfitAmount || 0 }}
            </span>
          </p>
          <p style="width: 33%" class="textc f-col f-a-c fz-12">
            <span>
              {{ t('笔数') }}
            </span>
            <span>
              {{ TotalOrder.Total || 0 }}
            </span>
          </p>
        </view>
      </view>
    </view>
    <scroll-view
        scroll-y
        class="listArea bg-[#eee] listArea"
        :class="orderType == 0 ? 'h-[calc(100%-300rpx)]' : 'h-[calc(100%-230rpx)]'"
        :style="{ paddingTop: '10rpx' }"
        @scrolltolower="onReachBottom"
    >
      <view class="empty-content" v-if="list.length == 0">
        <nut-empty></nut-empty>
      </view>
      <view v-else>
        <view v-if="list.length > 0" class="record">
          <view class="record-item" v-for="(item, index) in list" :key="index" @tap.stop="goDetail(item)">
            <view class="record-item-title">
              <!-- {{ item.OrderId }} -->
              <view class="iconLine">
                <!-- <view class="wh36 icon" :lottery_typeicon="lotteryImgbgs[item.LotteryCode]"></view> -->
                <span style="margin-right: 16rpx">{{ item.LotteryCodeName || item.LotteryCode }}</span>
                <!-- {{ item.CreatedAt || "--" }} -->
              </view>
              <view class="settleArea" v-if="orderType === 0 && item.State != 1 && item.Stage != 5">
                <view class="statusBtn">
                  {{ getStatusName(item) }}
                </view>
                <view style="margin-left: 12rpx">{{ item.WinFail }}</view>
                <img :src="imgSrc(mUser.getWalletItem(item.Currency).Image)" class="w-[28rpx] h-[28rpx] ml-[12rpx]" />
              </view>
              <view class="statusBtn" v-else>
                {{ getStatusName(item) }}
              </view>
            </view>

            <view class="record-item-body">
              <!-- {{ item.SeriesValue }} -->
              <view class="winLine text1">
                <view v-if="orderType === 0">{{ $t('第') }}{{ item.PeriodNum }}{{ $t('期') }}</view>
                <view v-else-if="item.PeriodNos" class="text-n-e over" :title="$t('第') + item.PeriodNos?.join('-') + $t('期')">
                  {{ $t('第') }}{{ item.PeriodNos[0] + '~' + item.PeriodNos[item.PeriodNos.length - 1] }}{{ $t('期') }}
                </view>
                <view class="text1">{{ item.OpenAt }}</view>
              </view>
              <view class="winLine" v-if="orderType === 1">
                <view class="text1">{{ $t('共追') }} {{ item.PeriodNos?.length }} {{ $t('期') }}</view>
                <view class="text1" v-show="orderType === 1">{{ $t('追号结束') }} {{ item.EndAt ? item.EndAt : '--' }} </view>
              </view>
              <view class="winLine">
                <view class="text1">{{ item.PlayTypName }} {{ item.PlaySubTypName }}</view>
                <view class="text1">{{ $t('投注') }} {{ item.CreatedAt }}</view>
              </view>
              <!-- <view>{{ item?.optionName }} @{{ item?.odds }}</view> -->
            </view>

            <!-- <view class="text1">
              <van-text-ellipsis :content="item.BetContent" :expand-text="$t('展开')" :collapse-text="$t('收起')" class="break-all" />
            </view> -->

            <view class="winLine">
              <view class="text2">{{ $t('投注额') }}</view>
              <view class="text2">
                {{ item.BetAmount }}
              </view>
            </view>
            <view class="winLine" v-if="orderType === 0">
              <view class="text2">
                <span>{{ $t('可赢') }}</span>
              </view>
              <view class="text2">
                {{ item.WinAmount || '--' }}
              </view>
            </view>
          </view>
          <view v-if="pages > 1">
            <uni-load-more :status="status" />
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<style lang="scss" scoped>
.listArea {
  -webkit-overflow-scrolling: touch;
}

.bg_total_bet {
  background-color: #fff;
  text-align: center;

  p {
    height: 70rpx;
    justify-content: space-between !important;
  }
}

.lotteryRecord {
  .record {
    padding: 16rpx;

    .record-item {
      background-color: #fff;
      border-radius: 40rpx;
      padding: 40rpx 32rpx;
      margin-bottom: 16rpx;
      color: rgb(51, 51, 51);

      .record-item-title {
        height: 48rpx;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: bold;

        .iconLine {
          display: flex;
          align-items: center;
          height: 48rpx;
        }

        .icon {
          width: 48rpx;
          height: 48rpx;
          margin-right: 10rpx;
        }

        img {
          display: inline;
          margin-right: 16rpx;
        }

        button {
          font-size: 24rpx !important;
          height: 48rpx;
          width: 132rpx;
          background-color: #fff !important;
          border: 2rpx solid rgb(223, 223, 223);
          border-radius: 12rpx;
        }
      }

      .record-item-body {
        margin-top: 24rpx;
        line-height: 40rpx;
        font-size: 24rpx;
      }

      .winLine {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 24rpx;
      }

      .smallIt {
        margin-right: 10rpx;
      }

      .text1 {
        color: rgb(153, 153, 153);
        font-size: 24rpx;
      }

      .text2 {
        font-size: 24rpx;
      }

      .coinImg {
        width: 30rpx;
        height: 30rpx;
        margin: 0 12rpx;
        display: inline;
      }

      .statusBtn {
        text-align: center;
        padding: 0 20rpx;
        align-items: center;
        border-radius: 40rpx;
        font-size: 24rpx;
      }

      .settleArea {
        display: flex;
        align-items: center;
        font-size: 24rpx;
      }
    }
  }

  .empty-content {
    height: 100%;
  }
}
</style>
