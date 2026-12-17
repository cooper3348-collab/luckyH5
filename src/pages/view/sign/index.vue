<template>
  <umy-theme page-id="sign" v-slot="{ popupModal }">
    <umy-logo @goHome="goHome" />
    <div class="w-[100%] mt-[-96rpx] h-[424rpx] bg-no-repeat bg-left-bottom bg-[length:100%_auto]"></div>
    <div :class="signClass" class="w-[100%] p-[26rpx_46rpx]">
      <slot :popupModal="popupModal"></slot>
    </div>
    <!-- 其他方式登录 -->
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  props: {
    signClass: {
      type: String,
      default: 'f-col'
    }
  },
  setup() {
    function goHome() {
      uni.navigateTo({
        url: '/pages/view/home/index'
      });
    }
    return {
      goHome
    };
  }
});
</script>

<style lang="scss" scoped>
[page-id='sign-in'] {
  color: var(--theme-txt-color-2);
}
</style>
