<script setup lang="ts">
import { onMounted } from 'vue';
// import arrowLeft from '@/assets/icons/arrow-left.svg';
import { useUser } from '@/store';
import { imgSrc } from '@/api/axios';
import { t } from '@/i18n';
import {onShow} from "@dcloudio/uni-app";
const mUser = useUser();

function getImageUrl(url: string) {
  return imgSrc(url);
}

const itemClick = (item: any) => {
  // if (item.Balance == '0') {
  //   showToast(t('暂不符合提现条件'))
  //   return;
  // }
  uni.setStorageSync('withdraw-channel', item);
  uni.navigateTo({ url: '/pages/me/menu?name=Channel&title=' + item.Name });
};

const getData = () => {
  mUser.apiWallet();
  // getWithdrawAddressList().then((res: any) => {
  //   if (res.data?.status?.Code === 'ES_1000') {
  //     hasAddAddress.value = res.data?.data?.length > 0;
  //   }
  // });
};

onShow(() => {
  // uni.setNavigationBarTitle({ title: t('提现') });
  getData();
});
</script>
<template>
  <div class="cash-out-container bg-[#eee] min-h-[var(--view-def-h)]">
    <div class="main">
      <div class="item-list">
        <div class="item" v-for="item in mUser.wallet" :key="item.Id" @tap="itemClick(item)">
          <div class="left-part">
            <img :src="getImageUrl(item.Image)" alt="" />
            <div class="name">{{ item.Name }}</div>
            <!-- <div class="sub-title" v-if="item.Code">
              {{ `(${item.Code})` }}
            </div> -->
          </div>
          <div class="right-part">
            <div class="money">
              <span>{{ item.Balance }}</span>
            </div>
            <uni-icons type="right" size="48rpx" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.main {
  padding: 12rpx;

  .item-list {
    .item {
      padding: 0 20rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 112rpx;
      border-radius: 20rpx;
      background: #fff;
      margin-top: 24rpx;
      .left-part {
        display: flex;
        align-items: center;

        img {
          width: 40rpx;
          height: 40rpx;
          border-radius: 50%;
          margin-right: 20rpx;
        }

        .name {
          font-size: 32rpx;
          font-weight: bold;
          color: rgb(51, 51, 51);
          margin-right: 8rpx;
        }

        .sub-title {
          font-size: 24rpx;
          color: rgb(153, 153, 153);
        }
      }

      .right-part {
        display: flex;
        align-items: center;
        .money {
          font-size: 26rpx;
          color: rgb(51, 51, 51);
        }
        img {
          width: 28rpx;
          height: 28rpx;
          margin-left: 8rpx;
          transform: rotate(180deg);
        }
      }
    }
  }
}
</style>
