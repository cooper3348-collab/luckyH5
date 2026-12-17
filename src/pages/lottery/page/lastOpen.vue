<template>
  <view class="p-r w-[100%] h-[var(--layout-view-h)] bg-[#eee]">
    <view class="h-[80rpx] f-row f-cc bg-[#fff]" v-if="showTitle">
      <b class="fz-16">{{ $t('开奖历史') }}</b>
    </view>
    <view v-else class="h-[10rpx] bg-[#fff]" />
    <nut-tabs
      v-if="mLot && mLot.getTabs(false).length"
      :custom-class="showTitle ? 'h-[calc(100%-80rpx)]' : 'h-[calc(100%-10rpx)]'"
      style="--nut-tabs-horizontal-tab-line-color: #0000; --nut-tabs-titles-background-color: #fff"
      :title-gutter="0"
      :ellipsis="false"
      v-model="mLot.tabObjs.tabsel"
    >
      <template #titles>
        <div class="f-row w-[100%] h-[100%] bg-[#eee]">
          <scroll-view
            scroll-with-animation
            :scroll-into-view="mLot.getTabs()[Math.max(0, mLot.getTabs().findIndex((x) => x.TypCode == mLot.tabObjs.tabsel) - 1)].TypCode"
            scroll-x
            class="w-[100%] h-[100%] px-[10rpx] bg-[#fff] rounded-[0_0_30rpx_30rpx]"
          >
            <div class="f-row f-a-c h-[100%]">
              <view
                v-for="item in mLot.getTabs()"
                :key="item.TypCode"
                :id="item.TypCode"
                class="w-[144rpx] f-col f-s f-a-c f-j-s h-[100%]"
                @tap="mLot.tabObjs.tabsel = item.TypCode"
              >
                <umy-img
                  :src="item.Image ? imgSrc(item.Image) : 'src/static/lottery/typeicon/' + lotteryImgbgs[item.TypCode]"
                  class="w-[108rpx] h-[72rpx]"
                />
                <view class="fz-14 mt-[10rpx]" :class="mLot.tabObjs.tabsel === item.TypCode ? 'text-[#000] font-[600]' : 'text-[#666]'">
                  {{ item.Name }}
                </view>
              </view>
            </div>
          </scroll-view>
        </div>
      </template>
      <nut-tab-pane class="h-[100%] bg-[#eee]">
        <scroll-view scroll-y class="w-[100%] h-[100%] p-r">
          <div class="f-col py-[20rpx]">
            <open-card
              class="bg-[#fff]"
              v-for="item in mLot.getPeriodLis"
              :key="item.Id"
              :order="item.PeriodNo"
              @tap="
                toHistory({
                  LotteryCode: item.LotteryCode,
                  Title: item.LotteryName,
                  TypCode: item.TypCode
                })
              "
              :title="mLot.getPeriod(item.LotteryCode).Name"
              :src="'src/static/lottery/typeicon/' + lotteryImgbgs[item.LotteryCode]"
              :time="mLot.getPeriod(item.LotteryCode).endTime || 0"
            >
              <component :is="item.TypCode" :result="item.Result" />
            </open-card>
          </div>
        </scroll-view>
      </nut-tab-pane>
    </nut-tabs>
    <view v-else class="h-[300rpx] f-row f-cc">
      <uni-load-more status="loading"></uni-load-more>
    </view>
  </view>
</template>
<script lang="ts">
import { onHide, onShow } from '@dcloudio/uni-app';
import { defineComponent, ref } from 'vue';
import { useLottery } from '@/store';
import { imgSrc } from '@/api/axios';
import { lotteryImgbgs } from '@/pages/view/casino/component';
import openCard from '../components/openCard.vue';
import * as resultDom from '../components/result/doms';
import { goRoute } from '@/utils/route';

export default defineComponent({
  components: { openCard, ...resultDom },
  props: {
    showTitle: {
      type: Boolean,
      default: true
    }
  },
  setup(props) {
    const drawIframe = ref();

    const mLot = useLottery();
    const showDom = ref();
    onShow(() => {
      mLot.apiLotteryPeriod();
      mLot.apiLotteryTaps();
      mLot.startAnimeCountDown();
    });
    onHide(() => {
      mLot.stopAnimeCountDown();
    });

    function toHistory(item: { TypCode: string; LotteryCode: string; Title: string }) {
      goRoute({url:'/pages/lottery/history',query:item}, );
    }

    return {
      drawIframe,
      imgSrc,
      mLot,
      lotteryImgbgs,
      toHistory,
      showTitle: props.showTitle
    };
  }
});
</script>

<style lang="scss" scoped>
:deep(.nut-tabs) {
  --nut-tabs-horizontal-titles-height: 140rpx;
  --nut-tab-pane-background: #eee;
  .nut-tabs__content {
    height: calc(100% - var(--nut-tabs-horizontal-titles-height));
  }
  .nut-tab-pane {
    padding: 0 0;
  }
}
</style>
