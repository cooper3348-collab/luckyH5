<template>
  <view class="modify-name-page">
    <view class="input-section">
      <text class="name-label">{{ $t('姓名') }}</text>
      <input type="text" class="name-input" v-model="newName" :placeholder="isSet ? $t('请输入姓名') : $t('请输入新姓名')" maxlength="20" />
      <div class="pt-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
        <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID"/>
      </div>
      <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha"
                          @success="startSet" v-model:ID="loginData.PuzzleCaptchaKey" />
    </view>

    <button class="save-button" @tap="saveName">{{ isSet ? $t('设置') : $t('修改') }}</button>
  </view>
</template>

<script setup lang="ts">
import {ref, inject, reactive} from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { setUserInfo } from '@/api/user';
import { t } from '@/i18n';
import type { Ref } from 'vue';
import {useConfig, useUser} from "@/store";
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";
const newName = ref('');
const isSet = ref(true);
const mUser=useUser()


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
  Name: "",
});
const mConfig=useConfig();
onLoad((options) => {
  const val = options && options.username ? decodeURIComponent(options.username) : '';
  newName.value = val;
  isSet.value = !val;
  const title = inject('menuTitle') as Ref<string>;
  title.value = isSet.value ? t('设置姓名') : t('修改姓名');
});

const saveName = async () => {
  if (!newName.value) {
    uni.showToast({ title: t('请输入姓名'), icon: 'none' });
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
async function goSet(){
  uni.showLoading({ title: isSet.value ? t('设置中...') : t('修改中...') });
  loginData.Name=newName.value;
  const res = await setUserInfo(loginData);
  uni.hideLoading();
  if (res?.status?.Code === 'ES_1000') {
    uni.showToast({ title: isSet.value ? t('设置成功') : t('修改成功'), icon: 'success', duration: 1500 });
    mUser.apiUser()
    mUser.apiRechargeInfo()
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
.modify-name-page {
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
    .name-label {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 10rpx;
    }
    .name-input {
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
