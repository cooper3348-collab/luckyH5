<script setup lang="ts">
import { onMounted, ref } from 'vue';
// import { useUserStore } from '@/stores/user';
import { useConfig } from '@/store';
import { imgSrc } from '@/api/axios';
// import QrcodeVue from 'qrcode.vue';
const downUrl = ref('');

const isIosOrAndroid = () => {
  const isAndroid = uni.getSystemInfoSync().platform === 'android';
  if (isAndroid) {
    mConfig.apiSys('ANDROID_URL').then(() => {
      downUrl.value = mConfig.getSys('ANDROID_URL') || '';
    });
  } else {
    mConfig.apiSys('TF_DOWNLOAD').then(() => {
      if (mConfig.getSys('TF_DOWNLOAD') != '') {
        downUrl.value = mConfig.getSys('TF_DOWNLOAD');
      } else {
        mConfig.apiSys('IOS_URL').then(() => {
          downUrl.value = mConfig.getSys('IOS_URL') || '';
        });
      }
    });
  }
};
// const mBridge = new Bridge();
onMounted(isIosOrAndroid);
// console.log();
const sysInfo = uni.getSystemInfoSync();

const mConfig = useConfig();
const goDownload = () => {
  // #ifdef APP-PLUS
  plus.runtime.openURL(downUrl.value);
  // #endif
  // #ifdef H5
  window.open(downUrl.value);
  // #endif
};
</script>

<template>
  <scroll-view scroll-y class="commonContent f-col bg-[#cec5fa]">
    <div class="contentView ">
      <umy-img src="@/static/lottery/me/down.png" class="w-[100%]" />
      <div class="bodyContent f-col f-cc">
        <div class="logo">
          <umy-img :src="imgSrc(mConfig.getSys('LOGO_CONFIG'))" class="w-[100%]" />
        </div>
        <umy-img class="h-[65rpx] z-[20] mt-[96rpx]" src="@/static/lottery/me/down_app.png" mode="heightFix" />
        <div class="f-col relative">
          <div class="version mt-[83rpx]">
            {{ $t('版本号') }}
            {{ sysInfo.appWgtVersion || sysInfo.appVersion }}
          </div>
          <umy-qr :value="downUrl" size="360rpx" class=" mt-[70rpx] ml-auto mr-auto" />
          <div class="f-row f-cc z-20 relative mt-[60rpx] h-[66rpx]">
            <umy-img class="h-[66rpx] absolute" src="@/static/lottery/me/down_but.png" mode="heightFix" />
            <div class="btn_text z-20" @tap.stop="goDownload()">
              {{ $t('下载安装') }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </scroll-view>
</template>

<style lang="scss" scoped>
.dark {
  .bodyContent {
    background-color: #202125;
  }

}

.dark_green {
  .bodyContent {
    background-color: #202125;
  }

}

.commonContent {

  height: calc(100%);
}

.bodyContent {
  padding-bottom: 40rpx;
}

.text {
  text-align: center;
  font-size: 32rpx;
  color: var(--theme-color, #0c186c);
  margin: 50rpx auto 90rpx;

  .icon {
    transform: rotate(90deg);
  }
}

.downBtn {
  position: relative;
  padding: 40rpx;
  margin-top: 150rpx;

  button {
    background-color: rgb(37, 170, 239) !important;
    border-color: rgb(37, 170, 239) !important;
  }
}

.downBtn::before {
  content: '';
  position: absolute;
  left: 50%;
  width: 120%;
  padding-top: 50%;
  background-color: #ffffff;
  border-radius: 50%;
  transform: translateX(-50%);
}

.contentView {
  position: relative;

  &>img {
    width: 100%;
    position: absolute;
    top: 0;
  }
}

.logo {
  width: 257rpx;
  margin-left: auto;
  margin-right: auto;
  margin-top: 51rpx;

  z-index: 20;

}

.version {
  font-family: PingFangSC;
  font-size: 39rpx;
  z-index: 20;
  font-weight: 500;
  font-stretch: normal;
  font-style: normal;
  line-height: normal;
  letter-spacing: -0.88rpx;
  text-align: center;
  color: #371178;
  margin-top: 83rpx;
}

.orange .version {
  margin-top: 93rpx;
  color: #0b1028;
  font-weight: unset;
}

.btn_text {
  font-family: PingFangSC;
  font-size: 36rpx;
  font-weight: 500;
  font-stretch: normal;
  font-style: normal;
  letter-spacing: -0.88rpx;
  text-align: center;
  color: #fff;
}
</style>
