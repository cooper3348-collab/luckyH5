<template>
  <view class="modify-email-page">
    <view class="input-section">
      <text class="email-label">{{ $t('邮箱') }}</text>
      <input type="text" class="email-input" v-model="newEmail" :placeholder="isSet ? $t('请输入邮箱') : $t('请输入新邮箱')" maxlength="50" />
      <div class="pt-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
        <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID"/>
      </div>
      <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha"
                          @success="startSet" v-model:ID="loginData.PuzzleCaptchaKey" />
    </view>
    <button class="save-button" @tap="saveEmail">{{ isSet ? $t('设置') : $t('修改') }}</button>
  </view>
</template>

<script setup lang="ts">
import {inject, reactive, type Ref, ref} from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { setUserInfo } from '@/api/user';
import { t } from '@/i18n';
import {useConfig} from "@/store";
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";
const newEmail = ref('');
const isSet = ref(true);

const showCaptcha = ref(false)
function updateShowCaptcha(value: boolean) {
  showCaptcha.value = value
}
const loginData = reactive({
  ID: "",
  PuzzleCaptchaKey: "",
  X: 0,
  Y: 0,
  Answer: "",
  Email: "",
});
const mConfig=useConfig();

onLoad((options) => {
  const val = options && options.email ? decodeURIComponent(options.email) : '';
  newEmail.value = val;
  isSet.value = !val;
  const title = inject('menuTitle') as Ref<string>;
  title.value = isSet.value ? t('设置邮箱') : t('修改邮箱');
});

const saveEmail = async () => {
  if (!newEmail.value) {
    uni.showToast({ title: t('请输入邮箱'), icon: 'none' });
    return;
  }
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(newEmail.value)) {
    uni.showToast({ title: t('邮箱格式不正确'), icon: 'none' });
    return;
  }
  if (mConfig.showPuzzleCaptchaKey) {
    showCaptcha.value = true
  } else {
    goSet()
  }
};
function startSet(data: { x: number; y: number }){
  applyCaptcha(loginData, data)
  loginData.ID = ''
  goSet()
}

const goSet = async () => {
  uni.showLoading({ title: isSet.value ? t('设置中...') : t('修改中...') });
  loginData.Email=newEmail.value;
  const res = await setUserInfo(loginData);
  uni.hideLoading();
  if (res?.status?.Code === 'ES_1000') {
    uni.showToast({ title: isSet.value ? t('设置成功') : t('修改成功'), icon: 'success', duration: 1500 });
    setTimeout(() => uni.navigateBack(), 800);
  }else  if(res.status.Code === 'ES_1006'){
    if(loginData.PuzzleCaptchaKey!=''){
      loginData.PuzzleCaptchaKey = ''
    }else{
      loginData.ID = '';
    }
    return
  } else {
    uni.showToast({ title: res?.status?.Msg || (isSet.value ? t('设置失败') : t('修改失败')), icon: 'none' });
  }
  if(loginData.PuzzleCaptchaKey!=''){
    showCaptcha.value = false
  }else{
    loginData.ID = '';
  }
}
</script>

<style lang="scss" scoped>
.modify-email-page {
  background-color: #f5f5f5;
  min-height: var(--view-def-h);
  padding: 26rpx;
  .input-section {
    background-color: #ffffff;
    border-radius: 16rpx;
    margin-bottom: 40rpx;
    display: flex;
    flex-direction: column;
    padding: 20rpx 30rpx;
    .email-label {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 10rpx;
    }
    .email-input {
      flex: 1;
      height: 80rpx;
      font-size: 24rpx;
      color: #333;
      border-bottom: 1rpx solid #eee;
      padding-bottom: 10rpx;
    }
  }
  .save-button {
    width: calc(100% );
    height: 78rpx;
    background-color: var(--theme-color, #0c186c);
    color: #ffffff;
    font-size: 32rpx;
    border-radius: 8rpx;
    margin: 0 auto;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}
</style>
