<template>
  <view class="forgot-wrap w-[100%] text-[var(--theme-txt-color-2)]">
    <view class="f-row f-a-c pb-[28rpx]">
      <uni-icons type="left" size="20" @tap="$emit('back')" />
      <view class="ml-[10rpx] fz-16 font-[600]">{{ $t('忘记登录密码') }}</view>
    </view>

    <template v-if="form.step === 1">
      <div class="pt-[8rpx] pb-[20rpx]">
        <uni-easyinput v-model="form.Account" type="text" :placeholder="$t('请输入账号')" :clearable="true" autocomplete="off" />
      </div>
      <div class="pt-[8rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
        <Captaha v-model:Answer="form.Answer" v-model:ID="form.ID" />
      </div>
      <view class="pt-[16rpx] fz-12 text-[var(--theme-txt-color-4)]" v-else>
        {{ $t('点击下一步后完成安全验证') }}
      </view>
    </template>

    <template v-else-if="form.step === 2">
      <uni-easyinput v-model="form.SmsCode" type="number" :maxlength="6" :placeholder="$t('请输入手机验证码')" />
      <view class="pt-[16rpx] fz-12 text-[var(--theme-txt-color-4)]">
        {{ $t('若短信校验失败，请返回上一步重新发起') }}
      </view>
    </template>

    <template v-else>
      <div class="pt-[8rpx] pb-[20rpx]">
        <UmyPassword ref="password" :placeholder="$t('请输入新密码')" v-model="form.NewPass" show-tips :tips="form.Tips" />
      </div>
      <UmyPassword :placeholder="$t('请再次输入密码')" v-model="form.ConfirmPassword" :repeatModelValue="form.NewPass" />
    </template>

    <nut-button
      class="mt-[36rpx_!important]"
      custom-color="var(--theme-color-1)"
      block
      :disabled="!canSubmit"
      :loading="form.loading"
      @tap="submitStep"
    >
      {{ form.step === 3 ? $t('确认重置') : $t('下一步') }}
    </nut-button>

    <umy-slider-captcha
      v-if="mConfig.showPuzzleCaptchaKey"
      :modelValue="showCaptcha"
      @update:modelValue="updateCaptchaVisible"
      @success="onSliderSuccess"
      v-model:ID="form.PuzzleCaptchaKey"
    />
  </view>
</template>

<script setup lang="ts">
import Captaha from './captaha.vue';
import UmyPassword from '@/components/umy-password.vue';
// @ts-ignore Vue SFC default export is provided by Vite
import UmySliderCaptcha from '@/components/umy-sliderCaptcha.vue';
import useForgotPassword from './forgot';

const emit = defineEmits<{
  (e: 'back'): void;
  (e: 'success'): void;
}>();
const { canSubmit, form, mConfig, onSliderSuccess, password, showCaptcha, submitStep } = useForgotPassword(() => {
  emit('success');
});

function updateCaptchaVisible(value: boolean) {
  showCaptcha.value = value;
}
</script>

<style scoped lang="scss">
.forgot-wrap {
  :deep(.nut-button) {
    border-radius: 9999rpx;
  }
}
</style>
