<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useUser } from '@/store';
import { exchangeScore, getCurrencyDetail, type ICurrencyData } from '@/api/cash';
import { getLangApi, t } from '@/i18n';

const userStore = useUser();

const bonus = ref(100);
const loading = ref(false);
const list = ref([100, 500, 1000, 5000, 10000, 50000]);

const configData = ref({} as ICurrencyData);

const handleClick = (item: number) => {
  if (+userStore.user.Score < item) {
    uni.showToast({ icon: 'none', title: t('红利不足') });
    return;
  }
  bonus.value = item;
};
// const lang = useCurrentLang();

onMounted(() => {
  getCurrencyDetail({ Code: userStore.user.Currency, Lang: getLangApi() }).then((res) => {
    if (res.status?.Code === 'ES_1000') {
      const data = res.data as ICurrencyData;
      configData.value = data;
      if (data.QuickAmount) {
        list.value = data.QuickAmount.split(',').map((item) => Number(item));
        bonus.value = list.value[0];
      }
    }
  });
});

const handleSubmit = () => {
  loading.value = true;
  exchangeScore({ ExchangeAmount: Number(bonus.value) }).then((res) => {
    if (res.status?.Code === 'ES_1000') {
      uni.showToast({ title: t('兑换成功'), icon: 'none' });
      userStore.apiUser();
      uni.navigateBack();
    }
  });
};
</script>

<template>
  <div class="bg-[#fff8]">
    <!-- <van-nav-bar :title="$t('红利兑换')" left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <div class="bonusContent">
      <div class="box1">
        <div class="text">{{ $t('我的红利') }}</div>
        <div class="num">{{ userStore.user.Score }}</div>
      </div>

      <div class="line1 flex">
        <div>{{ $t('目前红利与') }}</div>
        <div class="currency">{{ userStore.user.Currency }}</div>
        <div>{{ $t('的兑换比为') }}</div>
      </div>
      <div class="title1">{{ configData.ScoreRatio }}{{ $t('红利') }} = 1 {{ userStore.user.Currency }}</div>

      <div class="title2">{{ $t('兑换红利') }}</div>

      <div class="line2">
        <div class="flex box">
          <nut-input style="--nut-white: #fff0; --nut-input-padding: 0; --nut-input-border-bottom: #fff0" v-model="bonus" type="digit" />
        </div>
        <div class="fz-12 text-n">{{ $t('可使用额度') }} {{ userStore.user.Score }}</div>
      </div>

      <div class="f-row f-w f-a-c w-[100%]">
        <div class="text-[#000] p-[8rpx] w-[33%]" v-for="item in list" :key="item">
          <nut-button block @tap="handleClick(item)" style="color: #000; box-shadow: 0 2rpx 8rpx #0003" custom-color="#fff">
            {{ item }}
          </nut-button>
        </div>
      </div>

      <div class="btn">
        <nut-button type="primary" block @tap="handleSubmit" :disabled="!bonus" :loading="loading">{{ $t('确认兑换') }}</nut-button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .bonusContent {
    min-height: calc(100vh - 94rpx);
    background-color: #31343b;
    color: #fff;
    .box1 {
      background-color: #202125;
      color: #fff;
    }
    .title2 {
      color: #fff;
    }

    .title1 {
      color: #b9a37a;
    }
    :deep(.van-field) {
      background-color: transparent;
      input {
        color: #b9a37a;
      }
    }
    .moneyItem {
      background-color: #202125;
      border-radius: 12rpx;
    }
  }
}
.dark_green {
  .bonusContent {
    min-height: calc(100vh - 94rpx);
    background-color: #31343b;
    color: #fff;
    .box1 {
      background-color: #202125;
      color: #fff;
    }
    .title2 {
      color: #fff;
    }

    .title1 {
      color: #c9fc01;
    }
    :deep(.van-field) {
      background-color: transparent;
      input {
        color: #c9fc01;
      }
    }
    .moneyItem {
      background-color: #202125;
      border-radius: 12rpx;
    }
  }
}
.bonusContent {
  padding: 32rpx 40rpx;
}
.box1 {
  box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  height: 116rpx;
  margin-bottom: 40rpx;
  .text {
    font-size: 32rpx;
    font-weight: bold;
    margin-right: 16rpx;
  }
  .num {
    font-size: 40rpx;
  }
}
.line1 {
  align-items: center;
  margin-bottom: 20rpx;

  .currency {
    border-radius: 200rpx;
    background-color: rgba(12, 24, 108, 0.1);
    height: 54rpx;
    line-height: 54rpx;
    min-width: 104rpx;
    padding: 0 20rpx;
    margin: 0 20rpx;
  }
}
.title2,
.title1 {
  font-weight: bold;
  color: #000;
  line-height: 44rpx;
}
.title1 {
  margin-top: 20rpx;
}
.title2 {
  margin: 60rpx 0 20rpx;
}
.line2 {
  margin-bottom: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 90rpx;
  border-radius: 20rpx;
  padding: 0 20rpx;
  border: 2rpx solid rgb(238, 238, 238);
  .box {
    align-items: center;
    height: 88rpx;
  }
}

.moneyItem {
  box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);
  height: 70rpx;
  line-height: 70rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
  text-align: center;
}
.btn {
  margin-top: 60rpx;
}
</style>
