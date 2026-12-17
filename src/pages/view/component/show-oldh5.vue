<template>
  <view class="p-r w-[100%] h-[var(--layout-view-h)]">
    <!-- #ifdef H5 -->
    <iframe src="http://localhost:4000/OLDH5/index.html#/lotteryOpen" style="width: 100%; height: 100%"></iframe>
    <!-- #endif -->
  </view>
</template>
<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  setup() {
    return {};
  }
});
</script>
