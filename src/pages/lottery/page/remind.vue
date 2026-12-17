<template>
  <nut-popup
    v-model:visible="show"
    style="background-color: #0000; pointer-events: none"
    position="top"
    teleport="body"
    :overlay="mLottery.remind == 'start'"
  >
    <div class="f-row w-[100%] h-[100vh] f-col f-cc">
      <div
        class="w-[550rpx] h-[801rpx] bg-[#fff] rounded-[20rpx] p-[40rpx] text-center bsall f-col start f-cc"
        style="pointer-events: auto"
        v-if="mLottery.remind == 'start'"
      >
        <h2 class="f-col f-a-c fz-22 leading-[72rpx]">
          <b>{{ $t('是否开启') }}</b>
          <b>{{ $t('新手智能提示') }}</b>
        </h2>
        <p class="fz-12 leading-[36rpx]">{{ $t('提供游戏时导引您了解没有使用过的功能， 关闭此功能后可于主选单内再次打开。') }}</p>
        <div class="f-col w-[266rpx] h-[266rpx] f-cc">
          <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem1.svg"></umy-img>
        </div>
        <nut-button block type="primary" custom-color="var(--theme-color)" class="w-[100%] mt-[20rpx] fz-14" @tap.stop="mLottery.remind = '1'">{{
          $t('我想启动智能提示')
        }}</nut-button>
        <nut-button block class="mt-[20rpx] w-[100%] fz-14" custom-color="var(--theme-color)" @tap.stop="show = false" plain>{{
          $t('我是老司机 不启动智能提示')
        }}</nut-button>
      </div>
      <div v-else-if="mLottery.remind == '1'" style="pointer-events: auto" class="f-row f-a-c p-a top-[290rpx] left-[84rpx]">
        <div
          class="rounded-[36rpx] p-[8rpx] fz-12 pl-[20rpx] pr-[20rpx] p-r ml-[20rpx]"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('试试点击快捷按钮，开启彩种快捷选单切换彩种') }}
          <p
            class="p-a top-[60rpx] p-[4rpx] px-[10rpx] rounded-[8rpx] fz-11"
            @tap.stop="mLottery.remind = '2'"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
        <umy-img class="w-[60rpx] h-[40rpx] p-a top-[-40rpx] right-[10rpx]" src="@/static/lottery/svg/rem3.svg"></umy-img>
      </div>
      <div v-else-if="mLottery.remind == '2'" style="pointer-events: auto" class="f-row f-a-c p-a top-[170rpx] left-[56rpx]">
        <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem3.svg"></umy-img>

        <div
          class="rounded-[36rpx] p-[8rpx] fz-12 mt-[0rpx] max-w-[600rpx] pl-[20rpx] pr-[20rpx] p-r"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('试试滑动玩法选单，查看或切换不同玩法') }}
          <p
            class="p-a top-[60rpx] p-[4rpx] px-[10rpx] rounded-[8rpx] fz-11"
            @tap.stop="mLottery.remind = '3'"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
      </div>
      <div v-else-if="mLottery.remind == '3'" style="pointer-events: auto" class="f-row f-a-c p-a top-[360rpx] left-[136rpx]">
        <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem3.svg"></umy-img>
        <div
          class="rounded-[36rpx] p-[8rpx] fz-12 ml-[0rpx] pl-[20rpx] pr-[20rpx] p-r"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('点击这个区域（>）查看历史开奖记录试试') }}
          <p
            class="p-a top-[60rpx] p-[4rpx] px-[10rpx] rounded-[8rpx] fz-11"
            @tap.stop="mLottery.remind = '4'"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
      </div>
      <div v-else-if="mLottery.remind == '4'" style="pointer-events: auto" class="f-row f-a-c p-a top-[360rpx] right-[38rpx]">
        <div
          class="rounded-[36rpx] p-[8rpx] fz-12 mr-[20rpx] pl-[20rpx] pr-[20rpx] p-r"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('距离下期游戏开奖时间') }}
          <p
            class="p-a top-[60rpx] p-[4rpx] px-[10rpx] rounded-[8rpx] fz-11"
            @tap.stop="mLottery.remind = '5'"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
        <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem3.svg"></umy-img>
      </div>
      <div v-else-if="mLottery.remind == '5'" style="pointer-events: auto" class="f-col f-a-c p-a top-[380rpx] r38">
        <div
          class="rounded-[36rpx] p-[8rpx] fz-12 mr-[20rpx] pl-[20rpx] pr-[20rpx] p-r"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('点击投注项试试，下方会有注数及投注金额提示喔！') }}
          <p
            class="p-a top-[60rpx] p-[4rpx] px-[10rpx] rounded-[8rpx] fz-11"
            @tap.stop="mLottery.remind = '6'"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
        <div class="f-row w-[100%] pl-[60rpx] mt-[20rpx]">
          <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem4.svg"></umy-img>
        </div>
      </div>
      <div v-else-if="mLottery.remind == '6'" style="pointer-events: auto" class="f-col f-a-c p-a bottom-[120rpx] right-[146rpx]">
        <div
          class="rounded-[36rpx] p-[8rpx] fz-12 mr-[20rpx] pl-[20rpx] pr-[20rpx] p-r"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('点击输入框展开数字键盘输入金额吧！') }}
          <p
            class="p-a top-[60rpx] p-[4rpx] px-[10rpx] rounded-[8rpx] fz-11"
            @tap.stop="mLottery.remind = '7'"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
        <div class="f-row w-[100%] pl-[60rpx] mt-[20rpx]">
          <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem4.svg"></umy-img>
        </div>
      </div>
      <div v-else-if="mLottery.remind == '7'" style="pointer-events: auto" class="f-col f-a-c p-a bottom-[150rpx] left-[16rpx]">
        <div
          class="rounded-[12rpx] p-[8rpx] fz-12 mr-[20rpx] pl-[20rpx] pr-[20rpx] p-r w280 text-center"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('点击这颗按钮展开多功能面板，让您游戏过程更加顺畅方便。') }}
          <p
            class="p-a top-[100rpx] p-[4rpx] px-[10rpx] rounded-[8rpx] fz-11"
            @tap.stop="mLottery.remind = '9'"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
        <div class="f-row w-[100%] pl-[20rpx] mt-[20rpx]">
          <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem4.svg"></umy-img>
        </div>
      </div>
      <!-- <div v-else-if="mLottery.remind == '8'" style="pointer-events: auto" class="f-col f-a-c p-a b60 left-[16rpx]">
        <div
          class="rounded-[12rpx] p-[8rpx] fz-12 mr-[20rpx] pl-[20rpx] pr-[20rpx] p-r w-[560rpx] text-center"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('点击这颗按钮展开多功能面板，让您游戏过程更加顺畅方便。') }}
          <p
            class="p-a top-[100rpx] p-[4rpx] px-[10rpx] rounded-[8rpx] fz-11"
            @tap.stop="mLottery.remind = '9'"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
        <div class="f-row w-[100%] pl-[20rpx] mt-[20rpx]">
          <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem4.svg"></umy-img>
        </div>
      </div> -->
      <div v-else-if="mLottery.remind == '9'" style="pointer-events: auto" class="f-col f-a-c p-a top-[260rpx] right-[18rpx]">
        <div class="f-row w-[100%] f-j-e pl-[20rpx] mb-[20rpx]">
          <umy-img class="w-[60rpx] h-[40rpx]" src="@/static/lottery/svg/rem3.svg"></umy-img>
        </div>
        <div
          class="rounded-[12rpx] p-[8rpx] fz-12 mr-[20rpx] pl-[20rpx] pr-[20rpx] p-r w300 text-center"
          style="background-color: var(--theme-color, #0c186c); color: #fff"
        >
          {{ $t('点击按钮可以切换使用币种和即时查看结算金额') }}
          <p
            @tap.stop="mLottery.remind = 'none'"
            class="p-a top-[80rpx] p-[4rpx] px-[10rpx] rounded- fz-11"
            style="left: 50%; transform: translateX(-50%); background-color: rgba(12, 24, 108, 0.6)"
          >
            {{ $t('跳过') }}
          </p>
        </div>
      </div>
    </div>
  </nut-popup>
</template>

<script lang="ts" setup>
import { useLotteryData } from '@/store';
import { computed } from 'vue';
const mLottery = useLotteryData();
const show = computed<boolean>({
  set(bool: boolean) {
    if (!bool) {
      mLottery.remind = 'none';
    }
  },
  get() {
    return mLottery.remind != 'none';
  }
});
console.log(show);
</script>

<style lang="scss" scoped></style>
