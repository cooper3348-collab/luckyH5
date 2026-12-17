<template>
  <view class="transaction-detail-page f-col f-a-c w-[100%]  h-[100%]  !bg-[white]">
    <!-- <div class="flex-1 bg-[#fff]"> -->
    <electricHead :title="$t('账户明细')" bar-class="!bg-[white]">
      <template #right>
        <view class="f-row fz-14 text-[#54575c] right" @tap.stop="clickShowType">{{ $t('记录筛选') }}</view>
      </template>
    </electricHead>
    <view class="f-row bg-[white] w-[100%]">
      <view class="f-col flex-1 f-cc">
        <view class="text-[#606060] fz-16">{{ t('收入金额') }}</view>
        <view class="text-[#a134f1] fz-16 mt-[40rpx] mb-[28rpx]">{{ activeTab.TotalIncome }}</view>
      </view>
      <view class="w-[1rpx] h-[115rpx] bg-[#616161]" />
      <view class="f-col flex-1 f-cc">
        <view class="text-[#606060] fz-16">{{ t('支出金额') }}</view>
        <view class="text-[#a134f1] fz-16 mt-[40rpx] mb-[28rpx]">{{ activeTab.TotalPay }}</view>
      </view>
    </view>
    <view class="f-g w-[100%] over">
      <scroll-view :scroll-y="true" class="!bg-[white] transaction-list f-g w-[100%] mb-[var(--umy-nav-bottom)]"
        style="height: calc(var(--layout-nonav-view-h) - var(--umy-nav-bottom) - 182rpx)"
        @scrolltolower="onReachBottom">
        <view class="empty-content" v-if="dataList.length == 0">
          <nut-empty />
        </view>
        <view v-else>
          <view class="listCard bg-[white]" v-if="dataList.length > 0">
            <view v-for="item in dataList" :key="item.Id" class="f-col  w-[100%] ">
              <view class="f-row bg-[#f3f4fa] pt-[34rpx] pb-[23rpx] j-s-e border-b-1 border-[#e1e1e1]"
                v-if="item.isFirstOfDay">
                <view class="text-[#000000] ml-[26rpx] font-[700] fz-16">{{ item.Day }}</view>
                <view class="f-row f-a-c mr-[26rpx]">
                  <view class="text-[#7c859c] fz-12 ">{{ t('收入:') + item.DayIncome }}</view>
                  <view class="text-[#7c859c] fz-12 ml-[10rpx]">{{ t("支出:") + item.DayPay }}</view>
                </view>
              </view>
              <view class="f-row j-s-e  pl-[26rpx] pr-[26rpx]  py-[28rpx]" @tap="goDetail(item)">
                <view class="#text-[#545454] fz-13">{{ (Number(item.Category) == 1 ? `[+] ` : `[-]
                  `) + item.ChangeTypeName }}
                </view>
                <view class="money" :class="[Number(item.Category) == 1 ? 'text-[#FF0000]' : 'text-[#5d6b9d]']">
                  {{ Number(item.Category) == 1 ? `+${Math.abs(item.Amount)}` : `-${Math.abs(item.Amount)}` }}
                </view>
              </view>
              <view class="h-[1rpx] ml-[35rpx] mr-[42rpx] bg-[#e1e1e1]" />
            </view>
            <view v-if="pages > 1">
              <uni-load-more :status="status"
                :contentText="{ contentnomore: t('没有更多数据了'), contentdown: t('上拉加载更多') }" />
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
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
          <div class="text-[#121b34] fz-19 bottom2 p-a font-[600] title">
            <slot>
              {{ $t('记录筛选') }}
            </slot>
          </div>
          <div class="min-w-[40rpx]">
            <slot name="right">
              <view class="f-row fz-14  text-[#54575c] right" @tap.stop="refresh">{{ $t('确认查询') }}</view>
            </slot>
          </div>
        </template>
      </umy-logo>
      <umy-date v-model="nowDate" />
      <view class="f-row bg-[white] py-[35rpx] mt-[24rpx] pl-[26rpx] pr-[26rpx] f-a-c j-s-e" @tap="showType = true">
        <view class="text-[#3e465b] fz-15">{{ t('类型选择') }}</view>
        <view class="f-row f-a-c">
          <view class="text-[#3e465b] fz-15">{{ getTypeName }}</view>
          <umy-item-right />
        </view>
      </view>
    </view>
  </nut-popup>

  <nut-popup v-model:visible="showType" safe-area-inset-bottom @close="showType = false" position="bottom"
    :z-index="4001" pop-class="rounded-[25rpx_25rpx_0_0] !bg-[white]">
    <view class="!bg-[white] f-col fz-14">
      <view class="f-row j-s-e px-[26rpx] py-[36rpx]">
        <view class="text-[#606060] fz-15" @tap="clickCancel">{{ t('取消') }}</view>
        <view class="text-[#d072f4] fz-15" @tap="clickEnter">{{ t('确认') }}</view>
      </view>
      <view class="h-[1rpx] w-[100%]"></view>
      <view class="px-[16rpx]">
        <nut-row justify="space-between" align="center">
          <nut-col :span="6" v-for="item in typeList">
            <view
              class="bg-[#f3f4f9] rounded-[12rpx] border-2 mx-[8rpx] my-[14rpx] text-center f-ror f-cc h-[80rpx] f-row py-[22rpx] fz-13"
              :class="typeValue == item.Code ? 'border-[#ba84f9] text-[#d072f4] bg-[#f5ecff] type-selected' : 'border-[#f3f4f9] text-[#616161]'"
              @tap="typeValue = item.Code">
              {{ item.Val }}
            </view>
          </nut-col>
        </nut-row>
      </view>
    </view>
  </nut-popup>
</template>

<script setup lang="ts">
import { imgSrc } from '@/api/axios';
import { getAccountChangeList, getDepositList, getWithdrawList } from '@/api/cash';
import { t } from '@/i18n';
import { formatDateTime } from '@/utils/time';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { electricHead } from "@/pages/view/heads";
import Transaction_item from "@/pages/me/transaction/transaction_item.vue";
import { useDict } from "@/store";
import { goRoute } from "@/utils/route";
const showFilter = ref(false)
const showType = ref(false)
const typeValue = ref('0')
const mDict = useDict();
mDict.apiDict('3avl8App');
const pages = ref(0);
const status = ref('more');
const typeList = ref([] as any)
const nowDate = ref([new Date(), new Date()])
const activeTab = reactive({
  ChangeTypeNew: '0',
  TotalIncome: 0,
  TotalPay: 0,
  Idx: 1,
  Total: 0,
  loading: false,
  date: [new Date(), new Date()]

}); // 默认选中"资金明细"
const dataList = ref<any[]>([]);
const dailyMap = new Map()
const getData = () => {
  let fun: any = getAccountChangeList;
  const params = {
    Size: 20,
    Idx: activeTab.Idx,
    ChangeTypeNew: parseInt(activeTab.ChangeTypeNew),
    StartTime: activeTab.date[0] ? formatDateTime(new Date(activeTab.date[0]), false) : undefined,
    EndTime: activeTab.date[1] ? formatDateTime(new Date(activeTab.date[1]), true) : undefined
  };
  if (activeTab.loading) return;
  activeTab.loading = true;
  if (activeTab.Idx == 1) {
    dataList.value = [];
  }
  fun(params)
    .then((res: any) => {
      if (res.status?.Code === 'ES_1000') {
        const rows = res.data?.Rows || [];
        if (activeTab.Idx == 1) {
          dataList.value = rows;
        } else {
          dataList.value.push(...rows);
        }

        (res.data?.DailyAmountList || []).forEach(item => {
          dailyMap.set(item.DateStr, {
            Income: Number(item.Income),
            Pay: Number(item.Pay)
          });
        });
        const firstRowOfDay = new Set();

        dataList.value.forEach(row => {
          const dateStr = row.CreatedAt.slice(0, 10); // 2026-01-02

          // 默认不显示
          row.DayIncome = '';
          row.DayPay = '';
          row.isFirstOfDay = false;

          // 如果是当天第一条
          if (!firstRowOfDay.has(dateStr)) {
            firstRowOfDay.add(dateStr);
            row.isFirstOfDay = true;

            // 填充汇总数据
            const daily = dailyMap.get(dateStr);
            if (daily) {
              row.DayIncome = daily.Income;
              row.DayPay = daily.Pay;
              row.Day = dateStr;
            }
          }
        });
        activeTab.Total = res.data?.Total || res.data?.Count || 0;
        activeTab.TotalPay = res.data?.TotalPay || 0;
        activeTab.TotalIncome = res.data?.TotalIncome || 0;
        pages.value = Math.ceil(res.data?.Total / 20);
      }
    })
    .finally(() => {
      activeTab.loading = false;
    });
};

onMounted(() => {
  getData()
})

function refresh() {
  activeTab.Idx = 1
  showFilter.value = false
  activeTab.date = nowDate.value
  getData()
}
function clickCancel() {
  typeValue.value = '0'
  showType.value = false
}
function clickEnter() {
  activeTab.ChangeTypeNew = typeValue.value
  showType.value = false
}
function clickShowType() {
  showFilter.value = true
  typeList.value = [...[{
    Code: "0",
    Val: t('全部')
  }], ...mDict.option('3avl8App')]
}
const onReachBottom = () => {
  if (activeTab.Idx >= pages.value) {
    status.value = 'nomore';
    return;
  }
  if (activeTab.loading) return;
  // status.value = 'loading';
  activeTab.Idx = ++activeTab.Idx;
  getData();
  setTimeout(() => {
    if (activeTab.Idx >= pages.value) {
      status.value = 'noMore';
    } else {
      status.value = 'more';
    }
  }, 1000);
};

const getTypeName = computed(() => {
  return typeList.value.find((x: any) => x.Code == activeTab.ChangeTypeNew)?.Val
})
function next() {
  activeTab.Idx += 1;
  getData();
}

function goDetail(item) {
  uni.setStorageSync('tradeDetail', item)
  uni.navigateTo({
    url: `/pages/me/menu?name=transactionDetail&title=` + t('账单详情')
  });
}

// uni.setNavigationBarTitle({
//   title: t('交易明细')
// });
</script>

<style lang="scss" scoped>
.transaction-detail-page {
  background-color: #eee;
  //   padding: 20rpx; // 留出顶部导航栏的空间

  .tabs {
    display: flex;
    justify-content: space-around;
    background-color: #fff;
    border-radius: 0 0 10rpx 10rpx;
    padding: 10rpx;
    box-sizing: border-box;

    .tab-item {
      flex: 1;
      text-align: center;
      padding: 15rpx 0;
      font-size: 26rpx;
      color: #666;
      border-radius: 8rpx;
      transition: all 0.2s ease;
      line-height: 26rpx;

      &.active {
        background-color: #e0e0e0;
        color: var(--theme-color);
        font-weight: bold;
      }
    }
  }

  .transaction-list {
    margin: 20rpx 0 0rpx;
    background-color: #eee;
    border-radius: 10rpx;

    .head {
      background-color: #fff;
    }

    .typeTabs {
      padding: 16rpx 10rpx;
      background-color: #fff;
    }

    .cardItem {
      margin-bottom: 20rpx;
      border-radius: 16rpx;
      padding: 24rpx 28rpx;
      background-color: #fff;
      font-size: 26rpx;

      .topLine {
        padding-bottom: 26rpx;
        border-bottom: 2rpx solid rgb(238, 238, 238);
        color: rgb(153, 153, 153);

        .icon {
          width: 36rpx;
          height: 36rpx;
          margin-right: 12rpx;
        }
      }

      .cardLine {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20rpx;
        line-height: 40rpx;
        margin: 12rpx 0;

        .cardLeft {
          color: rgb(102, 102, 102);
        }
      }
    }

    .cardItem2 {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: #fff;
      padding: 24rpx 20rpx;
      border-radius: 16rpx;
      border-bottom: 2rpx #eee solid;
      margin-bottom: 20rpx;

      .left {
        line-height: 40rpx;
        font-size: 26rpx;
        color: rgb(153, 153, 153);
      }

      .typeName {
        font-size: 28rpx;
        color: rgb(51, 51, 51);
      }

      .money {
        &.addcolor {
          color: rgb(242, 77, 47);
        }

        &.subcolor {
          color: rgb(61, 162, 6);
        }

        font-size: 40rpx;
      }
    }

    .no-data {
      text-align: center;
      padding: 50rpx;
      color: #999;
      font-size: 28rpx;
    }
  }

  .empty-content {
    height: 100%;
  }
}

.title {
  font-family: SourceHanSansSC；
}

.orange .type-selected {
  border-color: #fc5800 !important;
  color: #fc5800 !important;
  background-color: #ffdecd !important;
}

.orange .text-\[\#d072f4\] {
  color: #fc5800 !important;
}

.orange .text-\[\#a134f1\] {
  color: #fc5800 !important;
}

.bottom2 {
  left: 50% !important;
  top: 50% !important;
  transform: translate(-50%, -50%) !important
}
</style>
