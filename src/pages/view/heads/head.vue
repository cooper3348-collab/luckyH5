<template>
  <view>
    <umy-logo barClass="light_green_bar shadow-[0rem_4rpx_12rpx_rgba(0,0,0,0.07)] p-[0_20rpx]" height="var(--layout-head-h)">
      <template #logo>
        <slot>
          <image
            @tap="showLift = !showLift"
            :class="{ showLift }"
            class="h-[46rpx_!important] w-[46rpx_!important] listimg mr-[9rpx]"
            src="@/static/light_green/svg/list.svg"
          />
        </slot>
      </template>
      <img class="h-[57rpx]" :src="imgSrc(mConfig.getSys('LOGO_CONFIG'))" />
      <template #close>
        <div class="f-row f-s f-a-c" v-if="!mUser.isLogin">
          <div class="pr-[38rpx] text-[#000] font5-[00] fz-13" @tap="mUser.popupSign('in')">
            {{ $t('登录') }}
          </div>
          <nut-button class="h-[54rpx_!important] w-[110rpx_!important]" @tap="mUser.popupSign('up')" custom-color="var(--theme-color-1)" size="mini">
            <span class="fz-13">
              {{ $t('注册') }}
            </span>
          </nut-button>
        </div>
        <div v-else>
          <umy-currency class="text-[#000]" />
        </div>
      </template>
    </umy-logo>
    <nut-popup
      position="left"
      :z-index="10"
      close-on-click-overlay
      :overlay="true"
      :custom-style="{ width: '596rpx', height: '100%' }"
      v-model:visible="showLift"
    >
      <view class="pt-[var(--layout-offset-head)] pb-[var(--layout-nav-h)] bg-[#f1f1f1] min-h-[calc(var(--vh,1vh)*100)]">
        <left-popup :visible="showLift" @close="showLift = false" />
      </view>
    </nut-popup>
  </view>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import { useConfig, useUser, useWebview } from '@/store';
import { defineComponent, ref, watch } from 'vue';
import leftPopup from '../component/left-popup.vue';

export default defineComponent({
  components: { leftPopup },
  setup(props, context) {
    const mConfig = useConfig();
    mConfig.apiSys('LOGO_CONFIG');
    const mUser = useUser();
    const showLift = ref(false);
    watch(showLift, (newVal) => {
      const mWv = useWebview();
      if (newVal) {
        mWv.addPop('lefthead_popup');
      } else {
        mWv.subPop('lefthead_popup');
      }
    });
    return { mUser, mConfig, imgSrc, showLift };
  }
});
</script>

<style scoped lang="scss">
.listimg {
  transition: all 0.2s;
}
.showLift {
  transform: rotateZ(180deg);
}
</style>
