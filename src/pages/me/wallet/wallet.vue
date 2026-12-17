<script setup lang="ts">
import { ref } from 'vue';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { imgSrc } from '@/api/axios';
// import { changeDefaultCurrency } from '@/api/user';

const userStore = useUser();

const loading = ref(false);
const show = ref(true);

const topItems = [
  {
    title: t('充值'),
    icon: 'recharge',
    routeSuffix: 'replenish'
  },
  {
    title: t('提现'),
    icon: 'cash_out',
    routeSuffix: 'withdraw'
  },
  {
    title: t('提现账号'),
    icon: 'card',
    routeSuffix: 'WithAddress'
  },
  {
    title: t('余额宝'),
    icon: 'yuebao',
    routeSuffix: 'yuebao' // name
  }
];

const handleRefresh = async () => {
  loading.value = true;
  await userStore.apiWallet();
  loading.value = false;
  // setTimeout(() => {}, 1000);
};

const handleClick = () => {
  show.value = !show.value;
};
const updateLoad = ref(false);
const updateCurrency = async (item: any) => {
  updateLoad.value = true;
  console.log(item);

  if (item.Code) {
    try {
      await userStore.upWallet(item.Code);
      await userStore.apiWallet();
    } catch (error) {}
    updateLoad.value = false;
  }
};

const getImageUrl = (title: string) => {
  return `@/static/lottery/me/${title}.svg`;
};

const getUrl = (url: string) => {
  return imgSrc(url);
};

const goToPage = (name: string, title: string) => {
  // router.push({ name });
  uni.navigateTo({
    url: `/pages/me/menu?name=${name}&title=${title}`
  });
};
</script>
<template>
  <div class="view-content-box">
    <!-- <van-nav-bar placeholder safe-area-inset-top fixed :title="$t('我的钱包')" left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <div class="top f-col p-[20rpx]">
      <div class="topRight f-row w-full text-[#fff] j-s-e rounded-[16rpx] bg-[var(--theme-color-1)] p-[60rpx]">
        <div class="f-col f-cc">
          <div class="f-row text-white w-[100%] f-a-c">
            <img :src="getUrl(userStore.getWalletItem().Image)" alt="" class="w-[44rpx] h-[44rpx] mr-[10rpx]" />
            <div class="fz-14">{{ userStore.user.Currency }}</div>
          </div>
          <div class="mt-[10rpx] text-white fz-22">{{ show ? userStore.getWalletItem().Balance : '***' }}</div>
        </div>
        <div class="text-right text-white">
          <nut-icon name="eye" class="eye" size="28rpx" @tap="handleClick" v-if="show" />
          <nut-icon name="marshalling" class="eye" size="28rpx" @tap="handleClick" v-else />
          <nut-icon name="refresh" v-if="!loading" size="28rpx" @tap="handleRefresh" />
          <nut-icon name="loading1" v-else size="28rpx" @tap="handleRefresh" />
        </div>

        <!-- <div class="flex">
          <img src="@/assets/images/icons/me/coupon.png" alt="" />
          <div>
            <div>{{ $t('优惠总金额') }}</div>
            <div>{{ show ? userStore.defaultWallet.OfferAmount : '*' }}</div>
          </div>
        </div> -->
      </div>
      <div class="items-group">
        <div class="item" v-for="item in topItems" :key="item.icon" @tap="goToPage(item.routeSuffix, item.title)">
          <umy-img class="theme-filter" :src="getImageUrl(item.icon)" alt="" />
          <div class="text">{{ item.title }}</div>
        </div>
      </div>
    </div>

    <div class="mainBody">
      <div>
        <div class="flex" style="justify-content: space-between">
          <div>{{ $t('我的货币') }}</div>
        </div>
        <div class="listItem" v-for="item in userStore.wallet" :key="item.Id">
          <div class="flex f-a-c">
            <img :src="getUrl(item.Image)" />
            <div>
              <div>{{ item.Code }}</div>
              <div>{{ show ? item.Balance : '***' }}</div>
            </div>
          </div>
          <nut-switch
            :modelValue="item.IsDefault"
            :disabled="item.IsDefault"
            :loading="updateLoad"
            @tap="!item.IsDefault ? updateCurrency(item) : undefined"
          >
          </nut-switch>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .view-content-box {
    background-color: #31343b;
    .top {
      background-color: #202125;
      color: #fff !important;
      .item {
        .text {
          color: #fff;
        }
        img {
          filter: invert(80%) sepia(51%) saturate(237%) hue-rotate(358deg) brightness(93%) contrast(81%);
          //invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
        }
      }
    }
    .mainBody {
      background-color: #202125;
      color: #fff !important;
      .listItem {
        margin-bottom: 12rpx;
        background-color: #31343b33;
      }
    }
  }
}
.dark_green {
  .view-content-box {
    background-color: #31343b;
    .top {
      background-color: #202125;
      color: #fff !important;
      .item {
        .text {
          color: #fff;
        }
        img {
          filter: invert(97%) sepia(6%) saturate(7287%) hue-rotate(13deg) brightness(99%) contrast(106%);
        }
      }
    }
    .mainBody {
      background-color: #202125;
      color: #fff !important;
      .listItem {
        margin-bottom: 12rpx;
        background-color: #31343b33;
      }
    }
  }
}
.view-content-box {
  min-height: 100%;
  background-color: rgb(238, 238, 238);
  position: relative;
  padding-bottom: 40rpx;

  .top {
    background-color: #fff;

    .box {
      width: 232rpx;
      height: 232rpx;
      background-color: rgb(245, 249, 255);
      border-radius: 50%;
      margin-right: 30rpx;
      box-shadow: 0rpx 0rpx 20rpx 0rpx rgba(0, 0, 0, 0.1);
      //   padding: 16rpx;

      .box2 {
        width: 200rpx;
        height: 200rpx;
        background-color: rgb(221, 221, 221);
        border-radius: 50%;
        box-shadow: 0rpx 0rpx 20rpx 0rpx rgba(0, 0, 0, 0.1);
        padding: 28rpx;
      }

      .box3 {
        width: 100%;
        height: 100%;
        background-color: rgb(245, 249, 255);
        border-radius: 50%;
      }
    }

    .items-group {
      margin-top: 68rpx;
      display: flex;
      justify-content: space-between;

      .item {
        min-width: 100rpx;
        display: flex;
        flex-direction: column;
        align-items: center;
        color: rgba(51, 51, 51);
        font-size: 24rpx;

        img {
          width: 48rpx;
          height: 48rpx;
          margin-bottom: 6rpx;
        }
      }
    }
  }

  .topRight {
    // img {
    //   width: 40rpx;
    //   height: 40rpx;
    //   margin-right: 22rpx;
    // }

    .eye {
      margin-right: 24rpx;
    }
  }

  .mainBody {
    background-color: #fff;
    margin-top: 20rpx;
    border-radius: 20rpx;
    padding: 20rpx;
    color: rgb(51, 51, 51);

    .listItem {
      height: 132rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;

      img {
        width: 58rpx;
        height: 58rpx;
        margin-right: 16rpx;
      }
    }
  }
}
</style>
