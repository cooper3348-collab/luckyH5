<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  lotteryBetCancel,
  lotteryBetList,
  lotteryBetTraceCancel,
  lotteryBetTraceDetail,
  lotteryTraceList
} from '@/api/lottery';
import { t } from '@/i18n';

import { useLottery, useLotteryData, useUser } from '@/store';
import { formatDateTime } from '@/utils/time';
import { imgSrc } from '@/api/axios';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { goRoute } from '@/utils/route';
import { formatNumber } from "@/utils/loginTypes";
import { electricHead } from '@/pages/view/heads';
const props = withDefaults(
  defineProps<{
    query: {
      Typ: string
      Code: string
      sel1: number
      refresh: number
      show: number
      LiveMul: number
    }
    classAdd?: string
  }>(),
  {
    query: () => ({
      refresh: 0,
      show: 0,
    }),
    classAdd: '',
  }
)

// const query = props.query || {};
uni.setNavigationBarTitle({ title: t('游戏订单') });
// 是否作为组件被直接嵌入弹窗使用(如聊天室注单弹窗)，此时不展示筛选头部
const isEmbedded = !!props.query.Code;
const title = ref(t('游戏订单'));
const orderType = ref(1);
const State = ref(0);
const isPop = ref(false)
const dataList: any = ref([]);
const TotalOrder = ref({ Total: 0, BetAmount: '0', SettleAmount: '0', ProfitAmount: '0' });
const dates = ref<(Date | string)[]>([new Date(), new Date()]);
const selectItem = ref({} as any)
const selectOrder = ref('')
const Idx = ref(1);
const loading = ref(false);
const finished = ref(false);
const pages = ref(0);
const status = ref('more');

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

// 追号记录状态Tab：0全部 1进行中 2已结束（直接透传给后端State字段）
const statusTabs = [
  { name: '<t=全部', value: 0 },
  { name: '<t=进行中', value: 1 },
  { name: '<t=已结束', value: 2 }
];
function changeStatusTab(val: number) {
  if (State.value === val) return;
  State.value = val;
  Idx.value = 1;
  finished.value = false;
  dataList.value = [];
  getData();
}

// 筛选弹窗相关状态
const showFilter = ref(false);
const showType = ref(false);
const nowDate = ref<(Date | string)[]>([new Date(), new Date()]);

// 彩票类型选择相关状态（替换原"普通注单/追号注单"选择）
const mLottery = useLottery();
const mLotteryData = useLotteryData();
const lotteryTypeList = ref<any[]>([]);
const lotterySelectIndex = ref(0);
const lotteryMulIndex = ref(-1);
const lotteryMulList = ref<any[]>([]);
const showLotterySub = ref(false);
const nowLotteryLabel = ref(t('全部'));
const nowLotteryCode = ref('');
const nowLotteryTyp = ref('');
const nowLotteryMul = ref<number | ''>('');

const showCancelDialog = ref(false);
function clickCancel(item) {
  selectItem.value = item
  selectOrder.value = item.OrderId
  showCancelDialog.value = true
}
function betCancel() {
  let fun = lotteryBetCancel
  if (!isPop.value && selectItem.value.TraceId != '') {
    fun = lotteryBetTraceCancel
  }
  const id = selectItem.value.TraceId == '' ? selectItem.value.Id : selectItem.value.Id
  fun(id).then((x) => {
    if (x?.status?.Code == 'ES_1000') {
      if (!(!isPop.value && selectItem.value.TraceId != '')) {
        selectItem.value.State = 5;
        selectItem.value.stateName = t('已取消');
      } else {
        let id = !isPop.value ? selectItem.value.Id : selectItem.value.TraceOrderId
        lotteryBetTraceDetail(id).then((d) => {
          selectItem.value.State = 3
        });
      }

    }
  });
}
const getData = () => {
  let fun = lotteryBetList
  if (!isPop.value && orderType.value == 1) {
    fun = lotteryTraceList
  }
  if (loading.value) {
    return;
  }
  loading.value = true;
  fun({
    Page: { Idx: Idx.value, Size: 20 },
    OrderTyp: orderType.value === 0 ? 0 : 2,
    State: State.value === 0 ? 0 : State.value,
    LiveMul: isPop.value ? (props.query?.LiveMul || undefined) : (nowLotteryMul.value || undefined),
    LotteryCode: isPop.value ? (props.query?.Code || '') : (nowLotteryCode.value || ''),
    TypCode: isPop.value ? (props.query?.Typ || '') : (nowLotteryTyp.value || ''),
    StartAt: dates.value[0] ? formatDateTime(new Date(dates.value[0])) : undefined,
    EndAt: dates.value[1] ? formatDateTime(new Date(dates.value[1]), true) : undefined,
  }).then((res) => {
    loading.value = false;
    if (res.status?.Code === 'ES_1000') {
      TotalOrder.value = { Total: res.data.Total, ...res.data.TotalOrder };
      if (Idx.value === 1) {
        dataList.value = res.data?.Rows || [];
      } else if (res.data?.Rows?.length > 0) {
        dataList.value = [...dataList.value, ...res.data?.Rows];
      }
      if (dataList.value.length === res.data.Total || res.data.Rows == null) {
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
onShow(() => {
  refreshData()
})
function refreshData() {
  // TODO 分页
  if (uni.getStorageSync("lotteryRecordCancel")) {
    const targetId = uni.getStorageSync("lotteryRecordCancel");
    const index = dataList.value.findIndex((x: any) => x.Id === targetId);
    console.log(index, dataList.value)
    if (index !== -1) {
      if (dataList.value[index].TraceId == '') {
        dataList.value[index].State = 5;
      } else {
        dataList.value[index].State = 3;
      }
      console.log(dataList.value[index])
    } else {
      getData()
    }
    uni.removeStorageSync("lotteryRecordCancel")
  }
}

onLoad((opt: any) => {
  console.log(props)
  if (opt?.title) {
    title.value = opt.title;
  }
  if (props.query.Code) {
    if (!isNaN(+props.query.sel1)) {
      orderType.value = +props.query.sel1;
    }
    isPop.value = true
  } else if (opt.Code) {
    console.log(opt.sel1, parseInt(opt.sel1))
    State.value = parseInt(opt.sel2);
    orderType.value = parseInt(opt.sel1);
    props.query.Code = opt.Code
    isPop.value = true
  } else {
    isPop.value = false
  }
  if (!isPop.value) {
    initLotteryTypeList();
  }
  getData();
});
watch(() => props.query.refresh, () => {
  getData()
});
watch(() => props.query.show, () => {
  refreshData()
});
const goDetail = (item: any) => {
  console.log(item)
  uni.setStorageSync('lotteryRecordUniDetail', {
    ...item,
    TraceOrderId: isPop.value ? item.TraceOrderId : item.Id,
    type: item.TraceId != '' ? 1 : 0,
    stateName: getStatusName(item),
    typeNameR: t(item.TraceId == '' ? (item.State == 5 ? '<t=手动撤单' : '<t=普通注单') : '')
  });
  console.log(dataList.value)
  goRoute({
    url: '/pages/lottery/lotteryRecordDetail'
  });
  //   router.push({ name: 'lotteryDetail' });
};

const getStatusName = (item: any) => {
  const dataList = orderType.value === 0 ? statusList3 : statusList2;
  if (item.AwardLevel !== '' && item.AwardLevel !== undefined) {
    return item.AwardLevel;
  }
  return t(dataList.find((i: any) => i.value === item.State)?.name || '');
};

function initLotteryTypeList() {
  mLottery.apiLotteryTaps().then(() => {
    mLotteryData.apiLotteryList().then(() => {
      const summaryLotteryList = (mLotteryData.getTabs || []).filter((x: any) => x.TypCode != 'LUK28' && x.Code != 'LHC_001' && x.Code != 'LHC_003');

      const result = [
        ...mLottery.getTabsList.flatMap((x: any) => {
          if (x.TypCode === 'LUK28') {
            return (mLotteryData.getTabs || []).filter((t: any) => t.TypCode === 'LUK28').map((xx: any) => ({
              Title: xx.Name,
              Id: xx.Code,
              TypCode: xx.TypCode,
              LiveMul: xx.LiveMul || [],
            }));
          } else if (x.TypCode === 'LHC') {
            return (mLotteryData.getTabs || []).filter((t: any) => t.Code === 'LHC_001' || t.Code === 'LHC_003').map((xx: any) => ({
              Title: xx.Name,
              Id: xx.Code,
              TypCode: xx.TypCode,
              LiveMul: xx.LiveMul || [],
            }));
          }
          return [];
        }),
        ...(summaryLotteryList.length > 0 ? [{
          Title: t('综合彩票'),
          Id: '',
          TypCode: '',
          LiveMul: [],
        }] : []),
      ];

      const luk28List = result.filter((x: any) => x.TypCode === 'LUK28').sort((a: any, b: any) => {
        const pa = a.IsPopular === true ? 1 : 0;
        const pb = b.IsPopular === true ? 1 : 0;
        return pb - pa;
      });
      const lhcList = result.filter((x: any) => x.Id === 'LHC_001' || x.Id === 'LHC_003');
      const summaryList = result.filter((x: any) => x.Title === t('综合彩票'));

      lotteryTypeList.value = [
        { Title: t('全部'), Id: '', TypCode: '', LiveMul: [], __all: true },
        ...luk28List,
        ...lhcList,
        ...summaryList,
      ];
    });
  });
}

function clickLotteryItem(item: any, index: number) {
  lotterySelectIndex.value = index;
  lotteryMulIndex.value = -1;
  showLotterySub.value = false;
  if (item.__all) {
    lotteryMulList.value = [];
  } else if (item.LiveMul.length === 0 && item.Id !== '') {
    lotteryMulList.value = [];
  } else if (item.Id === '') {
    showLotterySub.value = true;
    lotteryMulIndex.value = 0;
    lotteryMulList.value = [...(mLotteryData.getTabs || []).filter((x: any) => x.TypCode != 'LUK28' && x.Code != 'LHC_001' && x.Code != 'LHC_003').map((xx: any) => ({
      Title: xx.Name,
      Id: xx.Code,
      TypCode: xx.TypCode,
    }))];
  } else {
    lotteryMulIndex.value = 0;
    lotteryMulList.value = [{ Title: t('全部'), Id: 0 }, ...item.LiveMul.map((x: any) => ({
      Title: item.Title + '-' + formatNumber(x),
      Id: x
    }))];
  }
}

function openFilter() {
  nowDate.value = [...dates.value];
  showFilter.value = true;
}
function openTypePicker() {
  showType.value = true;
}
function cancelType() {
  showType.value = false;
}
function confirmLotterySelection() {
  const item = lotteryTypeList.value[lotterySelectIndex.value];
  if (!item) {
    showType.value = false;
    return;
  }
  if (lotteryMulIndex.value === -1) {
    if (item.TypCode !== '') {
      nowLotteryTyp.value = item.TypCode;
      nowLotteryCode.value = '';
    } else {
      nowLotteryCode.value = item.Id;
      nowLotteryTyp.value = '';
    }
    nowLotteryLabel.value = item.Title;
    nowLotteryMul.value = '';
  } else if (showLotterySub.value) {
    const sub = lotteryMulList.value[lotteryMulIndex.value];
    nowLotteryTyp.value = sub.TypCode;
    nowLotteryCode.value = sub.Id;
    nowLotteryLabel.value = sub.Title;
    nowLotteryMul.value = 0;
  } else {
    const sub = lotteryMulList.value[lotteryMulIndex.value];
    if (lotteryMulIndex.value !== 0) {
      nowLotteryLabel.value = sub.Title;
    } else {
      nowLotteryLabel.value = item.Title + '-' + sub.Title;
    }
    nowLotteryCode.value = item.Id;
    nowLotteryTyp.value = '';
    nowLotteryMul.value = sub.Id;
  }
  Idx.value = 1;
  finished.value = false;
  dataList.value = [];
  showType.value = false;
  showFilter.value = false;
  getData();
}
function applyFilter() {
  dates.value = [...nowDate.value];
  Idx.value = 1;
  finished.value = false;
  dataList.value = [];
  showFilter.value = false;
  getData();
}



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


// const hasFooter = computed(() => query.name === 'lotteryRecord');
</script>

<template>
  <view class="lotteryRecord f-col over" :class="[classAdd || 'h-[100%]']">
    <electricHead v-if="!isEmbedded" :title="title" bar-class="!bg-[white]">
      <template #right>
        <view class="f-row fz-14 text-[#54575c] right" @tap.stop="openFilter">{{ $t('记录筛选') }}</view>
      </template>
    </electricHead>
    <view v-if="!isEmbedded && orderType === 1"
      class="f-row f-a-c bg-[#F1F2F5] rounded-full mx-[26rpx] mt-[16rpx] p-[6rpx] h-[76rpx] box-border">
      <view v-for="item in statusTabs" :key="item.value"
        class="flex-1 text-center fz-14 h-[64rpx] leading-[64rpx] rounded-full"
        :class="State == item.value ? 'bg-[#9331F5] text-[white]' : 'text-[#54575c]'"
        @tap.stop="changeStatusTab(item.value)">
        {{ $t(item.name) }}
      </view>
    </view>
    <scroll-view :scroll-y="true" class="listArea bg-[white] listArea"
      :style="{ paddingTop: '10rpx', height: !isEmbedded && orderType === 1 ? 'calc(100% - 180rpx)' : '100%' }"
      @scrolltolower="onReachBottom">
      <view class="empty-content" v-if="dataList.length == 0">
        <nut-empty></nut-empty>
      </view>
      <view v-else>
        <view v-if="dataList.length > 0" class="record">
          <view class="record-item rounded-[20rpx]" v-for="(item, index) in dataList"
            :class="item.State == 1 ? 'bg-[#EAF3FF]' : 'bg-[#F1F2FA]'" :key="index" @tap.stop="goDetail(item)">
            <view class="record-item-title">
              <view class="iconLine">

                <span style="margin-right: 16rpx">{{ (item.LotteryCodeName || item.LotteryCode) +
                  (!isPop && Number(item.LiveMul) > 0 ? `-${formatNumber(item.LiveMul)}` : '') }}</span>
              </view>
              <view class="fz-12" v-if="isPop">{{ $t('第') }}{{ item.PeriodNum }}{{ $t('期') }}</view>
              <view class="text-n-e over fz-12 max-w-[400rpx]" v-else-if="item.PeriodNos && item.PeriodNos.length">
                {{
                  $t('第') +
                  (item.PeriodNos.length > 1
                    ? item.PeriodNos[0] + '-' + item.PeriodNos[item.PeriodNos.length - 1]
                    : item.PeriodNos[0]) +
                  $t('期')
                }}
              </view>
            </view>

            <view class="record-item-body">
              <view class="text1">{{ item.PlayTypName }} {{ !isPop && orderType === 1 ? item.BetContent :
                item.BetsTr.join('')
                }}
              </view>
            </view>
            <view class="h-[1rpx] w-[100%] bg-[#E3E7F2] mb-[20rpx] mt-[10rpx]" />
            <view class="winLine">
              <view class="f-row">
                <view class="text2">{{ $t('投注金额:') }}</view>
                <view class="text2 text-[#E99E94]">
                  {{ item.BetAmount }}
                </view>
              </view>
              <view class="f-row f-a-c">
                <template v-if="item.State == 1">
                  <view class="text-[#E99E94] fz-14">{{ t('未结算') }}</view>
                  <view
                    class="bg-[white] border-1 rounded-[10rpx] border-[#7AB1F8] px-[20rpx] py-[5r[x] text-[#7AB1F8] fz-14 ml-[10rpx]"
                    @tap.stop="clickCancel(item)">{{ t('撤单') }}</view>
                </template>
                <template v-else>
                  <view class="f-row f-a-c">
                    <view class="text2">{{ t('中奖金额:') }}</view>
                    <view class="text2 text-[#E99E94]">{{ item.SettleAmount }}</view>
                  </view>
                  <view
                    class="bg-[white] border-1 rounded-[10rpx] border-[white] px-[20rpx] py-[5r[x] text-[#000] fz-14 ml-[10rpx]"
                    @tap.stop="goDetail(item)">{{ t('详情') }}</view>
                </template>
              </view>
            </view>
            <!--            <template v-else>-->
            <!--              <view class="record-item-title">-->
            <!--                <view class="iconLine">-->
            <!--                  <span style="margin-right: 16rpx">{{ item.LotteryCodeName || item.LotteryCode }}</span>-->
            <!--                </view>-->
            <!--                <view class="statusBtn" >-->
            <!--                  {{ getStatusName(item) }}-->
            <!--                </view>-->
            <!--              </view>-->

            <!--              <view class="record-item-body">-->
            <!--                <view class="winLine text1">-->
            <!--                  <view v-if="orderType === 0">{{ $t('第') }}{{ item.PeriodNum }}{{ $t('期') }}</view>-->
            <!--                  <view v-else-if="item.PeriodNos" class="text-n-e over" :title="$t('第') + item.PeriodNos?.join('-') + $t('期')">-->
            <!--                    {{ $t('第') }}{{ item.PeriodNos[0] + '~' + item.PeriodNos[item.PeriodNos.length - 1] }}{{ $t('期') }}-->
            <!--                  </view>-->
            <!--                  <view class="text1">{{ item.OpenAt }}</view>-->
            <!--                </view>-->
            <!--                <view class="winLine" >-->
            <!--                  <view class="text1">{{ $t('共追') }} {{ item.PeriodNos?.length }} {{ $t('期') }}</view>-->
            <!--                  <view class="text1" v-show="orderType === 1">{{ $t('追号结束') }} {{ item.EndAt ? item.EndAt : '&#45;&#45;' }} </view>-->
            <!--                </view>-->
            <!--                <view class="winLine">-->
            <!--                  <view class="text1">{{ item.PlayTypName }} {{ item.BetContent }}</view>-->
            <!--                  <view class="text1">{{ $t('投注') }} {{ item.CreatedAt }}</view>-->
            <!--                </view>-->
            <!--              </view>-->
            <!--              <view class="winLine">-->
            <!--                <view class="text2">{{ $t('投注额') }}</view>-->
            <!--                <view class="text2">-->
            <!--                  {{ item.BetAmount }}-->
            <!--                </view>-->
            <!--              </view>-->
            <!--            </template>-->

          </view>
          <view v-if="pages > 1">
            <uni-load-more :status="status" />
          </view>
        </view>
      </view>
    </scroll-view>
    <nut-dialog v-model:visible="showCancelDialog" :title="$t('撤单提醒')" :content="($t('确认取消订单') + selectOrder)"
      :cancel-text="$t('取消')" :ok-text="$t('确认')" custom-class="bg-[#fff]" @ok="betCancel" />
  </view>
  <nut-popup v-model:visible="showFilter" safe-area-inset-bottom @close="showFilter = false" position="top"
    :z-index="4000" pop-class="!bg-[#F4F5FB] h-[100vh] !p-[0] !pt-[var(--umy-bar-top)]">
    <view class="!bg-[#ECEDF6] f-col fz-14">
      <umy-logo :barClass="`light_green_bar p-[0_26rpx] !bg-[white]`" height="var(--layout-head-h)">
        <template #logo>
          <nut-icon name="left" custom-color="#000" @tap="showFilter = false"></nut-icon>
        </template>
        <span></span>
        <template #close>
          <div class="text-[#121b34] fz-19  font-[600] title">
            <slot>
              {{ $t('记录筛选') }}
            </slot>
          </div>
          <div class="min-w-[40rpx]">
            <slot name="right">
              <view class="f-row fz-14  text-[#54575c] right" @tap.stop="applyFilter">{{ $t('确认查询') }}</view>
            </slot>
          </div>
        </template>
      </umy-logo>
      <umy-date v-model="nowDate" />
      <view v-if="!isPop" class="f-row bg-[white] py-[35rpx] mt-[24rpx] pl-[26rpx] pr-[26rpx] f-a-c j-s-e"
        @tap="openTypePicker">
        <view class="text-[#3e465b] fz-15">{{ t('彩票类型') }}</view>
        <view class="f-row f-a-c">
          <view class="text-[#3e465b] fz-15">{{ nowLotteryLabel }}</view>
          <umy-item-right />
        </view>
      </view>
    </view>
  </nut-popup>
  <nut-popup v-model:visible="showType" safe-area-inset-bottom @close="showType = false" position="bottom"
    :z-index="4001" pop-class="rounded-[25rpx_25rpx_0_0] !bg-[white]">
    <view class="!bg-[white] f-col fz-14 max-h-[75vh]">
      <view class="f-row j-s-e px-[26rpx] py-[36rpx]">
        <view class="text-[#606060] fz-15" @tap="cancelType">{{ t('取消') }}</view>
        <view class="text-[#d072f4] fz-15" @tap="confirmLotterySelection">{{ t('确认') }}</view>
      </view>

      <scroll-view scroll-y class="max-h-[60vh] mb-[calc(36rpx+var(--umy-nav-bottom))]">
        <view class="border-l-4 border-[#9231f5] ml-[26rpx] pl-[16rpx]  mb-[20rpx]">{{ $t('选择彩票') }}</view>
        <view class="mx-[15rpx]">
          <view class="flex flex-wrap">
            <view v-for="(item, index) in lotteryTypeList" :key="item.Id + index" class="w-1/2 p-[11rpx] fz-13">
              <view class="text-center py-[22rpx] rounded-[12rpx] border-2 whitespace-nowrap text-ellipsis"
                :class="lotterySelectIndex == index ? 'border-[#ba84f9] text-[#d072f4] bg-[#f5ecff]' : 'border-[#f3f4f9] text-[#616161] bg-[#f3f4f9]'"
                @tap="clickLotteryItem(item, index)">
                {{ item.Title }}
              </view>
            </view>
          </view>
        </view>
        <view class="border-l-4 border-[#9231f5] ml-[26rpx] pl-[16rpx] mt-[36rpx] mb-[20rpx]"
          v-if="lotteryMulList.length > 0">
          {{ showLotterySub ? $t('选择彩票') : $t('选择倍场') }}
        </view>
        <view class="mx-[15rpx]" v-if="lotteryMulList.length > 0">
          <view class="flex flex-wrap">
            <view v-for="(item, index) in lotteryMulList" :key="item.Id + index" class="w-1/2 p-[11rpx] fz-13">
              <view class="text-center py-[22rpx] rounded-[12rpx] border-2 whitespace-nowrap text-ellipsis"
                :class="lotteryMulIndex == index ? 'border-[#ba84f9] text-[#d072f4] bg-[#f5ecff]' : 'border-[#f3f4f9] text-[#616161] bg-[#f3f4f9]'"
                @tap="lotteryMulIndex = index">
                {{ item.Title }}
              </view>
            </view>
          </view>
        </view>
      </scroll-view>

    </view>
  </nut-popup>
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
    padding: 26rpx;

    .record-item {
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

:deep(.nut-popup) {
  --nut-white: #ffffff !important;
}

.orange .bg-\[\#9331F5\] {
  background-color: #fc5800 !important;
}
.orange .text-\[\#d072f4\] {
  color: #fc5800 !important;
}
.orange .border-\[\#9231f5\] {
  border-color: #fc5800 !important;
}
.orange .border-\[\#ba84f9\] {
  border-color: #fc5800 !important;
}
.orange .bg-\[\#f5ecff\] {
  background-color: #ffdecd !important;
}
</style>
