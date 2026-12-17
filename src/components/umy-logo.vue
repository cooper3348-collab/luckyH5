<template>
  <div class="w-[100%] navbar_box p-r z-95">
    <div :style="{ height }" class="w-[100%]" v-show="replenish"></div>
    <div :style="{ height }" :class="barClass" class="f-row p-f z-99 navbar f-a-c j-s-e w-[100%] over">
      <div class="h-[100%] f-row f-a-c">
        <slot name="logo">
          <image class="h-[48rpx_!important] mr-[4rpx]" src="@/static/deep_green/svg/logo.svg" mode="aspectFill" @tap="$emit('goLogo')" />
        </slot>
        <span class="f-g font-[600]" style="font-size: 36rpx">
          <slot>
            {{ $t('GAME') }}
          </slot>
        </span>
      </div>
      <slot name="close">
        <image src="@/static/deep_green/svg/close.svg" @tap="$emit('goHome')" mode="scaleToFill" class="h-[56rpx_!important] w-[56rpx_!important]" />
      </slot>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
export default defineComponent({
  props: {
    replenish: {
      type: Boolean,
      default: true
    },
    height: {
      type: String,
      default: '96rpx'
    },
    barClass: {
      type: String,
      default: ''
    }
  },
  setup(props, context) {
    return {};
  }
});
</script>

<style scoped lang="scss">
.navbar_box {
  .navbar {
    top: var(--umy-bar-top);
    left: 0;
  }
}
:deep(.navbar){
  position: fixed;
    left:0 ;
    max-width:unset
}

</style>
