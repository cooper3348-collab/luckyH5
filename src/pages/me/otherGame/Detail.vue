<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { tgAccountPage } from '@/api/cash';

import { tdGetBalance } from '@/api/third';
// import Empty from '@/components/Empty/index.vue';
// import WalletInfoBar from '@/components/User/WalletInfoBar.vue';
import dayjs from 'dayjs';
// import { rpxToPx } from '@/utils/rpxtopx';
import { onLoad } from '@dcloudio/uni-app';
import Transfer from './Transfer.vue';
import { useQuery } from '@/utils/useQuery';

const userStore = useUser();

const Idx = ref(1);
const loading = ref(false);
const finished = ref(false);
const list = ref<any[]>([]);
const State = ref(-1);
const show = ref(false);
const StartTime = ref();
const EndTime = ref();

const dateTimr = computed({
  set([s, e]) {
    StartTime.value = s;
    EndTime.value = e;
  },
  get() {
    return [StartTime.value || '', EndTime.value || ''];
  }
});

const Currency = computed(() => userStore.user.Currency);

const statusList = [
  {
    name: '<t=全部',
    value: -1
  },
  {
    name: '<t=转入',
    value: 0
  },
  {
    name: '<t=转出',
    value: 1
  }
  // {
  //   name: '收益',
  //   value: 3
  // }
];

const detailData = ref({
  Balance: '0'
});

// 获取余额
const getBalance = () => {
  tdGetBalance({ Currency: Currency.value, PlatformCode: `${query.value.PlatformCode || ''}` }).then((res) => {
    if (res.data) {
      detailData.value = res.data;
    }
  });
};

// 获取流水
const getData = (PlatformCode: string) => {
  loading.value = true;
  tgAccountPage({
    EndTime: EndTime.value,
    Page: { Idx: Idx.value, Size: 10 },
    StartTime: StartTime.value,
    IncomeFlag: State.value as -1 | 0 | 1,
    Currency: userStore.user.Currency,
    PlatCode: PlatformCode || ''
  }).then((res) => {
    loading.value = false;
    if (res.status?.Code === 'ES_1000') {
      const Rows = res.data.Rows || [];
      list.value = [...list.value, ...Rows];
      if (list.value.length === res.data.Count) {
        finished.value = true;
      }
    } else {
      // 500 就结束
      finished.value = true;
    }
  });
  // getAccountChangeList({
  //   EndTime: EndTime.value,
  //   Idx: Idx.value,
  //   Size: 20,
  //   StartTime: StartTime.value,
  //   // Category: '',
  //   // Currency: Currency.value,
  //   // Typ: State.value // 	integer($int) 1.余额流水 2.利息流水
  //   ChangeTypes: State.value === 0 ? [24, 25] : [State.value] // 	integer($int) 1.余额流水 2.利息流水
  // }).then((res) => {
  //   loading.value = false;
  //   if (res.data?.status?.Code === 'ES_1000') {
  //     const Rows = res.data?.data?.Rows || [];
  //     list.value = [...list.value, ...Rows];
  //     if (list.value.length === res.data.data.Total) {
  //       console.log('finished', finished.value);
  //       finished.value = true;
  //     }
  //   } else {
  //     // 500 就结束
  //     finished.value = true;
  //   }
  // });
};
const query = useQuery((options) => {});
const onLoadData = () => {
  Idx.value++;
  console.log(Idx.value);
  getData(query.value.PlatformCode);
};

onLoad((option) => {
  getBalance();
  query.value = { ...option };
  getData(query.value.PlatformCode);
});
const pageRef = ref();
const goToPage = (type: string) => {
  query.value.typ = type;
  pageRef.value.open('bottom');
  // router.push({ name: 'gameBalanceTransfer', query: { ...route.query, type, Currency: Currency.value } });
};

const onConfirm = (val: any) => {
  show.value = false;
  console.log(val);
  if (val?.length > 0) {
    Idx.value = 1;
    list.value = [];
    finished.value = false;
    StartTime.value = dayjs(val[0])?.format('YYYY-MM-DD');
    EndTime.value = dayjs(val[1])?.format('YYYY-MM-DD');
    getData(query.value.PlatformCode);
  }
};

// 流水状态切换
const changeStatus = (item: any) => {
  Idx.value = 1;
  list.value = [];
  finished.value = false;
  console.log(item);
  // console.log('val', val)
  State.value = item.value;
  getData(query.value.PlatformCode);
};

// 币种切换
const handleChange = () => {
  getBalance();
  Idx.value = 1;
  list.value = [];
  finished.value = false;
  getData(query.value.PlatformCode);
};

watch(Currency, handleChange);

const obj: any = {
  1: t('转入'), // 会员转入
  2: t('转出'), // 会员转出
  3: t('转入'), // 平台转入
  4: t('转出'), // 平台转出
  5: t('转出'), // 利息转出
  6: t('收益') // 利息
};
</script>
<template>
  <div class="viewContent">
    <!-- <van-nav-bar :title="route.query?.PlatformCode + $t('余额')" :border="false">
      <template #left>
        <div @tap.stop="() => router.back()" class="fz15 f-row f-a-c w-[160rpx]" style="color: #fff0">
          <van-icon name="arrow-left" />
          {{ $t('返回') }}
        </div>
      </template>
    </van-nav-bar> -->
    <div class="top">
      <div class="flex line1">
        <div>{{ query.PlatformCode }}{{ $t('余额') }}({{ Currency }})</div>
        <!-- <van-dropdown-menu class="offset">
          <van-dropdown-item v-model="Currency" :options="options" @change="handleChange" />
        </van-dropdown-menu> -->
        <umy-currency />
      </div>
      <div class="text1">
        <span v-numfmt="detailData.Balance || 0"></span>
      </div>

      <!-- <van-row class="line2" gutter="20">
        <van-col span="8">
          <div class="label">{{ $t('昨日收益') }}</div>
          <div class="value">
            <span v-numfmt="detailData.YesterdayInterest || 0"></span>
          </div>
        </van-col>
        <van-col span="8">
          <div class="label">{{ $t('未领收益') }}</div>
          <div class="value">
            <div>
              <span v-numfmt="detailData.Interest || 0"></span>
            </div>
            <div v-if="Number(detailData.Interest) > 0" class="receiveBtn" @tap="showModal">{{ $t('领取') }}</div>
          </div>
        </van-col>
        <van-col span="8">
          <div class="label">{{ $t('累计收益') }}</div>
          <div class="value">
            <span v-numfmt="detailData.TotalInterest || 0"></span>
          </div>
        </van-col>
      </van-row> -->
      <nut-row class="line3" gutter="30">
        <nut-col span="12">
          <div class="btn" @tap="goToPage('out')">{{ $t('转出') }}</div>
        </nut-col>
        <nut-col span="12">
          <div class="btn btn2" @tap="goToPage('in')">{{ $t('转入') }}</div>
        </nut-col>
      </nut-row>
    </div>

    <div class="mainBody">
      <div class="f-row f-a-c line">
        <div class="title f-s mr-[80rpx] text-n">{{ $t('资金明细') }}</div>
        <div class="w-[100%]">
          <uni-datetime-picker
            type="daterange"
            v-model="dateTimr"
            :clear-icon="false"
            @change="onConfirm"
            :placeholder="$t('请选择日期')"
            :end="new Date().getTime()"
          />
        </div>
      </div>
      <div class="f-row f-a-c j-s-e w-[100%] pb-[20rpx]">
        <div
          v-for="item in statusList"
          :key="item.name"
          :class="{ 'bg-[var(--theme-color)] text-[#fff]': State == item.value }"
          @tap="changeStatus(item)"
          class="w-[calc(33%-4rpx)] f-row border border-[#aaa9] f-cc h-[60rpx] fz-14 rounded-[30rpx]"
        >
          {{ $t(item.name) }}
        </div>
      </div>
      <!-- <nut-list @scroll="onLoadData" :container-height="600" :height="rpxToPx(100)" style="--nut-list-item-margin: 0" :listData="" v-slot="{ item }"> -->
      <div class="f-col w-[100%]">
        <div class="listItem f-col w-[100%] f-cc fz-16 h-[120rpx]" v-for="item in list" :key="item.Id">
          <div class="f-row j-s-e w-[100%]">
            <span>{{ item.PlatName }}</span>
            <span :class="item.IsIncome ? 'text-[#f51c1c]' : 'text-[#14a334]'"
              >{{ item.IsIncome ? '+' : '-' }}{{ item.Amount }}{{ item.Currency }}
            </span>
          </div>
          <div class="right f-row j-s-e fz-13 w-[100%]">
            <span>
              {{ item.OrderNo }}
            </span>
            <span>
              {{ item.CreatedAt }}
            </span>
          </div>
        </div>
        <uni-load-more
          status="loading"
          v-if="loading"
          :contentText="{
            contentrefresh: $t('正在加载...')
          }"
        />
        <template v-else>
          <uni-load-more
            status="more"
            v-if="!finished"
            @tap="onLoadData"
            :contentText="{
              contentdown: $t('点击加载更多')
            }"
          />
          <uni-load-more
            status="noMore"
            v-else
            :contentText="{
              contentnomore: $t('没有更多数据了')
            }"
          />
        </template>
      </div>
      <!-- </nut-list> -->
      <nut-empty v-if="!loading && !list.length" />
    </div>
    <uni-popup ref="pageRef" :is-mask-click="false" :mask-click="false">
      <div class="h-[50vh] f-col p-r bg-[#eee]">
        <uni-icons type="closeempty" class="p-a right-[40rpx] top-[20rpx]" color="#000" size="60rpx" @tap="pageRef.close()" />
        <div class="h-[90rpx]"></div>
        <Transfer class="h-[100%]" :PlatformCode="query.PlatformCode" @close="pageRef.close()" :type="query.typ" />
      </div>
    </uni-popup>
  </div>
</template>

<style lang="scss" scoped>
.viewContent {
  // min-height: 100vh;
  // background-color: rgb(238, 238, 238);
  position: relative;
  padding-bottom: 40rpx;

  :deep() {
    .van-dropdown-menu__bar {
      height: 56rpx;
      padding: 0 20rpx;
      border-radius: 200rpx;
    }

    .van-dropdown-menu__item {
      height: 56rpx;
      padding: 0;
    }
  }

  .top {
    background-color: #fff;
    margin: 20rpx;
    padding: 52rpx;
    border-radius: 20rpx;

    .line1 {
      justify-content: space-between;
      align-items: center;
      font-size: 36rpx;
      color: rgb(102, 102, 102);
      margin-bottom: 28rpx;
    }

    .text1 {
      font-size: 50rpx;
      font-weight: bold;
      margin-bottom: 20rpx;
      color: rgb(51, 51, 51);
    }

    .line2 {
      background-color: rgb(245, 248, 250);
      padding: 29rpx 40rpx;
      margin-bottom: 40rpx;

      .label {
        font-size: 26rpx;
        color: rgb(102, 102, 102);
      }

      .value {
        font-size: 32rpx;
        font-weight: bold;
        color: rgb(51, 51, 51);
        // justify-content: space-between;
        // align-items: center;
      }

      .receiveBtn {
        font-size: 26rpx;
        color: rgb(61, 130, 245);
        font-weight: normal;
      }
    }

    .line3 {
      .btn {
        background-color: rgba(12, 24, 108, 0.05);
        height: 76rpx;
        line-height: 76rpx;
        text-align: center;
        border-radius: 16rpx;
        font-size: 32rpx;
        color: var(--theme-color, #0c186c);
      }

      .btn2 {
        background-color: var(--theme-color, #0c186c);
        color: #fff;
      }
    }
  }

  .mainBody {
    background-color: #fff;
    margin: 20rpx;
    border-radius: 20rpx;
    padding: 20rpx 30rpx;
    color: rgb(51, 51, 51);

    .statusTabs {
      background-color: #fff;

      :deep() {
        .van-tabs__line {
          display: none;
          // background-color: var(--theme-color, #0c186c);
        }

        .van-tab {
          border-radius: 200rpx;
          width: 100% !important;
          height: 56rpx;
          padding: 0 22rpx;
          flex: inherit;
          border: 2rpx solid rgb(229, 229, 229);
          margin-right: 14rpx;
        }

        .van-tab--active {
          background-color: var(--theme-color, #0c186c);
          color: #fff;
          border: 0;
        }

        .van-tabs__wrap {
          height: 56rpx;
        }

        .van-tabs__nav {
          padding: 0;
        }
      }
    }

    .line {
      margin-bottom: 16rpx;
    }

    .title {
      font-size: 36rpx;
    }

    .listItem {
      // font-size: 24rpx;
      padding-top: 0rpx;
      & + .listItem {
        box-shadow: 0 -2rpx 0 0rpx #0004;
      }
      .right {
        color: rgb(153, 153, 153);
      }
    }
  }
}

.dark {
  .viewContent {
    background-color: #31343b;

    .top {
      background-color: #202125;

      .line1 {
        color: rgb(255, 255, 255);
      }

      .text1 {
        color: rgb(225, 225, 225);
      }

      .line2 {
        background-color: rgb(245, 248, 250, 0);

        .label {
          color: rgb(255, 255, 255, 0.7);
        }

        .value {
          color: rgb(255, 255, 255);
          // justify-content: space-between;
          // align-items: center;
        }

        .receiveBtn {
          color: rgb(61, 130, 245);
        }
      }

      .line3 {
        .btn {
          background-color: rgba(12, 24, 108, 0.05);
          color: #d9c090;
          border-radius: 12rpx;
          border: #d9c090 2rpx solid;
        }

        .btn2 {
          background-color: #d9c090;
          color: #fff;
        }
      }
    }

    .mainBody {
      background-color: #202125;

      color: rgb(255, 255, 255);

      .statusTabs {
        background-color: #fff0;

        :deep() {
          --van-tabs-nav-background: #fff0;
          .van-tab {
            border: 2rpx solid rgb(229, 229, 229);
          }

          .van-tab--active {
            background-color: #d9c090;
            color: #fff;
          }
        }
      }

      .listItem {
        .right {
          color: rgb(153, 153, 153);
        }
      }
    }
  }
}

.dark_green {
  .viewContent {
    background-color: #31343b;

    .top {
      background-color: #202125;

      .line1 {
        color: rgb(255, 255, 255);
      }

      .text1 {
        color: rgb(225, 225, 225);
      }

      .line2 {
        background-color: rgb(245, 248, 250, 0);

        .label {
          color: rgb(255, 255, 255, 0.7);
        }

        .value {
          color: rgb(255, 255, 255);
          // justify-content: space-between;
          // align-items: center;
        }

        .receiveBtn {
          color: rgb(61, 130, 245);
        }
      }

      .line3 {
        .btn {
          background-color: rgba(12, 24, 108, 0.05);
          color: #c9fc01;
          border-radius: 12rpx;
          border: #c9fc01 2rpx solid;
        }

        .btn2 {
          background-color: #c9fc01;
          color: #000;
        }
      }
    }

    .mainBody {
      background-color: #202125;

      color: rgb(255, 255, 255);

      .statusTabs {
        background-color: #fff0;

        :deep() {
          --van-tabs-nav-background: #fff0;
          .van-tab {
            border: 2rpx solid rgb(229, 229, 229);
          }

          .van-tab--active {
            background-color: #c9fc01;
            color: #000;
          }
        }
      }

      .listItem {
        .right {
          color: rgb(153, 153, 153);
        }
      }
    }
  }
}
</style>
