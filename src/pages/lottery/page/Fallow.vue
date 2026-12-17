<template>
  <div class="f-col f-a-c w-[100%] h-[100%] xpzbox pt-[120rpx]">
    <i class="w-[100%] h-[442rpx] backxp"></i>
    <span class="fz-18 text-center mt-[40rpx]">{{ $t('休盘中') }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  setup() {}
});
</script>

<style lang="scss" scoped>
.xpzbox {
  background-color: rgba(255, 255, 255, 0.9);
  .backxp {
    background-image: url(@/static/lottery/xpz.png);
    background-size: 100% 100%;
  }
}
</style>
