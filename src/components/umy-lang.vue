<template>
  <nut-popover :show-arrow="false" v-model:visible="visible.show" class="f-row f-cc" location="bottom">
    <template #reference>
      <view class="f-row f-a-c min-w-[190rpx] h-[62rpx] px-[20rpx] bg-[#f1f1f1] rounded-[60rpx]">
        <view class="w-[35rpx] h-[35rpx] f-s" :class="'langimg-' + visible.lang"></view>
        <view class="fz-13 text-[#000] pl-[6rpx]">{{ mConfig.mctLang.find((x) => x.Code == visible.lang)?.Name }}</view>
      </view>
    </template>
    <template #content>
      <div class="p-[10rpx]">
        <div class="f-col f-a-c w-[100%] bg-[#fff] p-[10rpx] rounded-[10rpx] shadow-[6rpx_0_12rpx_rgba(0,0,0,0.07)]">
          <view v-for="lang in mConfig.mctLang" :key="lang.Name" @tap="chooseItem(lang)" class="f-row f-a-c w-[100%] p-[10rpx]">
            <view class="w-[35rpx] h-[35rpx] f-s" :class="'langimg-' + lang.Code"></view>
            <view class="fz-13 text-[#000] pl-[12rpx] whitespace-nowrap" :class="{ 'text-[var(--theme-color)]': lang.Code === visible.lang }">{{
              lang.Name
            }}</view>
          </view>
        </div>
      </div>
    </template>
  </nut-popover>
</template>

<script lang="ts">
import { getLangApi, setI18nLocale } from '@/i18n';
import { useConfig } from '@/store';
import { defineComponent, reactive } from 'vue';

export default defineComponent({
  setup() {
    const mConfig = useConfig();
    const visible = reactive({
      show: false,
      lang: getLangApi()
    });
    async function chooseItem(item: { Code: string; Name: string }) {
      if (await setI18nLocale(item.Code)) {
        visible.lang = item.Code;
      }
    }
    return {
      visible,
      mConfig,
      // langs: Object.values(locales),
      chooseItem
    };
  }
});
</script>

<style lang="scss" scoped></style>
