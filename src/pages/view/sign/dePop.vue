<template>
  <umy-popup
      :modelValue="!!mUser.getSign"
      @close="closePop"
      popupParentClass="!bg-[unset]"
      @update:modelValue="(bool)=>bool?undefined:mUser.popupSign()"
      popupClass="bg-[linear-gradient(rgb(255,255,255)0%,rgb(235,243,255)100%)] rounded-[24rpx]"
  >
    <div class="w-[100%] f-col f-a-c w-[644rpx]" >
      <div class="w-[100%] f-row f-a-c fz-14 j-s-e pb-[20rpx] text-[var(--theme-txt-color-2)] border-b-[1px] border-[#ebebeb]" v-show="mUser.getSign === 'in' || mUser.getSign === 'up'">
        <div class="f-row f-cc flex-1 p-r" :class="mUser.getSign === 'in' ? 'isAct text-[var(--theme-color-2)]' : ''" @tap="mUser.popupSign('in')">
          <image src="@/static/light_green/svg/in.svg" class="w-[38rpx] h-[38rpx] ml-[4rpx]" />

          {{ $t('登录') }}
        </div>
        <div
            class="f-row f-cc flex-1 fz-14 p-r"
            v-if="mConfig.isHaveRegister"
            :class="mUser.getSign === 'up' ? 'isAct text-[var(--theme-color-2)]' : ''"
            @tap="mUser.popupSign('up')"
        >
          <image src="@/static/light_green/svg/up.svg" class="w-[38rpx] h-[38rpx] ml-[4rpx]"></image>
          {{ $t('注册') }}
        </div>
      </div>

      <singIn v-if="mUser.getSign === 'in'" @suc="mUser.popupSign()" @up-paw="mUser.popupSign('forgot')" />
      <singUp v-if="mUser.getSign === 'up'" @suc="mUser.popupSign()" />
      <game v-if="mUser.getSign === 'game'" @suc="mUser.popupSign()" />
      <forgot v-if="mUser.getSign === 'forgot'" @back="mUser.popupSign('in')" @success="mUser.popupSign('in')" />
    </div>
    <umy-modal></umy-modal>
  </umy-popup>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// @ts-ignore Vue SFC default export is provided by Vite
import singIn from './in.vue';
// @ts-ignore Vue SFC default export is provided by Vite
import singUp from './up.vue';
// @ts-ignore Vue SFC default export is provided by Vite
import game from './game.vue';
// @ts-ignore Vue SFC default export is provided by Vite
import forgot from './forgot.vue';
import { useUser, useConfig } from '@/store';

export default defineComponent({
  components: { singIn, singUp, game, forgot },
  setup(_, ctx) {
    const mUser = useUser();
    const mConfig = useConfig();
    function closePop() {
      uni.removeStorageSync('PGMIID');
      uni.removeStorageSync('UNIPGMIDATA');
      if (mConfig.getView == 'TAB1') {
        const last = uni.getStorageSync('last-home-page');
        if (last == 'TAB1' || !last) {
          mConfig.setNavName('CUSTOMHOME');
        } else {
          mConfig.setNavName(last);
        }
      }
    }
    return { mUser, closePop,mConfig };
  }
});
</script>

<style lang="scss" scoped>
:deep(.isAct) {
  &::before {
    content: '';
    display: inline-block;
    height: 4rpx;
    width: 60%;
    border-radius: 6rpx;
    position: absolute;
    bottom: -20rpx;
    left: 50%;
    background-color: var(--theme-color-2);
    transform: translate(-50%, 50%);
  }
}
</style>
