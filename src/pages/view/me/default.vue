<script setup lang="ts">
import { computed, ref, onActivated, onMounted, watch } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { useUser } from '@/store';
// import bonusIcon from '@/assets/images/icons/me/bonus.svg';
// import WalletInfoBar from '@/components/User/WalletInfoBar.vue';
// import Avatar from '@/components/User/Avatar.vue';
import { useConfig } from '@/store';
import { t } from '@/i18n';

import { useLotteryData } from '@/store';
import { getInviteConfigList, getMessageList, userQuit } from '@/api/user';
import { goBack, goBackUrl, goRoute } from '@/utils/route';

// import { useChat } from '@/store';
// const { toClipboard } = useClipboard();
// const router = useRouter();
// const userStore = useUserStore();
// const mChat = useChat();
const haveMessage = ref(false);
const mConfig = useConfig();
const topItems = [
  {
    title: '<t=钱包',
    icon: 'wallet',
    routeSuffix: '/pages/me/menu?name=wallet&title=' + t('钱包')
  },
  {
    title: '<t=充值',
    icon: 'recharge',
    routeSuffix: '/pages/me/menu?name=replenish&title=' + t('充值')
  },
  {
    title: '<t=提现',
    icon: 'cash_out',
    routeSuffix: '/pages/me/menu?name=withdraw&title=' + t('提现')
  },
  {
    title: '<t=余额宝',
    icon: 'yuebao',
    routeSuffix: '/pages/me/menu?name=yuebao&title=' + t('余额宝')
  }
];
const mLottery = useLotteryData();

const items3 = [
  {
    title: '<t=关于我们',
    icon: 'info',
    path: '/pages/me/menu?name=AboutMe&title=' + t('关于我们')
  },
  {
    title: '<t=7x24客服',
    icon: 'service',
    path: () => (userStore.showService = true)
  }
];
const items2 = [
  {
    title: '<t=语言变更',
    path: '/pages/me/menu?name=Lang&title=' + t('语言变更'),
    icon: 'profile'
  },
  //   {
  //     title: '<t=主题风格',
  //     path: 'setTheme',
  //     icon: 'favorite'
  //   },
  //   {
  //     title: '<t=时区设置',
  //     path: 'timeZone',
  //     icon: 'trade'
  //   },
  {
    title: '<t=按键声音',
    path: mLottery.upButAudio.bind(mLottery),
    icon: 'info'
  }
];
const items = ref();

function getImageUrl(title: string) {
  if (title == 'lotteryRecord') {
    return `@/static/lottery/myLottery/${title}.svg`;
  }
  return `@/static/lottery/me/${title}.svg`;
}
const userStore = useUser();
const isLogin = computed(() => !!userStore.user.Id);
function goPage(pageName?: string) {
  console.log(pageName);
  if (pageName) {
    switch (pageName) {
      case 'nav-activity':
        mConfig.setNavName('TAB3');
        return;
      case 'lotteryRecord':
      // return router.push('/lotteryRecord');
      // case 'record':
      // return router.push('/record');
      // case 'service':
      //   // return window.open(mConfig.getKefu);
      //   return mConfig.popupOverAll(mConfig.getKefu, true);
    }
    goRoute(pageName);
  }
}

const goPage2 = (path: string) => {
  //   router.push(path);
};

defineOptions({
  name: 'me',
  inheritAttrs: false
});
const handleCopy = async (text: string) => {
  //   await toClipboard(text);
  //   showToast(t('复制成功'));
  uni.setClipboardData({ data: text, showToast: true });
};

function logout() {
  // #ifdef APP
  uni.showLoading({ title: t('加载中'), mask: true } as any)
  userStore.logout().then(() => {
    // APP 模式：优先 navigateBack 回到已挂载的 HomeApp，避免 reLaunch 触发整页重载产生 1-2 秒空白
    const pages = getCurrentPages();
    const hasHome = pages.some((p: any) => p.route === 'pages/view/index');
    if (hasHome && pages.length > 1) {
      uni.navigateBack({ delta: pages.length - 1 });
      setTimeout(() => uni.hideLoading(), 100);
    } else {
      goBackUrl('/pages/view/index');
      // 兜底：跳转后稍延迟再隐藏 loading，遮盖 reLaunch 期间的渲染抖动
      setTimeout(() => uni.hideLoading(), 300);
    }
  });
  // #endif
  // #ifndef APP
  userStore.logout().then(() => {
    goBackUrl('/pages/view/index');
  });
  // #endif
}

// 页面激活时调用
// onActivated(() => {
//   loadData();
// });

const loadData = () => {
  if (userStore.isLogin) {
    getMessageList().then((messageData) => {
      if (messageData.data?.status?.Code == 'ES_1000') {
        if ((messageData.data?.data || []).length > 0) {
          haveMessage.value = true;
        } else {
          haveMessage.value = false;
        }
      }
    });
    userStore.apiUser();
  }
  items.value = [
    {
      title: '<t=安全中心',
      path: '/pages/me/menu?name=userInfo&title=' + t('安全中心'),
      //   path: 'profile',
      icon: 'profile'
    },
    {
      title: '<t=VIP特权',
      path: '/pages/me/menu?name=vip&title=' + t('VIP特权'),
      icon: 'vip'
    },
    {
      title: '<t=交易明细',
      path: '/pages/me/menu?name=Transaction&title=' + t('交易明细'),
      icon: 'trade'
    },
    {
      title: '<t=赛事收藏',
      path: '/pages/me/menu?name=favorite&title=' + t('赛事-收藏'),
      icon: 'favorite'
    },
    {
      title: '<t=彩票注单',
      path: '/pages/me/menu?name=LotteryOrder&title=' + t('彩票注单'),
      icon: 'lotteryRecord'
    },
    {
      title: '<t=投注记录',
      path: '/pages/me/menu?name=record&title=' + t('投注记录'),
      icon: 'favorite'
    },
    // {
    //   title: '<t=卡片管理',
    //   path: 'cash-out/bank-card-list',
    //   icon: 'card'
    // },
    // {
    //   title: '<t=地址管理',
    //   path: 'cash-out/virtual-coin-address',
    //   icon: 'address'
    // },
    {
      title: '<t=提现账号',
      path: '/pages/me/menu?name=WithAddress&title=' + t('提现账号'),
      icon: 'card'
    },
    // {
    //   title: '<t=卡券中心',
    //   path: 'card',
    //   icon: 'coupon'
    // },
    {
      title: '<t=优惠活动',
      path: 'nav-activity',
      icon: 'activity'
    },
    {
      title: '<t=分享赚钱',
      path: '/pages/me/menu?name=share&title=' + t('分享赚钱'),
      icon: 'share'
    },

    // {
    //   title: '<t=商务合作',
    //   path: 'business',
    //   icon: 'cooperate'
    // },
    // {
    //   title: '<t=商务代理',
    //   path: 'agent',
    //   icon: 'cooperate'
    // },
    {
      title: '<t=APP下载',
      path: '/pages/me/menu?name=download&title=' + t('APP下载'),
      icon: 'app'
    }
  ];

  if (userStore.user.IsAgent && mConfig.isBonusRebate) {
    items.value.splice(-1, 0, {
      title: '<t=我的团队',
      path: '/pages/me/menu?name=Term&title=' + t('我的团队'),
      icon: 'term'
    });
    const index = items.value.findIndex((item) => item.icon === 'share');
    console.log(index);
    if (index !== -1) {
      // 如果找到，删除该元素
      items.value.splice(index, 1);
    }
  } else {
    getInviteConfigList().then((x) => {
      let isHave = false;
      if (x?.status?.Code == 'ES_1000') {
        if (x?.data?.Rows?.length > 0) {
          isHave = true;
        }
      }
      if (!isHave) {
        const index = items.value.findIndex((item) => item.icon === 'share');
        if (index !== -1) {
          // 如果找到，删除该元素
          items.value.splice(index, 1);
        }
      }
    });
  }
};

// #ifndef H5
onShow(() => {
  loadData()
})
// #endif
// #ifdef H5
watch(() => mConfig.isNavName, (val) => {
  if (val === 'ME') loadData()
});
// #endif
</script>

<template>
  <div class="h-[var(--layout-view-h)] over">
    <div class="f-row j-s-e h-[92rpx] px-[40rpx] bg-[#fff] f-a-c">
      <nut-badge :dot="haveMessage" @tap="goRoute('/pages/me/menu?name=message&title=' + t('消息列表'))">
        <nut-icon size="38rpx" name="notice"></nut-icon>
      </nut-badge>
      <b class="fz-16">{{ $t('我的') }}</b>
      <nut-icon name="service" size="38rpx" @tap="userStore.showService = true"></nut-icon>
    </div>
    <scroll-view scroll-y class="mine-wrap h-[calc(100%_-_92rpx)]">
      <!-- <van-nav-bar :title="$t('我的')" fixed :border="false">
      <template #left>
        <van-badge dot >
          <van-icon name="envelop-o" size="24" @tap="goPage('message')" />
        </van-badge>
        <van-icon class="_theme-txt" name="envelop-o" size="24" @tap="goPage('message')" v-else />
      </template>
<template #right>
        <van-icon name="service-o" class="_theme-txt" size="24" @tap="goPage('service')" />
      </template>
</van-nav-bar> -->

      <div class="pb-[60rpx]">
        <div class="info-wrap">
          <div class="top-part">
            <div class="user-wrap" v-if="isLogin">
              <div class="head">
                <umy-img class="w-[104rpx] h-[104rpx] rounded-[100rpx]" :src="userStore.getUserImg" alt="Avatar" />
                <!-- <Avatar width="104rpx" font-size="32rpx" /> -->
              </div>
              <div class="user-info">
                <div class="name">
                  {{ userStore.user && userStore.user.Account }}
                  <nut-button type="primary" size="mini" class="copy-btn" @tap="handleCopy(userStore.user?.Account || '')">{{
                    $t('复制')
                  }}</nut-button>
                </div>
                <div class="rank-wrap">
                  {{ userStore.user?.NickName || userStore.user?.Name || '--' }}
                  <div class="vip-rank">{{ userStore?.user ? userStore?.user?.Level?.Name : '--' }}</div>
                </div>
              </div>
            </div>
            <div class="noLogin" v-else @tap="userStore.popupSign('in')">
              <div class="flex">
                {{ $t('未登录') }}
              </div>
              <div class="desc">{{ $t('您好，请先登录/注册') }}</div>
            </div>
            <div class="bonus-wrap f-col f-a-c" @tap="goPage('/pages/me/menu?name=Bonus&title=' + $t('红利兑换'))">
              <umy-img :src="getImageUrl('bonus')" class="theme-filter" alt="" />
              <span>{{ $t('红利兑换') }}</span>
            </div>
          </div>
          <div class="flex balanceLine" v-if="isLogin">
            <umy-currency />
            <div @tap="goPage('/pages/me/menu?name=gameBalance&title=' + $t('游戏余额'))" class="balanceTitle">{{ $t('游戏余额') }}</div>
          </div>
          <div class="items-group">
            <div class="item" v-for="item in topItems" :key="item.icon" @tap="goPage(item.routeSuffix)">
              <umy-img :src="getImageUrl(item.icon)" class="theme-filter" alt="" />
              <div class="text">{{ $t(item.title) }}</div>
            </div>
          </div>
        </div>

        <nut-cell-group :title="$t('常用功能')">
          <nut-cell title="" v-for="(item, index) in items" :key="index" style="padding: 30rpx" @tap="() => goPage(item.path)" is-link>
            <template #title>
              <div class="flex">
                <umy-img :src="getImageUrl(item.icon)" class="theme-filter" alt="" />
                <div class="ml-[8rpx]">{{ $t(item.title) }}</div>
              </div>
            </template>
          </nut-cell>
        </nut-cell-group>
        <!-- <div class="commonCard text-left card">
        <div class="bigTitle">{{ $t('常用功能') }}</div>

        <nut-cell title="" v-for="(item, index) in items" :key="index" style="padding: 30rpx" @tap="() => goPage(item.path)" is-link>
          <template #title>
            <div class="flex">
              <img :src="getImageUrl(item.icon)" class="theme-filter" alt="" />
              <div class="ml-[8rpx]">{{ $t(item.title) }}</div>
            </div>
          </template>
          <van-icon name="arrow" size="14" />
        </nut-cell>
      </div> -->
        <nut-cell-group :title="$t('系统设定')">
          <nut-cell
            v-for="(item, index) in items2"
            :key="index"
            style="padding: 30rpx"
            @tap="typeof item.path === 'string' ? goPage(item.path) : undefined"
          >
            <template #title>
              <div class="flex">
                <umy-img :src="getImageUrl(item.icon)" class="theme-filter" alt="" />
                <div class="ml-[8rpx]">{{ $t(item.title) }}</div>
              </div>
            </template>
            <template #desc>
              <nut-switch :modelValue="mLottery.butAudio" v-if="typeof item.path == 'function'" @tap.stop="item.path" size="0.4rem" />
              <umy-lang v-else disabled />
            </template>
          </nut-cell>
        </nut-cell-group>

        <nut-cell-group :title="$t('服务')">
          <nut-cell
            title=""
            v-for="(item, index) in items3"
            :key="index"
            style="padding: 30rpx"
            is-link
            @tap="typeof item.path === 'string' ? goPage(item.path) : item.path()"
          >
            <template #title>
              <div class="flex">
                <umy-img :src="getImageUrl(item.icon)" class="theme-filter" alt="" />
                <div class="ml-[8rpx]">{{ $t(item.title) }}</div>
              </div>
            </template>
          </nut-cell>
        </nut-cell-group>

        <div class="goout text-[var(--theme-color-4)]" style="text-align: center; padding: 26rpx" @tap="logout" v-if="isLogin">
          {{ $t('退出登录') }}
        </div>
      </div>
    </scroll-view>
  </div>
</template>

<style scoped lang="scss">
.read-the-docs {
  color: #888;
}

.card {
  padding: 30rpx 0 !important;
  border-radius: 40rpx !important;
}

.mine-wrap {
  background-color: rgb(238, 238, 238);
  --nut-cell-group-title-font-size: 32rpx;
  --nut-cell-group-title-color: #000;
}

.info-wrap {
  height: 410rpx;
  background-image: url('@/static/lottery/mine_bg.png');
  background-size: cover;
  border-radius: 0 0 40rpx 40rpx;
  margin-bottom: 20rpx;
  padding: 44rpx 56rpx 32rpx;

  .top-part {
    display: flex;
    justify-content: space-between;
    // align-items: center;
    margin-bottom: 30rpx;

    .user-wrap {
      display: flex;
      align-items: center;

      .head {
        margin-right: 24rpx;
      }

      .name {
        color: rgba(51, 51, 51);
        font-size: 32rpx;
        display: flex;
        align-items: center;
        height: 40rpx;

        .copy-btn {
          background-color: var(--theme-color, #0c186c);
          height: 40rpx;
          margin-left: 10rpx;
        }
      }

      .rank-wrap {
        color: rgba(102, 102, 102);
        font-size: 24rpx;
        display: flex;
        align-items: center;
        margin-top: 12rpx;

        .vip-rank {
          color: var(--theme-color, #0c186c);
          border-radius: 20rpx;
          border: 2rpx solid var(--theme-color, #0c186c);
          padding: 0 12rpx;
          margin-left: 8rpx;
        }
      }
    }

    .bonus-wrap {
      color: rgb(51, 51, 51);
      font-size: 24rpx;

      image {
        margin: 0 auto;
      }
    }
  }

  .balanceLine {
    justify-content: space-between;
    align-items: center;

    .balanceTitle {
      color: var(--theme-color, #0c186c);
      line-height: 44rpx;
      border: 2rpx solid var(--theme-color, #0c186c);
      min-width: 146rpx;
      padding: 0 10rpx;
      border-radius: 200rpx;
      text-align: center;
      font-size: 28rpx;
    }
  }

  .items-group {
    display: flex;
    justify-content: space-between;
    padding-top: 30rpx;

    .item {
      min-width: 100rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      color: rgba(51, 51, 51);
      font-size: 24rpx;


    }
  }
}
image {
  width: 48rpx;
  height: 48rpx;
  margin-bottom: 6rpx;
}
.bigTitle {
  font-size: 36rpx;
  margin-bottom: 29rpx;
  color: rgb(51, 51, 51);
  margin-left: 30rpx;
}

.commonCard {
  margin-bottom: 19rpx;

  :deep() {
    .van-cell__title {
      flex: 3;
    }
  }
}

.noLogin {
  padding-bottom: 72rpx;

  .login-btn {
    height: 60rpx;
    line-height: 60rpx;
    min-width: 144rpx;
    text-align: center;
    font-size: 24rpx;
    color: var(--theme-color, #0c186c);
    border: 2rpx solid var(--theme-color, #0c186c);
    font-weight: bold;
    border-radius: 20rpx;
    margin-right: 16rpx;
  }

  .register-btn {
    background-color: var(--theme-color, #0c186c);
    height: 60rpx;
    line-height: 60rpx;
    min-width: 144rpx;
    text-align: center;
    color: #fff;
    font-weight: bold;
    border-radius: 20rpx;
  }

  .desc {
    font-size: 26rpx;
    color: rgb(153, 153, 153);
    margin-top: 20rpx;
  }
}

.dark {
  .head .user-info .name,
  .bonus-wrap span,
  .text {
    color: #fffc;
  }

  .balanceTitle {
    color: #d9c090 !important;
    border: 2rpx solid #d9c090 !important;
  }

  // .van-nav-bar {
  //   --van-nav-bar-background: #242e42 !important;
  //   --van-nav-bar-title-text-color: #fff;
  //   .van-icon {
  //     color: #fff !important;
  //   }
  // }
  .noLogin {
    $themeCor: #d9c090;

    .login-btn {
      color: $themeCor;
      border: 2rpx solid $themeCor;
    }

    .register-btn {
      background-color: $themeCor;
    }
  }

  .user-info .name {
    color: #fff !important;
  }

  .rank-wrap {
    color: #fffc !important;

    .vip-rank {
      color: #b9a37a !important;
      border-color: #b9a37a !important;
    }
  }

  .goout {
    color: #b9a37a;
  }

  .mine-wrap {
    background-color: #2e3442;

    image {
      filter: invert(80%) sepia(51%) saturate(237%) hue-rotate(358deg) brightness(93%) contrast(81%);
      // filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
    }

    .info-wrap {
      background: #1a202c;
    }

    .card {
      .bigTitle {
        color: #fff;
      }

      background-color: #1a202c;
      --van-cell-background: #1a202c;
      --van-cell-text-color: #fffc;

      // img {
      //   filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
      // }
    }
  }
}

.dark_green {
  .head .user-info .name,
  .bonus-wrap span,
  .text {
    color: #fffc;
  }

  // .van-nav-bar {
  //   --van-nav-bar-background: #242e42 !important;
  //   --van-nav-bar-title-text-color: #fff;
  //   .van-icon {
  //     color: #fff !important;
  //   }
  // }
  .balanceTitle {
    color: #c9fc01 !important;
    border: 2rpx solid #c9fc01 !important;
  }

  .noLogin {
    $themeCor: #c9fc01;

    .login-btn {
      color: $themeCor;
      border: 2rpx solid $themeCor;
    }

    .register-btn {
      background-color: $themeCor;
      color: #000;
    }
  }

  .user-info .name {
    color: #fff !important;
  }

  .rank-wrap {
    color: #fffc !important;

    .vip-rank {
      color: #c9fc01 !important;
      border-color: #c9fc01 !important;
    }
  }

  .goout {
    color: #c9fc01;
  }

  .mine-wrap {
    background-color: #2e3442;

    image {
      filter: invert(83%) sepia(6%) saturate(1287%) hue-rotate(16deg) brightness(104%) contrast(108%);
    }

    .info-wrap {
      background: #1a202c;
    }

    .card {
      .bigTitle {
        color: #fff;
      }

      background-color: #1a202c;
      --van-cell-background: #1a202c;
      --van-cell-text-color: #fffc;

      // img {
      //   filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
      // }
    }
  }
}

:deep(.van-image__error) {
  background: transparent !important; // 或具体颜色值如 #333
}
</style>
