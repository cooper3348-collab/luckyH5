<script setup lang="ts">
import { ref, reactive, toRefs, type PropType } from 'vue';
import { useUser } from '@/store';
import { tdGameOrder } from '@/api/third';
import dayjs from 'dayjs';
import { onMounted } from 'vue';
const emits = defineEmits(['update:total']);
const mTotal = reactive({ Idx: 1, Total: 0, Size: 30 });
const userStore = useUser();
const listData: any = ref([]);
const props = defineProps({
  PlatformCode: {
    type: String,
    default: ''
  },
  PlatformGameCode: {
    type: String,
    default: ''
  },
  PlatformGame: {
    type: String,
    default: ''
  },
  date: {
    type: Array as PropType<Date[]>,
    default: () => [new Date(), new Date()]
  }
});

const { PlatformCode, PlatformGame, date } = toRefs(props);

const TotalOrder = ref({ Total: 0, BetAmount: '0', SettleAmount: '0', ProfitAmount: '0' });
const loading = ref(false);
const getData = () => {
  loading.value = true;
  // 游戏记录
  tdGameOrder({
    PlatformCode: PlatformCode.value,
    // GameCode: PlatformCode.value,
    ClassCode: PlatformGame.value,
    StartTime: dayjs(date.value[0]).format('YYYY-MM-DD') + ' 00:00:00',
    EndTime: dayjs(date.value[1]).format('YYYY-MM-DD') + ' 23:59:59',
    Currency: userStore.user.Currency,
    Page: {
      Idx: mTotal.Idx,
      Size: mTotal.Size
    }
  })
    .then((res) => {
      const { status, data } = res;
      if (status.Code === 'ES_1000' && data) {
        const { Rows = [], TotalOrder: mTo, Count } = data;
        listData.value = Rows;
        TotalOrder.value = mTo || { Total: 0, BetAmount: '0', SettleAmount: '0', ProfitAmount: '0' };
        mTotal.Total = Count;
        TotalOrder.value.Total= mTotal.Total
        emits('update:total', TotalOrder.value);
      }
    })
    .finally(() => {
      loading.value = false;
    });
};

function maskOrderNo(no?: string) {
  if (!no) return '--';
  return no.length > 10 ? `${no.slice(0, 5)}****${no.slice(-5)}` : no;
}

function copyOrderNo(no?: string) {
  if (!no) return;
  uni.setClipboardData({ data: no, showToast: true });
}

function goToDetail(item: any) {
  uni.setStorageSync('gameRecordDetail', item);
  // uni.navigateTo({url: '/pages/me/recordDetail/index'});
}

onMounted(() => {
  getData();
});

defineExpose({
  getData,
  TotalOrder
});
</script>

<template>
  <div class="recordContent !pb-[100rpx]">
    <template v-if="!loading">
      <div class="record" v-if="listData.length > 0">
        <div class="record-item" v-for="(item, index) in listData" :key="index" @tap="goToDetail(item)">
          <div class="record-item-title">
            <div class="gameTitle">{{ item.GameName || '--' }}</div>
            <div>{{ item.WinLoseAmount }}</div>
          </div>
          <div class="winLine">
            <div>
              {{ $t('注单号') }}
              {{ maskOrderNo(item.OrderNo) }}
            </div>
            <div class="copyBtn" @tap.stop="copyOrderNo(item.OrderNo)">{{ $t('复制') }}</div>
          </div>
          <div class="winLine">
            {{ $t('局号') }}
            {{ item.RoundNo }}
          </div>
          <div class="winLine">
            <div>
              {{ $t('投注') }}
              {{ item.BetAmount }}
            </div>
            <div class="text1">{{ item.CreatedAt }}</div>
          </div>
        </div>
      </div>
      <div v-else class="empty">
        <nut-empty :description="$t('暂无数据')" />
      </div>
      <div class="f-row f-cc p-f bottom-[0] pb-[var(--umy-nav-bottom)] bg-[#fff] w-[100%]">
        <nut-pagination
          class="my-[10rpx]"
          v-model="mTotal.Idx"
          @change="getData"
          :page-count="Math.ceil(mTotal.Total / mTotal.Size)"
          v-if="!(mTotal.Idx == 1 && mTotal.Total < mTotal.Size)"
        />
      </div>
    </template>
    <div v-else>
      <uni-load-more status="loading" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .typeTabs {
    background-color: #31343b;
    :deep() {
      .van-tabs__nav {
        background-color: #31343b;
      }
      .van-tab {
        background-color: #31343b;
        color: rgb(211, 212, 215);
      }

      .van-tab--active {
        color: rgb(34, 41, 57);
        background-color: rgb(198, 172, 122);
      }
    }
  }

}

.dark_green {
  .typeTabs {
    background-color: #31343b;
    :deep() {
      .van-tabs__nav {
        background-color: #31343b;
      }
      .van-tab {
        background-color: #31343b;
        color: rgb(211, 212, 215);
      }

      .van-tab--active {
        color: rgb(34, 41, 57);
        background-color: rgb(198, 172, 122);
      }
    }
  }

}



.empty {
  display: flex;
  align-items: center;
  justify-content: center;
}

.record {
  padding: 20rpx 20rpx 100rpx;

  .record-item {
    background-color: #fff;
    // height: 38rpx;
    border-radius: 16rpx;
    padding: 24rpx 28rpx;
    margin-bottom: 16rpx;
    color: rgb(51, 51, 51);

    .record-item-title {
      height: 40rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: bold;
      .gameTitle {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      img {
        display: inline;
        margin-right: 16rpx;
      }

      button {
        font-size: 24rpx !important;
        height: 48rpx;
        width: 136rpx;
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
      height: 40rpx;
      font-size: 24rpx;
    }

    .line {
      display: flex;
      align-items: center;
      height: 40rpx;
    }

    .text1 {
      color: rgb(153, 153, 153);
      font-size: 24rpx;
    }

    .copyBtn {
      color: var(--theme-color, #0c186c);
      font-size: 24rpx;
      padding: 0 8rpx;
    }

    .coinImg {
      width: 30rpx;
      height: 30rpx;
      margin: 0 12rpx;
      display: inline;
    }
  }
}

.typeTabs {
  padding: 16rpx 20rpx;
  background-color: #fff;

  :deep() {
    .van-tabs__line {
      display: none;
    }

    .van-tab {
      color: rgb(102, 102, 102);
      border-radius: 20rpx;
      width: 160rpx;
      height: 56rpx;
      margin-right: 8rpx;
      border: 2rpx solid rgb(229, 229, 229);
      background-color: rgb(221, 221, 221);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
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

.statusTabs {
  :deep() {
    .van-tabs__line {
      display: none;
    }

    .van-tab--active {
      color: var(--theme-color, #0c186c);
    }
  }
}
.timeView {
  background-color: white;
  display: flex;
  justify-content: space-between;
  border-bottom-color: #ccc;
  border-bottom-width: 2rpx;
  align-items: center;
}
.date_short_view {
  display: flex;
  justify-content: center;
}
.date_short {
  display: flex;
  align-items: center;
  flex-direction: column;
  position: relative;
}
.date_short_view span {
  font-family: 'PingFang SC', sans-serif;
  font-weight: normal;
  font-size: 28rpx;
  color: rgb(51, 51, 51);
  text-align: center;
  letter-spacing: -0.4rpx;
  margin-left: 20rpx;
  margin-right: 20rpx;
}
.dateSel {
  color: rgb(2, 24, 108) !important;
  font-weight: 500;
}
.line {
  width: 56rpx;
  height: 4rpx;
  background-color: rgb(2, 24, 108) /* 请填入背景颜色值 */;
  border: none;
  position: absolute;
  bottom: -27rpx;
}

.totalView {
  background-color: white;
  padding-top: 11rpx;
  padding-bottom: 11rpx;
  display: flex;
}
.totalView span {
  font-family: 'PingFang SC', sans-serif;
  font-weight: normal;
  font-size: 24rpx;
  color: #6e6a5e; /* brownishGrey */
  text-align: center;
}
.date_select_view {
  display: flex;
  border: 2rpx solid rgb(229, 229, 229);
  border-radius: 200rpx;
  padding: 8rpx 20rpx;
  align-items: center;
  margin-top: 16rpx;
  margin-bottom: 16rpx;
}
.date_select_view img {
  width: 14rpx;
  height: 10rpx;
  margin-left: 12rpx;
}
</style>
