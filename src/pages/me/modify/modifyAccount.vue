<template>
  <view class="modify-account-page">
    <view class="form-section">
      <view class="input-group">
        <text class="label pb-[20rpx]">{{ t('新登录账号') }}</text>
        <uni-easyinput v-model="loginData.LoginAccount" type="text" :placeholder="t('请输入新登录账号')" :clearable="true"
          autocomplete="off" />
      </view>
      <view class="input-group">
        <text class="label pb-[20rpx]">{{ t('当前登录密码') }}</text>
        <umy-password :placeholder="t('请输入登录密码')" v-model="loginData.Password" />
      </view>
      <div class="py-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
        <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID" />
      </div>
      <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha" class="mb-[20rpx]"
        @success="startSet" v-model:ID="loginData.PuzzleCaptchaKey" />
    </view>

    <button class="submit-button" @tap="submit">{{ t('提交') }}</button>
  </view>
</template>

<script setup lang="ts">
import { ref, inject, reactive, type Ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { changeLoginAccount, type IClickPoint } from '@/api/user';
import { t } from '@/i18n';
import { useConfig, useUser } from '@/store';
import UmyPassword from '@/components/umy-password.vue';
import UmySliderCaptcha from '@/components/umy-sliderCaptcha.vue';
import { applyCaptcha } from '@/utils/captcha';
import Captaha from '@/pages/view/sign/captaha.vue';

const mUser = useUser();
const mConfig = useConfig();
const showCaptcha = ref(false);
function updateShowCaptcha(value: boolean) {
  showCaptcha.value = value;
}

const loginData = reactive({
  LoginAccount: '',
  Password: '',
  ID: '',
  Answer: '',
  PuzzleCaptchaKey: '',
  ClickCaptchaKey: '',
  ClickPoints: [] as IClickPoint[],
  X: 0,
  Y: 0
});

onLoad(() => {
  const title = inject('menuTitle') as Ref<string>;
  title.value = t('修改账号');
});

function submit() {
  if (!loginData.LoginAccount) {
    uni.showToast({ title: t('请输入新登录账号'), icon: 'none' });
    return;
  }
  if (!loginData.Password) {
    uni.showToast({ title: t('请输入密码'), icon: 'none' });
    return;
  }
  if (mConfig.showPuzzleCaptchaKey) {
    showCaptcha.value = true;
  } else {
    goSet();
  }
}

function startSet(data: { x?: number; y?: number; points?: IClickPoint[] }) {
  applyCaptcha(loginData, data);
  loginData.ID = '';
  goSet();
}

async function goSet() {
  uni.showLoading({ title: t('修改中...') });
  let res;
  try {
    res = await changeLoginAccount({ ...loginData });
  } finally {
    uni.hideLoading();
  }
  if (res?.status?.Code === 'ES_1000') {
    loginData.Password = '';
    await mUser.apiUser(false);
    uni.showToast({ title: t('修改成功'), icon: 'success', duration: 1500 });
    setTimeout(() => uni.navigateBack(), 800);
    return;
  }
  loginData.ID = '';
  if (res?.status?.Code === 'ES_1006') {
    loginData.PuzzleCaptchaKey = '';
    return;
  }
  uni.showToast({ title: res?.status?.Msg || t('修改失败'), icon: 'none' });
  if (loginData.PuzzleCaptchaKey != '') {
    showCaptcha.value = false;
  }
}
</script>

<style lang="scss" scoped>
.modify-account-page {
  background-color: #f5f5f5;
  min-height: var(--view-def-h);
  padding-top: 20rpx;

  .form-section {
    background-color: #ffffff;
    margin: 0 26rpx;
    border-radius: 16rpx;
    padding: 0 30rpx;
    box-sizing: border-box;

    .input-group {
      display: flex;
      flex-direction: column;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #eee;

      .label {
        font-size: 28rpx;
        color: #333;
      }
    }
  }

  .submit-button {
    width: calc(100% - 52rpx);
    height: 78rpx;
    background-color: var(--theme-color, #0c186c);
    color: #ffffff;
    font-size: 32rpx;
    border-radius: 8rpx;
    margin: 40rpx auto;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}
</style>
