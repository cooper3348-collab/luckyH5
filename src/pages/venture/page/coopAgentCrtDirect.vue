<template>
  <!-- 注册弹框 -->
  <nut-popup v-model:visible="localVisible" position="center" round :close-on-click-overlay="false"
    :style="{ '--nutui-popup-content-background-color': '#f4f6fa' }" pop-class="zhishukaihui-popup !rounded-[12rpx]">
    <view class="popup-content zhishukaihui-popup">
      <view class="popup-header">
        <view class="text-[#494d60] fz-19 text-c">{{ $t('新增直属下级') }}</view>
        <nut-icon name="close" size="14" @tap="$emit('close')" class="close-icon"></nut-icon>
      </view>

      <!-- 注册表单 -->
      <view class="register-form">
        <!-- 账号输入 -->
        <view class="form-item">
          <!-- <label for="Account">账号</label> -->
          <nut-input v-model="formData.Account" :placeholder="t('请输入账号')" clearable id="Account" :border="false"
            placeholder-style="color:#d7deeb" class="custom-input itemBg">
            <template #left>
              <uni-icons type="person" size="32rpx" style="margin:0;" />
            </template>
          </nut-input>
          <view class="error-msg" v-if="errors.Account">{{ errors.Account }}</view>
        </view>

        <!-- 密码输入 -->
        <view class="form-item">
          <!-- <view for="Password">密码</view> -->
          <nut-input v-model="formData.Password" :placeholder="t('请输入密码')" placeholder-style="color:#d7deeb"
            :type="formData.showPassword ? 'text' : 'password'" clearable id="Password" :border="false"
            class="custom-input">
            <template #left>
              <uni-icons type="locked" size="32rpx" style="margin:0;" />
            </template>
            <template #right>
              <uni-icons v-if="!formData.showPassword" @tap="formData.showPassword = true" type="eye" size="32rpx"
                style="margin:0;color: #333" />
              <uni-icons v-else @tap="formData.showPassword = false" type="eye-slash" size="32rpx"
                style="margin:0;color: #333" />
            </template>
          </nut-input>
          <view class="error-msg" v-if="errors.Password">{{ errors.Password }}</view>
        </view>

        <!-- 确认密码输入 -->
        <view class="form-item">
          <!-- <view for="ConfirmPassword">确认密码</view> -->
          <nut-input v-model="formData.ConfirmPassword" :placeholder="t('再次输入密码')" placeholder-style="color:#d7deeb"
            :type="formData.showConfirmPassword ? 'text' : 'password'" clearable id="ConfirmPassword" :border="false"
            class="custom-input">
            <template #left>
              <uni-icons type="locked" size="32rpx" style="margin:0;" />
            </template>
            <template #right>
              <uni-icons v-if="!formData.showConfirmPassword" @tap="formData.showConfirmPassword = true" type="eye"
                size="32rpx" style="margin:0;color: #333" />
              <uni-icons v-else @tap="formData.showConfirmPassword = false" type="eye-slash" size="32rpx"
                style="margin:0;color: #333" />
            </template>
          </nut-input>
          <view class="error-msg" v-if="errors.ConfirmPassword">{{ errors.ConfirmPassword }}</view>
        </view>

        <!-- 方案选择：仅无限代模式展示，普通合营模式只有单一默认方案，无需选择 -->
        <view class="form-item" v-if="isInfiniteMode">
          <view class="promo-select-box" @tap="showPromoPicker = true">
            <text class="promo-label">{{ t('方案') }}</text>
            <view class="promo-value-wrap">
              <text class="promo-value">{{ currentPromoName }}</text>
              <nut-icon name="triangle-down" size="20rpx" custom-color="#999" />
            </view>
          </view>
        </view>

        <view class="form-item" v-if="!mConfig.showPuzzleCaptchaKey">
          <captaha v-model:Answer="formData.Answer" v-model:ID="formData.ID" />
          <view class="error-msg" v-if="errors.Answer">{{ errors.Answer }}</view>
        </view>
        <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="(v) => showCaptcha = v"
          @success="goRegister" v-model:ID="formData.PuzzleCaptchaKey" />

        <!-- 注册按钮 -->
        <nut-button type="primary" size="large"
          :disabled="formData.Account == '' || formData.Password == '' || formData.ConfirmPassword == ''"
          :loading="loading" @tap="startRegister" class="submit-btn !rounded-[82rpx]">
          {{ t('注册账号') }}
        </nut-button>

        <!-- 底部链接 -->
        <!-- <view class="form-footer">
            已有账号？
            <span class="login-link" @click="switchToLogin">立即登录</span>
          </view> -->
      </view>
    </view>
  </nut-popup>

  <!-- 方案选择弹窗：仅无限代模式使用 -->
  <nut-popup v-if="isInfiniteMode" v-model:visible="showPromoPicker" position="bottom" round
    pop-class="!bg-[white] rounded-[20rpx_20rpx_0_0] !p-[0] ">
    <view class="promo-picker-header">
      <text class="fz-16 text-[#494d60]">{{ t('选择方案') }}</text>
      <nut-icon name="close" size="14" @tap="showPromoPicker = false" class="close-icon" />
    </view>
    <view class="promo-picker-list">
      <view v-for="item in promoList" :key="item.Id" class="promo-picker-item"
        :class="{ active: item.Id === formData.PromoId }" @tap="selectPromo(item)">
        <text>{{ item.Name }}</text>
        <nut-icon v-if="item.Id === formData.PromoId" name="Check" custom-color="var(--theme-color)" size="18" />
      </view>
    </view>
  </nut-popup>
</template>

<script setup lang="ts">
import { ref, watch, reactive, onMounted, nextTick, computed, inject, type Ref } from 'vue';
import { t } from '@/i18n';
import captaha from '@/pages/view/sign/captaha.vue'
import { coopCCreateDirectSubUser, coopRebatePromoSimpleListApi, type ICoopRebatePromoSimpleItem, type ICoopRebatePromoCfg } from '@/api/venture'
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import { useConfig } from "@/store";

// 弹框显示状态

const props = defineProps<{
  visible: boolean;
}>();

const mConfig = useConfig()
const showCaptcha = ref(false)
const emit = defineEmits(['close']);

// 使用本地变量
const localVisible = ref(props.visible);

// 监听props变化，更新本地变量
watch(() => props.visible, (newVal) => {
  resetForm()
  localVisible.value = newVal;
  if (isInfiniteMode.value) {
    fetchPromoList();
  }
});


// 表单数据
const formData = reactive({
  Account: '',
  Password: '',
  showPassword: false,
  ConfirmPassword: '',
  showConfirmPassword: false,
  Answer: '',
  PuzzleCaptchaKey: "",
  X: 0,
  Y: 0,
  ID: '',
  PromoId: '' as number | string
});

// 仅无限代模式（多方案）才需要选择方案，普通合营模式只有单一默认方案，不需要请求/选择
const promoCfg = inject<Ref<ICoopRebatePromoCfg>>('promoCfg');
const isInfiniteMode = computed(() => promoCfg?.value?.InfiniteMode === 1);

// 推广方案列表
const promoList = ref<ICoopRebatePromoSimpleItem[]>([]);
const showPromoPicker = ref(false);
const currentPromoName = computed(() => {
  const item = promoList.value.find(p => p.Id === formData.PromoId);
  return item ? item.Name : t('请选择方案');
});
function defaultPromoId() {
  return promoList.value[0]?.Id ?? '';
}
function fetchPromoList() {

  coopRebatePromoSimpleListApi().then(res => {
    promoList.value = res.data.List;
    if (!promoList.value.find(p => p.Id === formData.PromoId)) {
      formData.PromoId = defaultPromoId();
    }
  });
}
function selectPromo(item: ICoopRebatePromoSimpleItem) {
  formData.PromoId = item.Id;
  showPromoPicker.value = false;
}



// 表单验证错误信息
const errors = reactive({
  Account: '',
  Password: '',
  ConfirmPassword: '',
  Answer: ''
});

// 加载状态
const loading = ref(false);

// // 显示注册弹框
// const showRegisterPopup = () => {
//   // 重置表单
//   resetForm();
//   visible.value = true;
// };
const startRegister = () => {
  if (mConfig.showPuzzleCaptchaKey) {
    showCaptcha.value = true
  } else {
    handleRegister()
  }
}
const goRegister = (data) => {
  applyCaptcha(formData, data)
  handleRegister()
}
// 重置表单
const resetForm = () => {
  formData.Account = '';
  formData.Password = '';
  formData.showPassword = false;
  formData.ConfirmPassword = '';
  formData.showConfirmPassword = false;
  formData.Answer = '';
  formData.ID = '';
  formData.PuzzleCaptchaKey = '';
  formData.PromoId = defaultPromoId();

  errors.Account = '';
  errors.Password = '';
  errors.ConfirmPassword = '';
  errors.Answer = '';
};

// 表单验证
const validateForm = () => {
  let isValid = true;

  // 验证账号
  if (!formData.Account.trim()) {
    errors.Account = t('请输入账号');
    isValid = false;
  }
  // else if (!/^[\w.-]+@[\w.-]+\.\w+$|^1[3-9]\d{9}$/.test(formData.Account)) {
  //   errors.Account = '请输入有效的手机号或邮箱';
  //   isValid = false;
  // }
  else {
    errors.Account = '';
  }

  // 验证密码
  if (!formData.Password) {
    errors.Password = t('请输入密码');
    isValid = false;
  } else if (formData.Password.length < 4 || formData.Password.length > 20) {
    errors.Password = t('密码长度为4-20位字符');
    isValid = false;
  } else {
    errors.Password = '';
  }

  // 验证确认密码
  if (!formData.ConfirmPassword) {
    errors.ConfirmPassword = t('请再次输入密码');
    isValid = false;
  } else if (formData.Password !== formData.ConfirmPassword) {
    errors.ConfirmPassword = t('两次输入的密码不一致');
    isValid = false;
  } else {
    errors.ConfirmPassword = '';
  }

  if (!mConfig.showPuzzleCaptchaKey) {
    // 验证验证码
    if (!formData.Answer) {
      errors.Answer = '请输入验证码';
      isValid = false;
    } else {
      errors.Answer = '';
    }
  }
  return isValid;
};

// 处理注册
const handleRegister = () => {
  if (!validateForm()) {
    return;
  }

  loading.value = true;

  let data = JSON.parse(JSON.stringify(formData))
  delete data.showConfirmPassword
  delete data.showPassword
  if (!isInfiniteMode.value) {
    delete data.PromoId
  }
  coopCCreateDirectSubUser(data).then(res => {

    loading.value = false;
    if (res.status.Code == 'ES_1000') {
      // 注册成功
      uni.showToast({
        icon: 'none',
        //   position: "top",
        title: t('注册成功！')
      });
      showCaptcha.value = false
      // showToast.success('注册成功！');
      // 关闭弹框
      // visible.value = false;
      emit('close')
    } else {
      uni.showToast({
        title: res.status.Msg,
        icon: "none",
        duration: 2000,
      })
      if (res.status.Code === 'ES_1006') {
        if (formData.PuzzleCaptchaKey != '') {
          formData.PuzzleCaptchaKey = ''
        } else {
          formData.ID = '';
        }
      } else {
        if (formData.PuzzleCaptchaKey != '') {
          showCaptcha.value = false
        } else {
          formData.ID = '';
        }
      }
    }
  })

};

// 切换到登录
// const switchToLogin = () => {
//   showToast.text('切换到登录功能');
//   // 在实际项目中，这里可以跳转到登录页面或切换弹框
//   visible.value = false;
// };
</script>

<style lang="scss">
.zhishukaihui-popup {


  .custom-input {
    .nut-input__clear-icon {
      margin: 0;
    }
  }
}
</style>
<style scoped>
.register-page {
  /* min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  display: flex;
  align-items: center;
  justify-content: center; */
}

.page-content {
  text-align: center;
  padding: 20px;
}

.page-content h1 {
  color: #333;
  margin-bottom: 16px;
  font-size: 28px;
}

.page-content p {
  color: #666;
  margin-bottom: 40px;
  font-size: 16px;
}

.register-btn {
  width: 200px;
  border-radius: 25px;
  font-weight: bold;
}

/* 弹框样式 */
.register-popup {
  --nutui-popup-content-border-radius: 16px;
}

.popup-content {
  width: 90vw;
  max-width: 400px;
  padding: 0;
  background: #F5F6FA;
  border-radius: 12rpx;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
}

.popup-header {
  position: relative;
  padding: 24px 24px 10px;
  border-bottom: 1px solid #f0f0f0;
}

.popup-header h2 {
  margin: 0;
  text-align: center;
  color: #333;
  font-size: 22px;
}

.close-icon {
  position: absolute;
  top: 20px;
  right: 24px;
  color: #999;
  cursor: pointer;
}

.close-icon:hover {
  color: #333;
}

/* 表单样式 */
.register-form {
  padding: 24px;
}

.form-item {
  margin-bottom: 24px;
}

.form-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
  font-size: 15px;
}

.custom-input {
  box-shadow: 0 12rpx 32rpx 0 rgba(216, 226, 250, 0.38);
  background-color: #fff;
  border-radius: 82rpx;
  padding: 29rpx 32rpx;

}

.custom-input:focus-within {
  border-color: #1989fa;
  background-color: #fff;
}

.promo-select-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #d7deeb;
  border-radius: 82rpx;
  padding: 20rpx 16rpx;
  background-color: #fff;
}

.promo-label {
  font-size: 28rpx !important;
  color: #333;
}

.promo-value-wrap {
  display: flex;
  align-items: center;
}

.promo-value {
  font-size: 28rpx !important;
  color: #999;
  margin-right: 10rpx;
}

.promo-picker-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 24px 10px;
  border-bottom: 1px solid #f0f0f0;
}

.promo-picker-header .close-icon {
  position: absolute;
  top: 20px;
  right: 24px;
  color: #999;
}

.promo-picker-list {
  padding: 10px 24px 30px;
  max-height: 60vh;
  overflow-y: auto;
}

.promo-picker-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 0;
  font-size: 28rpx;
  color: #333;
  border-bottom: 2rpx solid #f5f6fa;
}

.promo-picker-item.active {
  color: var(--theme-color, #0c186c);
  font-weight: 500;
}

.error-msg {
  color: #ff4d4f;
  font-size: 12px;
  margin-top: 4px;
  min-height: 18px;
}

.submit-btn {
  width: 100%;
  border-radius: 8px;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  margin-top: 10px;
  /* background: linear-gradient(to right, #1989fa, #0e6dd8); */
  background-color: var(--theme-color, #0c186c) !important;
  border: none;
  color: #fff;
}

.form-footer {
  text-align: center;
  margin-top: 24px;
  color: #666;
  font-size: 14px;
}

.login-link {
  color: #1989fa;
  margin-left: 6px;
  cursor: pointer;
  font-weight: 500;
}

.login-link:hover {
  text-decoration: underline;
}

/* 响应式调整 */
@media (max-width: 480px) {
  .popup-content {
    width: 85vw;
  }

  .register-form {
    padding: 20px;
  }

  .popup-header {
    padding: 20px 20px 10px;
  }

  .close-icon {
    top: 20px;
    right: 20px;
  }
}

.itemBg {
  box-shadow: 0 12rpx 32rpx 0 rgba(216, 226, 250, 0.38);
  background-color: #fff;
}

:deep(.nut-popup) {
  --nut-white: white;
}
</style>
