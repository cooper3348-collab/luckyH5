<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { tdGetBalance, tdGetPlatform, balanceRecycle } from '@/api/third';
// import Empty from '@/components/Empty/index.vue';
// import WalletInfoBar from '@/components/User/WalletInfoBar.vue';
// import BaseDialog from '@/components/Dialog/BaseDialog.vue';
import { goBack, goRoute } from '@/utils/route';
import { onShow } from '@dcloudio/uni-app';

const userStore = useUser();
const Idx = ref(1);
const loading = ref(false);
const finished = ref(false);
const list: any = ref([]);
const State = ref(0);
const StartTime = ref();
const EndTime = ref();

const Currency = computed(() => userStore.user.Currency);

// const detailData = ref({
//   Balance: '0',
//   Interest: '0', // 未领取利息
//   TotalInterest: '0', // 总利息
//   YesterdayInterest: '0' // 昨日收益
// });

// 获取余额
const getBalance = (PlatformCode: string) => {
  tdGetBalance({ Currency: Currency.value, PlatformCode }).then((res) => {
    if (res?.data) {
      // detailData.value = res.data.data;
      const findIndex = list.value.findIndex((item: any) => item.PlatformCode === PlatformCode);
      console.log(findIndex, res?.data);
      if (findIndex > -1) {
        list.value[findIndex].Balance = res?.data?.Balance;
      }
    }
  });
};

// 获取
const getData = () => {
  loading.value = true;
  tdGetPlatform().then((res) => {
    loading.value = false;
    if (res?.status?.Code === 'ES_1000') {
      list.value = res.data.Data?.[0]?.PlatformCodes?.map((item: string) => ({ PlatformCode: item, Balance: '0' })) || [];
      if (list.value.length > 0) {
        for (let index = 0; index < list.value.length; index++) {
          getBalance(list.value[index].PlatformCode);
        }
      }
    } else {
      // 500 就结束
      finished.value = true;
    }
  });
};

const onLoad = () => {
  // Idx.value++;
  // console.log(Idx.value);
  // getData();
};

onShow(() => {
  getData();
});

const goToPage = (item: any) => {
  goRoute({
    url: '/pages/me/menu',
    query: { ...item, Currency: Currency.value, name: 'gameBalanceDetail', title: item.PlatformCode + t('余额') }
  });
  //   router.push({ name: 'gameBalanceDetail', query: { ...item, Currency: Currency.value } });
};

// 币种切换it
const handleChange = () => {
  // getBalance();
  Idx.value = 1;
  list.value = [];
  finished.value = false;
  getData();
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

const mRecycle = ref(false);
function recovery() {
  mRecycle.value = true;
  balanceRecycle().finally(() => {
    mRecycle.value = false;
    Idx.value = 1;
    list.value = [];
    finished.value = false;
    getData();
    userStore.apiWallet();
  });
}

const money = computed(() => {
  return list.value.map((item: any) => Number(item.Balance)).reduce((a: number, b: number) => a + b, 0);
});
</script>
<template>
  <div class="viewContent">
    <!-- <van-nav-bar :title="$t('游戏余额')" :border="false">
      <template #left>
        <div @tap.stop="() => goBack()" class="fz15 f-row f-a-c w-[160rpx]" style="color: #fff0">
          <van-icon name="arrow-left" />
          {{ $t('返回') }}
        </div>
      </template>
    </van-nav-bar>-->
    <div class="top">
      <div class="flex line1 text-[#fff]">
        <div>{{ $t('游戏总余额') }}</div>
        <!-- <van-dropdown-menu class="offset">
          <van-dropdown-item v-model="Currency" :options="options" @change="handleChange" />
        </van-dropdown-menu> -->
        <!-- <wallet-info-bar /> -->
        <umy-currency class="text-[#fff]" />
      </div>
      <div class="text1 f-row f-a-e j-s-e">
        <span v-numfmt="money || 0"></span>
        <nut-button id="UUColor" :loading="mRecycle" @tap.stop="recovery">{{ $t('一键回收') }}</nut-button>
      </div>
    </div>

    <div class="mainBody">
      <!-- <nut-list class="listArea"> -->
      <template v-if="list.length">
        <div class="listItem" v-for="item in list" :key="item.FlowId" @tap="goToPage(item)">
          <div class="left">{{ item.PlatformCode }}</div>
          <div class="right">
            {{ item.Balance }}
            <nut-icon name="rect-right" size="28rpx" class="icon" />
          </div>
        </div>
      </template>
      <nut-empty v-else-if="!loading" />
      <!-- </nut-list> -->
    </div>
  </div>
  <!-- <BaseDialog
      ref="dialogRef"
      :title="$t('设置成功')"
      :content="$t('添加银行卡成功')"
      :closeOnClickOverlay="false"
      type="success"
      :confirmText="$t('确定')"
      @handleConfirm="onConfirm"
    /> -->
</template>

<style lang="scss" scoped>
.viewContent {
  min-height: 100vh;
  background-color: rgb(238, 238, 238);
  position: relative;
  padding-bottom: 40rpx;
  #UUColor {
    background-image: linear-gradient(#fffc, #fff) !important;
    border: none !important;
    color: var(--theme-color, #0c186c);
    height: 60rpx !important;
    font-weight: bold;
  }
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
    background: linear-gradient(90deg, #25ac68 0%, #1ca560 100%);
    margin: 20rpx;
    padding: 52rpx;
    border-radius: 20rpx;

    .line1 {
      justify-content: space-between;
      align-items: center;
      font-size: 36rpx;
      color: rgba(255, 255, 255, 0.7);
      margin-bottom: 28rpx;
    }

    .text1 {
      font-size: 64rpx;
      font-weight: bold;
      color: #fff;
    }
  }

  .mainBody {
    background-color: #fff;
    margin: 20rpx;
    border-radius: 40rpx;
    padding: 0 36rpx;
    color: rgb(51, 51, 51);

    .line {
      margin-bottom: 16rpx;
      height: 100rpx;
      align-items: center;
      justify-content: space-between;
    }

    .title {
      font-size: 36rpx;
    }

    .listItem {
      height: 132rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .left {
        font-weight: bold;
      }
      .right {
        color: var(--theme-color, #0c186c);
        margin-right: 10rpx;
      }

      .icon {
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
    }

    .mainBody {
      background-color: #202125;

      color: rgb(255, 255, 255);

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
    }

    .mainBody {
      background-color: #202125;

      color: rgb(255, 255, 255);

      .listItem {
        .right {
          color: rgb(153, 153, 153);
        }
      }
    }
  }
}
</style>
