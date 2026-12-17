<template>
  <div class="w-[100%] text-[var(--theme-txt-color-2)]">
    <!-- <h2 class="fz-16">{{ $t("登录") }}</h2> -->
    <div class="pt-[28rpx] pb-[20rpx]">
      <uni-easyinput v-model="loginData.Account" type="text" :placeholder="$t('账户名')" :clearable="true" autocomplete="off" :focus="true" />
    </div>
    <umy-password :placeholder="$t('登陆密码')" v-model="loginData.Password" />
    <div class="pt-[20rpx]">
      <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID" />
    </div>
    <div class="w-[100%] fz-12 f-row f-a-c j-s-e py-[8rpx_36rpx] text-[var(--theme-txt-color-4)]">
      <div>
        <checkbox class="fz-16" color="#fff" :checked="loginData.save" @tap="loginData.save = !loginData.save" />
        {{ $t('记住账号') }}
      </div>
      <span @tap="$emit('up-paw')">
        {{ $t('忘记密码?') }}
      </span>
    </div>
    <nut-button
      :disabled="!loginData.Account || loginData.Password.length < 6"
      custom-color="var(--theme-color-1)"
      block
      :loading="loginData.loading"
      @tap="signIn"
    >
      {{ $t('登录') }}
    </nut-button>
    <view class="text-[var(--theme-color,#0c186c)] text-center mt-[10rpx] mb-[10rpx] fz-14" @tap="goPlay" v-if="showPlay">{{ $t('去试玩') }}</view>
    <!-- <nut-divider
      :custom-style="{
        color: 'var(--theme-txt-color-4)',
        borderColor: 'var(--theme-txt-color-4)',
        padding: '0 160rpx',
        margin: '16rpx 0 18rpx',
        fontSize: '24rpx'
      }"
    >
      {{ $t('快捷登录') }}
    </nut-divider>
    <div class="f-row h-[76rpx] f-cc">
      <div class="w-[76rpx] h-[76rpx] bg-[#ff06] rounded-[100%]"></div>
    </div> -->
    <!-- <div class="f-row f-a-c j-s-e p-[28rpx_100rpx] fz-12">
      <span class="text-[var(--theme-txt-color-2)]">
        {{ $t("先去逛逛") }} <uni-icons type="right" size="1em"></uni-icons></span>
      <span class="text-[var(--theme-color-1)]" @tap="goSignUp">
        {{ $t("注册") }} <uni-icons type="right" size="1em"></uni-icons></span>
    </div> -->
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
const { showPlayInfo, loginData, signIn, goPlay, showPlay } = useSignIn(() => emit('suc'), () => undefined);
onMounted(() => {
  showPlayInfo();
});
onActivated(() => {
  showPlayInfo();
});
</script>

<style lang="scss" scoped>
[page-id='sign-in'] {
  color: var(--theme-txt-color-2);
}
</style>
