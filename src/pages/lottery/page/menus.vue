<script setup lang="ts">
import { inject, type Ref, ref } from 'vue';
import { useLotteryData, useUser } from '@/store';
import { t } from '@/i18n';
import { goRoute } from '@/utils/route';
import QueryString from 'qs';
const reqData = inject('reqData') as Ref<{ LotteryCode: string; TypCode: string }>;

const topItems = [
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
    title: '<t=钱包',
    icon: 'wallet',
    routeSuffix: '/pages/me/menu?name=yuebao&title=' + t('钱包')
  }
];

const items = [
  {
    title: '<t=今日输赢',
    path: `/pages/me/menu?name=LotteryOrder&sel1=0&sel2=2&title=` + t('彩票注单')+"&Code="+reqData.value.LotteryCode,
    query: { typeList: 0, statusList: 2,Code:reqData.value.LotteryCode },
    icon: 'titlecase'
  },
  {
    title: '<t=未结算',
    path: `/pages/me/menu?name=LotteryOrder&sel1=0&sel2=1&title=` + t('彩票注单')+"&Code="+reqData.value.LotteryCode,
    query: { typeList: 0, statusList: 1,Code:reqData.value.LotteryCode },
    icon: 'rw'
  },
  {
    title: '<t=投注记录',
    path: '/pages/me/menu?name=record&title=' + t('投注记录'),
    icon: 'lotteryRecord'
  },
  {
    title: '<t=追号注单',
    path: `/pages/me/menu?name=LotteryOrder&sel1=1&sel2=1&title=` + t('彩票注单'),
    icon: 'follow',
    query: { typeList: 1, statusList2: 1 }
  },
  {
    title: '<t=开奖走势',
    // path: 'lottery-history',
    icon: 'trend',
    path:
      `/pages/lottery/history?` +
      QueryString.stringify({
        showTyp: 'trend',
        ...reqData.value
      })
  },
  {
    title: '<t=彩票规则',
    icon: 'lotteryRule',
    path: '/pages/me/menu?name=lotteryRule&title=' + t('彩票规则')
  },
  {
    title: '<t=新手教程',
    path: 'guide',
    icon: 'guide'
  },
  {
    title: '<t=语言变更',
    icon: 'language',
    path: '/pages/me/menu?name=lang&title=' + t('语言变更')
  },
  // {
  //   title: '<t=投注确认提醒',
  //   icon: 'Info'
  // },
  {
    title: '<t=7x24客服',
    path: 'service',
    icon: 'service'
  }
];

function getImageUrl(title: string) {
  return `@/static/lottery/myLottery/${title}.svg`;
}

const mLottery = useLotteryData();
const mUser = useUser();
const emits = defineEmits(['clickPackUp']);

function goPage(name?: string) {
  emits('clickPackUp');
  switch (name) {
    case 'guide':
      {
        mLottery.remind = 'start';
        show.value = false;
      }
      break;
    case 'service':
      {
        mUser.showService = true;
      }
      break;
    default: {
      if (name) goRoute(name);
    }
  }
}
const show = ref(false);

defineExpose({
  show,
  open() {
    show.value = true;
  }
});
</script>

<template>
  <nut-popup v-model:visible="show" custom-class="popop_lottery topClose" close-icon-position="top-left" closeable position="right">
    <scroll-view scroll-y class="py-[20rpx] bg-[#fff] w-[100%] h-[100vh]">
      <umy-topbar />
      <div class="f-row j-s-e p-[20rpx_50rpx]">
        <div></div>
        <umy-currency />
      </div>
      <div class="f-col w-[100%]">
        <div class="f-row f-a-c j-auto">
          <div
            class="w-[220rpx] h-[76rpx] leading-[76rpx] text-center mx-[10rpx] rounded-[12rpx] go_page_box"
            style="background-color: rgb(250, 250, 250)"
            @tap.stop="goPage(item.routeSuffix)"
            v-for="item in topItems"
            :key="item.icon"
          >
            {{ $t(item.title) }}
          </div>
        </div>
        <div class="text-left w-[100%] card p-[16rpx]">
          <nut-cell title="" v-for="(item, index) in items" :key="index" style="padding: 30rpx" is-link @tap.stop="goPage(item.path)">
            <template #title>
              <div class="f-row f-a-c">
                <umy-img class="w-[48rpx] h-[48rpx] f-s" :src="getImageUrl(item.icon)" />
                <div class="ml-2">{{ $t(item.title) }}</div>
              </div>
            </template>
          </nut-cell>
        </div>
      </div>
    </scroll-view>
  </nut-popup>
</template>

<style scoped lang="scss">
.dark {
  .go_page_box {
    background-color: #31343b !important;
    color: #b9a37a;
  }

  .card {
    background-color: #31343b;

    :deep(.van-cell) {
      background-color: #31343b;
      color: #fff;

      img {
        filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
      }
    }
  }
}

.dark_green {
  .go_page_box {
    background-color: #31343b !important;
    color: #c9fc01;
  }

  .card {
    background-color: #31343b;

    :deep(.van-cell) {
      background-color: #31343b;
      color: #fff;

      img {
        filter: invert(97%) sepia(9%) saturate(7287%) hue-rotate(34deg) brightness(99%) contrast(106%);
      }
    }
  }
}

.read-the-docs {
  color: #888;
}

.card {
  padding: 30rpx 0 !important;
  border-radius: 40rpx !important;
  margin-top: 20rpx;
}

.popop_lottery {
  border-radius: 0 !important;
  overflow: hidden;
}
</style>
