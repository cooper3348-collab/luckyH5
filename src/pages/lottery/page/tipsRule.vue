<template>
  <div class="f-col f-a-c w-[100%]  j-s-e">
    <scroll-view scroll-y class="f-g f-col w-[100%] px-[20rpx] h-[100%]" style="height: 60vh">
      <div class="f-col f-a-c" v-if="!mLottery.getRulesInfo?.Code">
        <div class="none_box w-[540rpx] h-[320rpx] mt-[20rpx]"></div>
        <p class="mt-[20rpx] fz-13">{{ $t('暂无玩法说明') }}</p>
      </div>
      <div class="w-[100%] h-[100%]" v-else-if="isRgb">
        <div class="f-col p-[20rpx]" :key="item.Code" v-for="item in mLottery.getRules">
          <b class="w-[100%] fz-14" style="text-indent: 2em">{{ item.TypName }}</b>
          <div class="w-[100%] mt-[8rpx] fz-13" style="text-indent: 2em">
            {{ item.BetPlan }}
          </div>
          <div class="w-[100%] mt-[20rpx] fz-13 leading-[32rpx]" style="text-indent: 2em">
            {{ item.Intro }}
          </div>
        </div>
      </div>
      <div class="w-[100%] h-[100%]" v-else>
        <div class="h-[50rpx] f-col" :key="mLottery.getRulesInfo.Code">
          <b class="w-[100%] fz-14" style="text-indent: 2em">{{ mLottery.getRulesInfo.TypName }}</b>
          <div class="w-[100%] mt-[8rpx] fz-13" style="text-indent: 2em">
            {{ mLottery.getRulesInfo.BetPlan }}
          </div>
          <div class="w-[100%] mt-[20rpx] fz-13 leading-[32rpx]" style="text-indent: 2em">
            {{ mLottery.getRulesInfo.Intro }}
          </div>
        </div>
      </div>
    </scroll-view>
  </div>
</template>

<script lang="ts" setup>
import { useLotteryData } from '@/store';
defineProps<{ isRgb?: false }>();
const mLottery = useLotteryData();
mLottery.apiTabData(true);
</script>

<style lang="scss" scoped>
.overy {
  overflow: hidden auto;
  -webkit-overflow-scrolling: touch;
  .none_box {
    // background-image: url(@/assets/images/lottery/none.png);
    background-size: 100%;
  }
}
</style>
