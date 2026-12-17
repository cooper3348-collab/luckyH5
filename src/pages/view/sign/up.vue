<template>
  <div class="w-[100%] text-[var(--theme-txt-color-2)]">
    <!-- <h2 class="fz-16">{{ $t("注册") }}</h2> -->
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(1)">
      <uni-easyinput v-model="registerData.Account" type="text" :placeholder="$t('账户名')" :clearable="true" :focus="true" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(2)">
      <umy-password ref="password" :placeholder="$t('设置密码')" v-model="registerData.Password" show-tips :tips="registerData.Tips" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(2)">
      <umy-password :placeholder="$t('确认密码')" v-model="registerData.ConfirmPassword" :repeatModelValue="registerData.Password" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(9)">
      <uni-easyinput :placeholder="$t('推广码')" v-model="registerData.SpreadCode" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(6)">
      <uni-datetime-picker
        type="date"
        :clear-icon="false"
        v-model="registerData.Birthday"
        :placeholder="$t('选择生日')"
        start="1900-1-1"
        :end="new Date().getTime()"
      />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(5)">
      <uni-data-select :clear="false" :localdata="sexList" :placeholder="$t('选择性别')" v-model="registerData.Gender" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(7)">
      <uni-easyinput :placeholder="$t('昵称')" v-model="registerData.NickName" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(8)">
      <uni-easyinput :placeholder="$t('邮箱')" v-model="registerData.Email" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(3)">
      <Captaha v-model:Answer="registerData.Answer" v-model:ID="registerData.ID" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(4)">
      <uni-easyinput :placeholder="$t('用户实名')" v-model="registerData.Name" />
    </div>
    <div class="pt-[20rpx]" v-show="mConfig.showInputRegister(10)">
      <uni-data-select :clear="false" :localdata="mConfig.currencyList" :placeholder="$t('选择币种')" v-model="registerData.Currency" />
    </div>
    <!--    <div class="pt-[20rpx]" v-show="false">-->
    <!--      <uni-data-select :clear="false" :localdata="[{ value: 0, text: '篮球' }]" :placeholder="$t('选择语言')" v-model="registerData.Lang" />-->
    <!--    </div>-->
    <!--    <div class="w-[100%] fz-12 f-row f-a-e py-[8rpx_36rpx] text-[var(&#45;&#45;theme-txt-color-2)]">-->
    <!--      <checkbox class="fz-16" color="#fff" :checked="registerData.save" @tap="registerData.save = !registerData.save" />-->

    <!--      {{ $t('我已阅读及同意') }}-->

    <!--      <span class="text-[var(&#45;&#45;theme-color-1)]" @tap="agreement" >{{ $t('开户协议') }}</span>-->
    <!--    </div>-->

    <nut-button
      class="text-[#000] mt-[36rpx_!important]"
      custom-color="var(--theme-color-1)"
      block
      :disabled="disabledSign"
      :loading="registerData.loading"
      @tap="signIn"
    >
      {{ $t('注册') }}
    </nut-button>
    <!-- <nut-divider
      :custom-style="{
        color: 'var(--theme-n-color-4)',
        borderColor: 'var(--theme-n-color-4)',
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
  </div>
</template>

<script setup lang="ts">
import singUpFun from './up';
import Captaha from './captaha.vue';
import UmyPassword from '@/components/umy-password.vue';
import { useOther } from '@/store';
import AgreementComponent from './agreement.vue';
import { t } from '@/i18n';
import { ref } from 'vue';
import { watch } from 'vue';
const emit = defineEmits(['suc']);
const { registerData, mConfig, signIn, sexList } = singUpFun(() => emit('suc'));
const mOther = useOther();
const password = ref(null);
const disabledSign = ref(false);
function agreement() {
  mOther.openModel('themeModal', {
    title: t('开户协议'),
    message: AgreementComponent,
    showCancel: false,
    confirmText: t('知道了'),
    zIndex: 9999,
    confirmClick: () => {
      registerData.save = true;
    }
  });
}

let unwatchEvaluate: (() => void) | null = null;

watch(
  () => password.value,
  (newVal) => {
    // 如果已有监听 evaluate 的 watcher，先取消
    if (unwatchEvaluate) {
      unwatchEvaluate();
      unwatchEvaluate = null;
    }

    if (newVal?.evaluate) {
      // 当 password 和 evaluate 有值时，开始监听 evaluate
      unwatchEvaluate = watch(
        () => password.value?.evaluate,
        () => {
          const tips = password.value?.evaluate?.tipsData;
          disabledSign.value = tips?.some((item) => !item.bool) ?? false;
        },
        { immediate: true } // 初始就触发一次
      );
    }
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped></style>
