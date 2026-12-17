<template>
  <view v-show="mConfig.ElectricNavName && mConfig.ElectricNavName != 'none'">
    <umy-logo barClass="light_green_bar p-[0_26rpx] bg-[#f4f6fa]" height="var(--layout-head-h)">
      <template #logo>
        <nut-icon name="left" custom-color="#000" @tap="goBack()" v-if="showClose"></nut-icon>
        <!-- <umy-img v-else-if="mConfig.getView == 'TABFAXIAN'" :src="mUser.getUserImg" class="h-[56rpx]" />
        <umy-img class="h-[57rpx]" :src="imgSrc(mConfig.getSys('LOGO_CONFIG'))" v-else /> -->
        <UmyImg class="h-[57rpx] !max-w-[300rpx]" :src="imgSrc(mConfig.getSys('LOGO_CONFIG'))"/>
      </template>
      <span></span>
      <template #close>
        <div
          class="text-[#121b34] fz-19 font-[600] p-a left-1/2 -translate-x-1/2"
          style="font-family:SourceHanSansSC"
        >{{ $t(mConfig.ElectricNavName) }}</div>
        <div class="fz-13 f-row f-a-c" v-if="mConfig.getView.match(/^(THEME_CODE|ME)/)">
          <!-- #ifdef APP-PLUS -->
          <!-- APP 端：将"下载APP"按钮替换为"检测"入口（样式仿"下载/公告"按钮） -->
          <umy-img
              class="h-[48rpx] w-[106rpx]"
              src="@/static/electric_purple/speed-icon.png"
              @tap.stop="goNetCheck"
          ></umy-img>
          <!-- #endif -->
          <!-- #ifndef APP-PLUS -->
          <umy-img
            class="h-[48rpx] w-[106rpx]"
            src="@/static/electric_purple/down.png"
            @tap.stop="mConfig.goDownload()"
          ></umy-img>
          <!-- #endif -->
          <umy-img
            class="h-[48rpx] w-[106rpx] ml-[8rpx]"
            v-if="mConfig.getView.match(/^THEME_CODE/)"
            @tap="goRoute(`/pages/me/menu?name=message&title=${$t('消息列表')}&typ=3`)"
            src="@/static/electric_purple/notice.png"
          ></umy-img>
        </div>
        <div v-else class="w-[26px]"></div>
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
import {defineComponent, defineProps, type Ref, ref, watch} from 'vue';
import leftPopup from '../component/left-popup.vue';
import { goRoute } from '@/utils/route';
import UmyImg from "@/components/umy-img.vue";
export default defineComponent({
  components: {UmyImg, leftPopup },
  props: {
    showClose: {
      type: Boolean,
      default: false,
    },
  },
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
    const goBack = () => {
      // console.log('back', uni);
      uni.navigateBack();
    };
    // 跳转网络检测页（仅 APP 端可见）
    const goNetCheck = () => {
      goRoute('/pages/me/menu?name=netCheck&title=' + '网络检测');
    };
    return { mUser, mConfig, imgSrc, showLift, goRoute, showClose:props.showClose, goBack, goNetCheck };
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
