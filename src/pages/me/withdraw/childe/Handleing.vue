<template>
  <div class="handleing-container">
    <van-nav-bar :title="$t('提现')" left-arrow @tap-left="() => router.back()" :border="false" />
    <div class="main">
      <div class="top-part">
        <van-icon name="clock" size="40" color="rgb(29, 143, 248)" />
        <div class="title">
          {{ isBank ? $t('银行处理中') : $t('提现审核中') }}
        </div>
      </div>
      <div class="field-list" v-show="false">
        <div class="field">
          <div class="label">{{ $t('提现金额') }}</div>
          <div class="value">2</div>
        </div>
        <div class="field">
          <div class="label">{{ isBank ? $t('到银行卡') : '到账地址' }}</div>
          <div class="value">
            {{ route.query.address || `${route.query.bankName}（${route.query.afterNum}）` }}
          </div>
        </div>
        <div class="field">
          <div class="label">{{ $t('申请时间') }}</div>
          <div class="value">2024-03-18 21:10:06</div>
        </div>
        <div class="field">
          <div class="label">{{ $t('提现方式') }}</div>
          <div class="value">
            {{ route.query.bankName || route.query.coin }}
          </div>
        </div>
        <div class="field">
          <div class="label">{{ $t('提现单号') }}</div>
          <div class="value">20723253464570318</div>
        </div>
      </div>
      <van-button type="primary" style="margin-top: 2rem" block @tap="router.replace('/me/cash-out')">{{ $t('返回提现首页') }}</van-button>
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
const router = useRouter();
const route = useRoute();

const isBank = route.query.type === 'bank';
</script>

<style lang="scss" scoped>
.main {
  padding: 80rpx 48rpx 40rpx;
  .top-part {
    display: flex;
    flex-direction: column;
    align-items: center;
    .title {
      color: #000;
      size: 32rpx;
      font-weight: bold;
      margin-top: 30rpx;
    }
  }
  .field-list {
    padding: 40rpx 0;
    .field {
      display: flex;
      align-items: center;
      margin-top: 16rpx;
      justify-content: space-between;
      .label {
        color: rgb(102, 102, 102);
      }
      .value {
        color: rgb(51, 51, 51);
      }
    }
  }
  .van-button {
    height: 88rpx !important;
  }
}
</style>
