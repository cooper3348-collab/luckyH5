<template>
  <div class="bg-[#eee] w-[100%] rounded-[20rpx] p-[30rpx] p-r">
    <uni-icons type="closeempty" class="p-a right-[20rpx] top-[16rpx]" size="44rpx" v-if="showClose"
      @tap="$emit('close', false)" />
    <h4 class="fz-14 pb-[10rpx]">{{ $t('设置真实姓名') }}</h4>
    <uni-easyinput v-model="inputName" type="text" :placeholder="typ == 'Name' ? $t('请输入真实姓名') : $t('请输入昵称')" />
    <div class="pt-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
      <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID" />
    </div>
    <UmySliderCaptcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha" @success="startSet"
      v-model:ID="loginData.PuzzleCaptchaKey" />
    <button type="primary" class="theme-color" block @tap="upSubmit">{{ $t('设置') }}</button>
  </div>
</template>
<script lang="ts">
import { setUserInfo } from '@/api/user';
import { defineComponent, type PropType, reactive, ref } from 'vue';
import { useConfig, useUser } from '@/store';
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";
import { t } from "@/i18n";

export default defineComponent({
  components: { Captaha, UmySliderCaptcha },
  props: {
    typ: { type: String as PropType<'NickName' | 'Name'>, default: 'Name' },
    showClose: {
      type: Boolean,
      default: false
    }
  },
  setup(props, ctx) {
    const inputName = ref('');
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
    });
    const mConfig = useConfig();

    function upSubmit() {
      if (mConfig.showPuzzleCaptchaKey) {
        showCaptcha.value = true
      } else {
        goSet()
      }
    }
    function startSet(data: { x: number; y: number }) {
      applyCaptcha(loginData, data)
      loginData.ID = ''
      goSet()
    }
    const goSet = async () => {
      uni.showLoading({ title: t('修改中...') });
      let option = {}
      if (props.typ == 'Name') {
        option = {
          ...loginData,
          Name: inputName.value
        }
      } else {
        option = {
          ...loginData,
          NickName: inputName.value
        }
      }
      setUserInfo(option).then((res) => {
        console.log(res);
        uni.hideLoading()
        if (res.status?.Code == 'ES_1000') {
          useUser().user.Name = inputName.value;
          ctx.emit('close', true);
        } else if (res.status.Code === 'ES_1006') {
          if (loginData.PuzzleCaptchaKey != '') {
            loginData.PuzzleCaptchaKey = ''
          } else {
            loginData.ID = '';
          }
          return
        } else {
          uni.showToast({
            icon: 'none',
            title: res.status.Msg
          });
        }
      });
      if (loginData.PuzzleCaptchaKey != '') {
        showCaptcha.value = false
      } else {
        loginData.ID = '';
      }
    }
    return { inputName, upSubmit, mConfig, loginData, updateShowCaptcha, showCaptcha, goSet, startSet };
  }
});
</script>

<style lang="scss" scoped>
button {
  height: 70rpx !important;
  font-size: 26rpx;
  line-height: 70rpx;
  margin-top: 32rpx !important;
  margin-bottom: 20rpx !important;
}

.theme-color {
  background-color: #fc5800 !important;
}
</style>
