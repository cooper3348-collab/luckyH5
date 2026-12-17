<script setup lang="ts">
import { t } from '@/i18n';
import {goBackUrl, goRoute} from "@/utils/route";
import { useUser } from '@/store';
import { ref, onMounted } from 'vue';
import { lotteryLiveWinTipGet, lotteryLiveWinTipSet } from '@/api/lottery';

const open = ref(false)
const openOld = ref(false)
const openVoice = ref(false)
const openVoiceOld = ref(false)

onMounted(() => {
  lotteryLiveWinTipGet().then((res) => {
    openOld.value = res.WinTip
    open.value = res.WinTip
    openVoiceOld.value = res.WinTipVoice
    openVoice.value = res.WinTipVoice
  })
});

const change = (e) => {
  if(e!=openOld.value){
    lotteryLiveWinTipSet({
      WinTip: e
    }).then(()=>{
      openOld.value=e
    })
  }
}

const change1 = (e) => {
  if(e!=openVoiceOld.value){
    lotteryLiveWinTipSet({
      WinTipVoice: e
    }).then(()=>{
      openVoiceOld.value=e
    })
  }
}

const goFeedback = () => {
  goRoute({
    url:'/pages/me/menu?name=feedback&title=' + t('帮助与反馈')
  })
};

const goAbout = () => {
  goRoute({
    url:'/pages/me/menu?name=AboutMe&title=' + t('关于我们')
  })
};
function logout() {
  const userStore=useUser()
  // #ifdef APP
  uni.showLoading({ title: t('加载中'), mask: true } as any)
  userStore.logout().then(()=>{
    // APP 模式：优先 navigateBack 回到已挂载的 HomeApp，避免 reLaunch 触发整页重载产生 1-2 秒空白
    const pages = getCurrentPages();
    const hasHome = pages.some((p: any) => p.route === 'pages/view/index');
    if (hasHome && pages.length > 1) {
      uni.navigateBack({ delta: pages.length - 1 });
      setTimeout(() => uni.hideLoading(), 100);
    } else {
      goBackUrl('/pages/view/index');
      setTimeout(() => uni.hideLoading(), 300);
    }
  });
  // #endif
  // #ifndef APP
  uni.showLoading()
  userStore.logout().then(()=>{
    uni.hideLoading()
    goBackUrl('/pages/view/index');
  });
  // #endif
}
</script>

<template>
  <view class="common-content h-[100%]">
    <view class="f-col mt-[12rpx]  text-[#595c68] fz-14">
      <view
          class="f-row f-a-c j-s-e  p-[26rpx] bg-[white]"
          @tap="goAbout"
      >
        <view>{{ $t('关于我们') }}</view>
        <umy-item-right/>
      </view>
<!--      <view-->
<!--          class="f-row f-a-c j-s-e  p-[30rpx] bg-[white]"-->
<!--          @tap="goFeedback"-->
<!--      >-->
<!--        <view> {{ $t('帮助与反馈') }}</view>-->
<!--        <umy-item-right/>-->
<!--      </view>-->
      <view class="f-row f-a-c j-s-e p-[26rpx] bg-[white]">
        <view>{{ $t('中奖提示') }}</view>
        <nut-switch v-model="open" @change="change"/>
      </view>
      <view class="f-row f-a-c j-s-e p-[26rpx] bg-[white]">
        <view>{{ $t('游戏音乐') }}</view>
        <nut-switch v-model="openVoice" @change="change1"/>
      </view>
      <view
          class="f-row f-a-c j-s-e  p-[30rpx] bg-[white] mt-[10rpx]"
          @tap="logout"
      >
        <view> {{ $t('退出') }}</view>
        <umy-item-right/>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.bigTitle {
  line-height: 40rpx;
  padding-left: 18rpx;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 8rpx;
    height: 24rpx;
    background-color: var(--theme-color, #0c186c);
  }
}

.cardBody {
  background-color: #fff;
  margin: 24rpx 0;
  padding: 40rpx 28rpx;

  .cardItem {
    padding: 0 20rpx;
    font-size: 24rpx;

    .title {
      line-height: 40rpx;
      margin-top: 16rpx;
      color: var(--theme-color, #0c186c);
      font-weight: bold;
    }

    .desc {
      line-height: 40rpx;
    }
  }
}
</style>
