<template>
  <view class="modify-nickname-page">
    <view class="input-section">
      <text class="nickname-label">{{ $t('昵称') }}</text>
      <input type="text" class="nickname-input" v-model="newNickname" :placeholder="isSet ? $t('请输入昵称') : $t('请输入新昵称')" maxlength="20" />
      <div class="pt-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
        <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID"/>
      </div>
      <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha"
                          @success="startSet" v-model:ID="loginData.PuzzleCaptchaKey" />
    </view>
    <button class="save-button" @tap="saveNickname">{{ isSet ? $t('设置') : $t('修改') }}</button>
  </view>
</template>

<script setup lang="ts">
import {inject, reactive, type Ref, ref} from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { setUserInfo } from '@/api/user';
import { t } from '@/i18n';
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";
import {useConfig} from "@/store";
const newNickname = ref('');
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
  NickName: "",
});
const mConfig=useConfig();

onLoad((options) => {
  const val = options && options.nickname ? decodeURIComponent(options.nickname) : '';
  newNickname.value = val;
  isSet.value = !val; // 没有值为设置，有值为修改
  const title = inject('menuTitle') as Ref<string>;
  title.value = isSet.value ? t('设置昵称') : t('修改昵称');
});

// uni.setNavigationBarTitle({
//   title: t('修改昵称')
// });

const clearNickname = () => {
  newNickname.value = '';
};

const saveNickname = async () => {
  if (!newNickname.value) {
    uni.showToast({ title: t('请输入昵称'), icon: 'none' });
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
  loginData.NickName=newNickname.value;
  const res = await setUserInfo(loginData);
  uni.hideLoading();
  if (res?.status?.Code === 'ES_1000') {
    uni.showToast({title: isSet.value ? t('设置成功') : t('修改成功'), icon: 'success', duration: 1500});
    setTimeout(() => uni.navigateBack(), 800);
  }else if (res?.status?.Code === 'ES_1004') {
    uni.showToast({title: res?.status?.Msg, icon: 'success'});
    setTimeout(() => uni.navigateBack(), 800);
  }else  if(res.status.Code === 'ES_1006'){
    if(loginData.PuzzleCaptchaKey!=''){
      loginData.PuzzleCaptchaKey = ''
    }else{
      loginData.ID = '';
    }
    return
  } else {
    uni.showToast({ title: res?.status?.Msg || t(isSet.value ? '<t=设置失败' : '<t=修改失败'), icon: 'none' });
  }
  if(loginData.PuzzleCaptchaKey!=''){
    showCaptcha.value = false
  }else{
    loginData.ID = '';
  }
}
</script>

<style lang="scss" scoped>
.modify-nickname-page {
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
    position: relative;

    .nickname-label {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 10rpx;
    }

    .nickname-input {
      flex: 1;
      height: 80rpx;
      font-size: 24rpx;
      color: #333;
      border-bottom: 1rpx solid #eee;
      padding-bottom: 10rpx;
    }

    .clear-icon {
      font-size: 36rpx;
      color: #999;
      padding: 10rpx;
      position: absolute;
      right: 30rpx;
      top: 65rpx;
    }
  }

  .save-button {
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
