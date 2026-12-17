<template>
  <div class="w-[100%] text-[var(--theme-txt-color-2)]">
    <!-- <h2 class="fz-16">{{ $t("登录") }}</h2> -->
    <div class="pt-[20rpx] mb-[20rpx]">
      <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID" :is-game="true"/>
    </div>
    <nut-button
      :disabled="!loginData.Answer"
      custom-color="var(--theme-color-1)"
      block
      :loading="loginData.loading"
      @tap="startPlay"
    >
      {{ $t('去试玩') }}
    </nut-button>
  </div>
</template>

<script setup lang="ts">
import { onActivated, onMounted } from 'vue';
import useSignIn from './in'; // 导入重构后的函数
import Captaha from './captaha.vue';
const emit = defineEmits<{
  (e: 'suc'): void;
  (e: 'up-paw'): void;
}>();
// 使用重构的函数，传入成功回调
const { loginData, startPlay } = useSignIn(() => emit('suc'), () => undefined);
</script>

<style lang="scss" scoped>
[page-id='sign-in'] {
  color: var(--theme-txt-color-2);
}
</style>
