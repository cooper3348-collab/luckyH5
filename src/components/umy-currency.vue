<template>
  <view>
    <view class="f-row f-a-c h-[76rpx]">
      <slot
        :balance="mUser.getWalletItem(mUser.user.Currency)?.Balance"
        :showTap="clickPop"
        :currency="mUser.user.Currency"
        :unit="mUser.user.Unit"
        :refresh="refresh"
      >
        <view class="f-col f-a-e f-j-c h-[60rpx] px-[10rpx] rounded-[60rpx]">
          <span class="pl-[2rpx] leading-[24rpx] fz-12 pb-[8rpx]">
            {{ mUser.user.Currency || '--' }}
          </span>
          <view class="fz-14 leading-[28rpx] f-row f-a-c pl-[6rpx]">
            <view class="pr-[10rpx]">
              {{ mUser.getWalletItem(mUser.user.Currency)?.Balance }}
            </view>
            <nut-icon name="refresh2" custom-color="var(--theme-color)" size="20rpx" @tap.stop="refresh"></nut-icon>
          </view>
        </view>

        <umy-img
          class="w-[60rpx] h-[60rpx] f-s"
          v-if="!visible[mUser.user.Currency]"
          @error="visible[mUser.user.Currency] = true"
          :src="imgSrc(mUser.getWalletItem().Image)"
          @tap="clickPop"
        />
        <view
          @tap="clickPop"
          v-if="visible[mUser.user.Currency]"
          class="w-[60rpx] h-[60rpx] f-s rounded-[60rpx] bg-[var(--theme-color)] f-row f-cc"
        >
          <image class="w-[32rpx] h-[32rpx]" src="@/static/home/svg/frame.svg" mode="scaleToFill" />
        </view>
      </slot>
    </view>

  </view>
</template>

<script lang="ts">
import { defineComponent, onBeforeUnmount, onMounted, reactive } from 'vue';
import {useConfig, useUser, useWebview, useMsg, useTheme} from '@/store';
import { imgSrc } from '@/api/axios';
import {balanceRecycle} from "@/api/third";
export default defineComponent({
  props: ['offsetBottom'],
  setup() {
    const visible = reactive<{ [k in string]: boolean }>({});
    const mConfig = useConfig();
    const mUser = useUser();
    const mWv = useWebview();
    const mTheme = useTheme()
    onMounted(async () => {
      await mUser.apiWallet();
      visible[mUser.user.Currency] = false;
    });
    return {
      visible,
      mConfig,
      imgSrc,
      refresh: () => {
        balanceRecycle().then(()=>{
          mUser.apiWallet();
        })
      },
      clickPop:()=>{

        if(mTheme.isElectricFamily){
          return
        }
        mWv.addPop('currency-popup-select');
      },
      mUser,
      mWv
    };
  }
});
</script>
