<template>
  <view>
    <umy-logo :barClass="`light_green_bar py-[0] pl-[24rpx] pr-[26rpx] bg-[#f4f6fa] ${barClass}`"
      height="var(--layout-head-h)">
      <template #logo>
        <!--        <nut-button custom-class="!w-[72rpx] !h-[100%] " custom-color="#0000" type="primary" @tap="goBack()">-->
        <!--         -->
        <!--        </nut-button>-->
        <nut-icon name="left" custom-color="#000" @tap="goBack()"></nut-icon>
      </template>
      <span></span>
      <template #close>
        <div class="text-[#121b34] bottom2 text-me-page-title p-a font-[600] title truncate max-w-[60%]">
          <slot>
            {{ title }}
          </slot>
        </div>
        <div class="min-w-[40rpx]">
          <slot name="right">

          </slot>
        </div>
      </template>
    </umy-logo>
  </view>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import { useConfig, useUser, useWebview } from '@/store';
import { defineComponent, ref, watch } from 'vue';
import { t } from '@/i18n';

export default defineComponent({
  props: {
    title: {
      type: String,
      default: () => t('标题')
    },
    barClass: {
      type: String,
      default: () => ''
    },
    closeEmit: {
      type: Boolean,
      default: false
    },
  },
  emits: ['close'],
  setup(props, context) {
    const mConfig = useConfig();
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
      if (props.closeEmit) {
        context.emit('close', {});
      } else {
        uni.navigateBack();
      }
    };
    return { mUser, mConfig, imgSrc, showLift, goBack };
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

.title {
  font-family: SourceHanSansSC;
}

.bottom2 {
  left: 50% !important;
  top: 50% !important;
  transform: translate(-50%, -50%) !important
}

.orange .text-\[\#121b34\] {
  color: #0B1028 !important;
}
</style>
