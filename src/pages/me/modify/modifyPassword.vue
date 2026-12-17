<template>
  <view class="modify-password-page">
    <!-- Tab 切换 -->
    <view class="password-tabs" v-if="false">
      <view class="tab-item" :class="{ active: activeTab === 'login' }" @tap="activeTab = 'login'"> {{ $t('登录密码') }}
      </view>
      <view class="tab-item" :class="{ active: activeTab === 'withdraw' }" @tap="activeTab = 'withdraw'"> {{ $t('提款密码')
        }} </view>
    </view>

    <!-- 表单内容 -->
    <view class="form-section">
      <!-- 当前登录密码 -->
      <view class="input-group" v-if="activeTab == 'login'">
        <text class="label pb-[20rpx]">{{ t('当前登录密码') }}</text>
        <umy-password :placeholder="$t('请输入登录密码')" v-model="currentPassword" />
      </view>
      <view class="input-group" v-else-if="hasPwd">
        <text class="label pb-[20rpx]">{{ t('当前提现密码') }}</text>
        <umy-password :placeholder="$t('请输入提现密码')" v-model="currentPassword" :isDisableClick="true"
          @disableClick="showPasswordInput = true" />
      </view>
      <!-- 新密码 -->
      <view class="input-group">
        <text class="label">{{ hasPwd ? $t('新密码') : $t('密码') }}</text>
        <div class="pt-[20rpx]">
          <umy-password ref="password" :placeholder="placeholder" v-model="newPassword" show-tips :tips="tips"
            class="password-input" v-if="activeTab === 'login'" />
          <template v-else>
            <umy-password ref="password" :isPayPassWord="true" :placeholder="placeholder" v-model="newPassword"
              show-tips :tips="payTips" class="password-input" v-if="payTips" :isDisableClick="true"
              @disableClick="showPasswordInput1 = true" />
            <umy-password :placeholder="placeholder" v-model="newPassword" class="password-input" v-else
              :isDisableClick="true" @disableClick="showPasswordInput1 = true" />
          </template>

        </div>
      </view>
      <view class="input-group">
        <text class="label">{{ $t('确认密码') }}</text>
        <div class="pt-[20rpx]">
          <umy-password :placeholder="$t('请再次输入密码')" v-model="confirmPassword" :repeatModelValue="newPassword"
            class="password-input" :isDisableClick="activeTab !== 'login'" @disableClick="showPasswordInput2 = true" />
        </div>
      </view>
      <div class="py-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
        <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID" />
      </div>
      <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha" class="mb-[20rpx]"
        @success="startSet" v-model:ID="loginData.PuzzleCaptchaKey" />
    </view>

    <!-- 提交按钮 -->
    <button class="submit-button" @tap="submitPassword">{{ $t('提交') }}</button>
    <UmyPayPassWord v-if="showPasswordInput" :visible="showPasswordInput" :rechargeAmount="''" :rechargeDesc="''"
      :rechargeTitle="t('请输入当前提现密码')" :password-length="6" @confirm="handlePasswordComplete"
      @close="showPasswordInput = false" />
    <UmyPayPassWord v-if="showPasswordInput1" :visible="showPasswordInput1" :rechargeAmount="''" :rechargeDesc="''"
      :rechargeTitle="t('请输入新的提现密码')" :password-length="6" @confirm="handlePasswordComplete1"
      @close="showPasswordInput1 = false" />
    <UmyPayPassWord v-if="showPasswordInput2" :visible="showPasswordInput2" :rechargeAmount="''" :rechargeDesc="''"
      :rechargeTitle="t('请确认提现密码')" :password-length="6" @confirm="handlePasswordComplete2"
      @close="showPasswordInput2 = false" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, inject, type Ref, watch, nextTick, reactive } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { changePassword, login, pwdCfg, setWithdrawPassword, changeWithdrawPassword } from '@/api/user';
import { t } from '@/i18n';
import { useConfig, useUser } from "@/store";
import UmyPassword from "@/components/umy-password.vue";
import UmyPayPassWord from "@/components/umy-payPassWord.vue";
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";

const activeTab = ref('login'); // 默认选中登录密码
const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const showPasswordInput = ref(false);
const showPasswordInput1 = ref(false);
const showPasswordInput2 = ref(false);
const placeholder = ref('')
const password = ref(null);
const mUser = useUser()
const passPlaceholder = ref('')
const payPlaceholder = ref('')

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
  OldPass: "",
  NewPass: "",
  OldWithdrawPass: "",
  WithdrawPass: "",
});
const mConfig = useConfig();

watch(() => activeTab.value, () => {
  if (activeTab.value == 'login') {
    placeholder.value = passPlaceholder.value
  } else {
    placeholder.value = payPlaceholder.value
  }
  // console.log(activeTab.value,placeholder.value)
})


// 是否有提现密码
const hasPwd = ref(true)


const tips = ref()
const payTips = ref()
onLoad((options) => {
  if (options && options.type) {
    activeTab.value = options.type;
  }
  if (activeTab.value == 'login') {
    pwdCfg({ Typ: 1 }).then((res) => {
      tips.value = res;
      const tipsList = ['<t=密码长度应为{minLength}到{maxLength}位', '<t=包含大小写', '<t=包含数字', '<t=包含特殊字符', '<t=包含字母'];
      const tipsData = []
      if (res.CharNum > 0) {
        tipsData.push(t(tipsList[0], { minLength: res.CharNum, maxLength: 20 }));
      }


      if (res.LcFlag) {
        tipsData.push(t(tipsList[4]));
      } else if (res.LetterFlag) {
        tipsData.push(t(tipsList[1]));
      }

      if (res.NumFlag) {
        tipsData.push(t(tipsList[2]));
      }

      if (res.SpecialLetterFlag) {
        tipsData.push(t(tipsList[3]));
      }
      passPlaceholder.value = tipsData.join(",")
      if (activeTab.value == 'login') {
        placeholder.value = passPlaceholder.value
      }
    });
  } else {
    hasPwd.value = options?.hasPwd && options.hasPwd == 1
    pwdCfg({ Typ: 2 }).then((res) => {
      if (res.Limit == 2) {
        payTips.value = res;
        const tipsList = ['<t=6位纯数字'];
        const tipsData = []
        tipsData.push(t(tipsList[0]));
        payPlaceholder.value = tipsData.join(",")

      } else {
        payPlaceholder.value = t('请输入提现密码')
      }
      if (activeTab.value == 'withdraw') {
        placeholder.value = payPlaceholder.value
      }
    });
  }


  const title = inject('menuTitle') as Ref<string>;
  title.value = activeTab.value == 'withdraw' ? (hasPwd.value ? t('修改提现密码') : t('设置提现密码')) : t('修改登录密码');
});

function handlePasswordComplete(password: string) {
  currentPassword.value = password;
  showPasswordInput.value = false;
}
function handlePasswordComplete1(password: string) {
  newPassword.value = password;
  showPasswordInput1.value = false;
}
function handlePasswordComplete2(password: string) {
  confirmPassword.value = password;
  showPasswordInput2.value = false;
}
const submitPassword = async () => {
  if ((!currentPassword.value || !newPassword.value || !confirmPassword.value) && hasPwd.value) {
    uni.showToast({ title: t('请填写完整信息'), icon: 'none' });
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    uni.showToast({ title: t('两次输入的新密码不一致'), icon: 'none' });
    return;
  }
  if (password.value) {
    // console.log(password)
    const tips = password.value?.evaluate?.tipsData;
    let errMsg: any;
    tips.forEach((item: any) => {
      if (!item.bool && !errMsg) {
        errMsg = item
      }
    })
    if (errMsg) {
      if (activeTab.value === 'login') {
        uni.showToast({ title: (errMsg.nums ? '' : t('密码需')) + t(errMsg.msg, errMsg.nums), icon: 'none' });
      } else {
        uni.showToast({ title: t(errMsg.msg), icon: 'none' });
      }

      return
    }
  }
  if (mConfig.showPuzzleCaptchaKey) {
    showCaptcha.value = true
  } else {
    goSet()
  }

};
function startSet(data: { x: number; y: number }) {
  applyCaptcha(loginData, data)
  loginData.ID = ''
  goSet()
}
async function goSet() {
  uni.showLoading({ title: activeTab.value === 'login' ? t('修改中...') : t('修改中...') });
  let res;
  if (activeTab.value === 'login') {
    loginData.OldPass = currentPassword.value;
    loginData.NewPass = newPassword.value;
    res = await changePassword(loginData);
  } else {
    if (hasPwd.value) {
      loginData.OldWithdrawPass = currentPassword.value;
      loginData.WithdrawPass = newPassword.value;
      res = await changeWithdrawPassword(loginData);
    } else {
      loginData.WithdrawPass = newPassword.value;
      res = await setWithdrawPassword(loginData);
    }

  }
  uni.hideLoading();
  if (res?.status?.Code === 'ES_1000') {
    uni.showToast({ title: hasPwd.value ? t('密码修改成功') : t('密码设置成功'), icon: 'success', duration: 1500 });
    currentPassword.value = ""
    newPassword.value = ""
    if (activeTab.value !== 'login') {
      mUser.apiRechargeInfo()
    }
    setTimeout(() => {
      if (activeTab.value === 'login') {
        uni.showModal({
          title: t('提示'),
          content: t('登录密码修改成功，请重新登录！'),
          showCancel: false,
          confirmText: t('确认'),
          success: () => {
            mUser.logout()
            uni.reLaunch({ url: '/pages/view/index' });

            setTimeout(() => {
              nextTick(() => {
                mUser.popupSign('in')
              })
            }, 500)
          }
        });
      } else {
        uni.navigateBack()
      }
    }, 800);
  } else {
    loginData.ID = '';
    if (res.status.Code === 'ES_1006') {
      if (loginData.PuzzleCaptchaKey != '') {
        loginData.PuzzleCaptchaKey = ''
      } else {
        loginData.ID = '';
      }
      return
    } else {
      uni.showToast({ title: res?.status?.Msg || (hasPwd.value ? t('修改失败') : t('设置失败')), icon: 'none' });
      if (loginData.PuzzleCaptchaKey != '') {
        showCaptcha.value = false
      } else {
        loginData.ID = '';
      }
    }

  }
}
</script>

<style lang="scss" scoped>
.modify-password-page {
  background-color: #f5f5f5;
  min-height: var(--view-def-h);
  padding-top: 20rpx; // 页面顶部内边距

  .password-tabs {
    display: flex;
    background-color: #ffffff;
    margin: 0 20rpx 20rpx; // 左右边距和底部外边距
    border-radius: 16rpx;
    padding: 10rpx; // 内部整体内边距
    box-sizing: border-box;

    .tab-item {
      flex: 1;
      text-align: center;
      padding: 24rpx 0; // 调整垂直内边距
      font-size: 30rpx;
      color: #666;
      border-radius: 12rpx;
      transition: all 0.2s ease;

      &.active {
        background-color: transparent;
        color: #333;
        font-weight: bold;

        &::after {
          content: '';
          position: absolute;
          bottom: 2rpx; // 微调下划线位置
          left: 50%;
          transform: translateX(-50%);
          width: 60rpx;
          height: 6rpx;
          background-color: var(--theme-color, #0c186c);
          border-radius: 3rpx;
        }
      }

      position: relative;
    }
  }

  .form-section {
    background-color: #ffffff;
    margin: 0 26rpx;
    border-radius: 16rpx;
    padding: 0 30rpx;
    box-sizing: border-box;

    .input-group {
      display: flex;
      flex-direction: column;
      padding: 24rpx 0; // 再次微调垂直间距
      border-bottom: 1rpx solid #eee;

      &:last-child {
        border-bottom: none;
      }

      .label {
        font-size: 28rpx;
        color: #333;
        margin-bottom: 6rpx; // 再次微调标签与输入框的间距
      }

      .input-container {
        display: flex;
        align-items: center;
        position: relative;

        .password-input {
          flex: 1;
          height: 50rpx;
          font-size: 24rpx;
          color: #333;
          padding-right: 60rpx;

          &::placeholder {
            color: #898c99;
          }
        }

        .eye-icon {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          padding: 10rpx;
          color: #c0c0c0; // 再次微调眼睛图标颜色
        }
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
