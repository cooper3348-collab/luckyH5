<template>
  <view class="min-h-[var(--view-def-h)] p-[8rpx] !px-[26rpx] about-me bg-[#fff]">
    <div v-html="htmlText"></div>
  </view>
</template>

<script setup lang="ts">
import { meAbout } from '@/api/user';
import { t } from '@/i18n';
import { showHtml } from '@/utils/imgSrcReplace';
import { onShow } from '@dcloudio/uni-app';
import { ref } from 'vue';
uni.setNavigationBarTitle({
  title: t('关于我的')
});
const htmlText = ref();
onShow(async () => {
  const res = await meAbout();
  console.log(res.data[0]);
  htmlText.value = showHtml(`${res.data?.[0]?.Content || t('没有数据')}`, false);
});
</script>

<style lang="scss">
.about-me {

  :deep(p),
  :deep(span) {
    width: 100% !important;
    white-space: normal;
    word-break: break-all;
    overflow-wrap: break-word;
    text-wrap-mode: wrap !important;
  }

  :deep(img) {
    max-width: 100% !important;
  }
}
</style>
