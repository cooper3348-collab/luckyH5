<template>
  <view>
    <nut-cell v-for="lang in mConfig.mctLang" :key="lang.Name" @tap="chooseItem(lang)">
      <template #title>
        <div class="h-[100%] f-row f-a-c">
          <div class="w-[50rpx] h-[50rpx] f-s mr-[10rpx]" :class="'langimg-' + lang.Code"></div>
          {{ lang.Name }}
        </div>
      </template>
      <template #desc>
        <div class="f-row h-[100%] f-a-c f-j-e">
          <nut-icon style="color: var(--theme-color)" name="checked" size="40rpx" v-if="lang.Code === visible.lang" />
        </div>
      </template>
    </nut-cell>
  </view>
</template>

<script lang="ts">
import { defineComponent, reactive } from 'vue';
import { getLangApi, setI18nLocale } from '@/i18n';
import { useConfig } from '@/store';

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
