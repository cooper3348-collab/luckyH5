<template>
  <umy-theme class="h5page text-[#000]" v-slot="{ theme }">
    <template v-if="!['electric_purple','orange'].includes(theme)">
      <view-head>
<!--        <view class="pr-[10rpx]" @tap="goBack">-->
<!--          <uni-icons type="arrow-left" color="var(&#45;&#45;theme-color) !important" size="40rpx" />-->
<!--        </view>-->
      </view-head>
      <view class="h-[72rpx] f-row f-cc">
        <b class="f-row f-a-c">{{ decodeURIComponent(reqData?.Title || '') }} </b>
        <view
          v-if="reqData"
          @tap="openList(reqData.LotteryCode)"
          class="bg-[#fff] f-row f-cc rounded-[30rpx] ml-[10rpx] px-[24rpx] border-[1px] border-[#6666]"
        >
          <uni-icons type="more" color="" size="32rpx" />
        </view>
      </view>
    </template>
    <template v-else>
      <electricHead>
        <view class="h-[72rpx] f-row f-cc">
          <b class="f-row f-a-c">{{ decodeURIComponent(reqData?.Title || '') }} </b>
          <view
            v-if="reqData&&mConfig.isShowLottery"
            @tap="openList(reqData.LotteryCode)"
            class="bg-[#fff] f-row f-cc rounded-[30rpx] ml-[10rpx] px-[24rpx] border-[1px] border-[#6666]"
          >
            <uni-icons type="more" color="" size="32rpx" />
          </view>
        </view>
      </electricHead>
    </template>
    <view class="p-r w-[100%] bg-[#fff] h-[var(--layout-nonav-view-h)]">
      <view v-if="reqData?.TypCode != 'LHC'" class="f-row f-a-c j-auto pt-[20rpx] h-[88rpx]">
        <view
          class="w-[345rpx] rounded-[120rpx] h-[68rpx] f-row f-cc fz-14 leading-[68rpx]"
          v-for="item in tabs"
          :key="item.name"
          @tap="item.click"
          :class="item.id == tab ? 'bg-[var(--theme-color)] text-[#fff]' : 'bg-[#f2f2f2]'"
        >
          {{ $t(item.name) }}
        </view>
      </view>
      <view :class="reqData?.TypCode == 'LHC' ? 'layoutLS_main' : 'h-[calc(var(--layout-nonav-view-h)-88rpx)]'" v-if="reqData">
        <History

          v-if="tab == 'num'"
          :LotteryCode="reqData?.LotteryCode"
          @upTitle="(T) => (reqData.Title = T)"
          :TypCode="reqData.TypCode"
          right-typ="page"
          show-time
        />
        <Trend v-else :LotteryCode="reqData?.LotteryCode" :TypCode="reqData.TypCode"   class="h-[calc(var(--layout-nonav-view-h)-88rpx)]"/>
      </view>
      <view v-else>
        <nut-empty :description="$t('参数错误')" image="empty" />
      </view>
    </view>
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import viewHead from '../view/head.vue';
import { goBack } from '@/utils/route';
import { onLoad } from '@dcloudio/uni-app';
import { ref } from 'vue';
import History from './page/history.vue';
import Trend from './page/trend.vue';

import {useConfig, useLottery} from '@/store';
import { popSelLottery } from '.';
import { electricHead } from '../view/heads';

export default defineComponent({
  components: { viewHead, History, Trend, electricHead },
  setup() {
    const mLot = useLottery();
    const mConfig = useConfig();
    const reqData = ref<{
      LotteryCode: string;
      Title: string;
      TypCode: string;
    }>();
    const tab = ref<'num' | 'trend'>('num');

    onLoad((opt: any) => {
      if (opt.LotteryCode) {
        reqData.value = opt;
        if (opt.showTyp == 'trend') {
          tab.value = 'trend';
        }
      }
      mLot.apiLotteryPeriod();
    });
    const tabs = [
      {
        id: 'num',
        name: '<t=开奖号码',
        click() {
          tab.value = 'num';
        }
      },
      {
        id: 'trend',
        name: '<t=开奖走势',
        click() {
          tab.value = 'trend';
        }
      }
    ];
    const selLottery = ref<{ open: () => void; close: () => void }>();
    const { openList } = popSelLottery();
    // :src="'src/static/lottery/typeicon/' + lotteryImgbgs[item.LotteryCode]"

    return {
      goBack,
      tabs,
      tab,
      reqData,
      selLottery,
      openList,
      mConfig
    };
  }
});
</script>

<style lang="scss" scoped>
.layoutLS_main {
  height: calc(100% - 72rpx);
}
.layoutZS_main {
  height: calc(100% - 160rpx);
}
.electric_purple {
  .layoutLS_main {
    height: 100%;
  }
  .layoutZS_main {
    height: calc(100% - 88rpx);
  }
}
</style>
