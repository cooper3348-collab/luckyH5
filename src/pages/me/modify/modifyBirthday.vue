<template>
  <view class="modify-birthday-page">
    <view class="input-section">
      <text class="birthday-label">{{ $t('生日') }}</text>
      <uni-datetime-picker type="date" v-model="newBirthday" :clear-icon="false" :placeholder="$t('请选择生日')" :end="today" />
      <div class="pt-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
        <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID"/>
      </div>
      <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha"
                          @success="startSet" v-model:ID="loginData.PuzzleCaptchaKey" />
    </view>
    <button class="save-button" @tap="saveBirthday">{{ isSet ? $t('设置') : $t('修改') }}</button>
  </view>
</template>

<script setup lang="ts">
import {inject, reactive, ref} from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { setUserInfo } from '@/api/user';
import { t } from '@/i18n';
import type { Ref } from 'vue';
import {useConfig} from "@/store";
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";
const newBirthday = ref('');
const isSet = ref(true);
const today = ref(new Date().toISOString().split('T')[0]);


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
  Birthday: "",
});
const mConfig=useConfig();

onLoad((options) => {
  const val = options && options.birthday ? decodeURIComponent(options.birthday) : '';
  newBirthday.value = val;
  isSet.value = !val;
  const title = inject('menuTitle') as Ref<string>;
  title.value = isSet.value ? t('设置生日') : t('修改生日');
});

const saveBirthday = async () => {
  if (!newBirthday.value) {
    uni.showToast({ title: t('请选择生日'), icon: 'none' });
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
  loginData.Birthday=newBirthday.value;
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
.modify-birthday-page {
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
    .birthday-label {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 10rpx;
    }
    .birthday-input {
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
