<template>
  <view class="modify-phone-page">
    <view class="input-section">
      <nut-input class="border border-[#eee] min-w-[102px] rounded-[8rpx]" v-model="countryText" @tap.stop="showPanel=true" :placeholder="$t('区号')" readonly/>
      <nut-input class="border border-[#eee] min-w-[102px] mt-[20rpx] rounded-[8rpx]" v-model="phone"  :placeholder="$t('请输入手机号')" />
	  <view v-if="appDataStore().needMsg.BindPhone" class="border border-[#eee]  mt-[20rpx] rounded-[8rpx] py-[20rpx] pl-[47rpx] pr-[30rpx]">
		  <umy-sendSms :data="{
				  Scene:isSet?'bind_phone':'change_phone',
		  		  CountryCode:countryCode,
		  		  Phone:phone
		  }" v-model="SmsCode"></umy-sendSms>
	  </view>
      <div class="pt-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
        <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID"/>
      </div>
      <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha"
                          @success="startSet" v-model:ID="loginData.PuzzleCaptchaKey" />
    </view>
    <button class="save-button" @tap="savePhone">{{ isSet ? $t('设置') : $t('修改') }}</button>
    <!-- 弹出面板 -->
    <nut-popup
        v-model:visible="showPanel"
        position="bottom"
        pop-class="!bg-[var(--th,#ffffff)] h-[60%]"
        round
    >
      <!-- 搜索框 -->
      <nut-searchbar
          v-model="keyword"
          :placeholder="$t('请输入国家或区码')"
          :clearable="true"
      />

      <!-- 列表 -->
      <scroll-view scroll-y class="h-[80%]">
        <nut-cell-group >
          <nut-cell
              v-for="i in filterPhoneCode"
              :key="i.id"
              :title="i.text"
              @click="
          showPanel = false;
          countryCode = i.PhoneCode;
          countryText = i.text;
        "
          />
        </nut-cell-group>
      </scroll-view>

    </nut-popup>
  </view>
</template>

<script setup lang="ts">
import {inject, type Ref, ref, computed, reactive} from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { countryPhoneCode,changePhone } from '@/api/user';
import { t } from '@/i18n';
import {useUser, appDataStore, useConfig} from "@/store";
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";
const phone = ref('');
const isSet = ref(true);
const userStore = useUser();
const showPanel = ref(false)      // 控制弹窗显示
const panelHeight = ref(500)      // 自定义高度
const keyword = ref('')
const countryCode = ref('')
const countryText = ref('')
const SmsCode = ref('')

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
const mConfig=useConfig();

onLoad((options) => {
  const val = options && options.phone ? decodeURIComponent(options.phone) : '';
  const areaVal = options && options.area ? decodeURIComponent(options.area) : '';
  phone.value = val;
  countryCode.value = areaVal;
  isSet.value = !val;
  const title = inject('menuTitle') as Ref<string>;
  title.value = isSet.value ? t('设置密保手机号') : t('修改密保手机号');
  countryPhoneCode().then((res)=>{
    if (res.status.Code == 'ES_1000') {
      phoneCode.value=(res.data||[]).map((x:any)=>{
        x.text=x.Country+'('+x.PhoneCode+')'
        if(x.PhoneCode==userStore.user.Area){
          countryCode.value=x.PhoneCode
          countryText.value=x.text
        }
        return x
      })

    }
  });

  appDataStore().getSmsCfg()
});

const savePhone = async () => {
  if (!countryCode.value) {
    uni.showToast({ title: t('请输入区号'), icon: 'none' });
    return;
  }
  if (!phone.value) {
    uni.showToast({ title: t('请输入手机号'), icon: 'none' });
    return;
  }
  if (!/^\d{6,20}$/.test(phone.value)) {
    uni.showToast({ title: t('手机号格式不正确'), icon: 'none' });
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
const goSet =async () => {
  uni.showLoading({ title: isSet.value ? t('设置中...') : t('修改中...') });
  const options = {
    Area: countryCode.value,
    Phone: phone.value,
  };
  if(appDataStore().needMsg.BindPhone){
    if (!SmsCode.value) {
      uni.showToast({ title: t('请输入验证码'), icon: 'none' });
      return;
    }
    options.SmsCode=SmsCode.value
  }
  const res = await changePhone({...options,...loginData});
  uni.hideLoading();
  if (res?.status?.Code === 'ES_1000') {
    uni.showToast({ title: isSet.value ? t('设置成功') : t('修改成功'), icon: 'success', duration: 1500 });
    useUser().user.Area=countryCode.value
    useUser().user.Phone=phone.value
    userStore.apiRechargeInfo()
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

const phoneCode = ref([])

// 过滤搜索
const filterPhoneCode = computed(() => phoneCode.value.filter((c:any) => c.PhoneCode.includes(keyword.value)));
</script>

<style lang="scss" scoped>
.modify-phone-page {
  background-color: #f5f5f5;
  min-height: var(--view-def-h);
  padding: 26rpx;
  display: flex;
  flex-direction: column;
  align-items: center;

  .input-section {
    background-color: #ffffff;
    border-radius: 16rpx;
    margin-bottom: 40rpx;
    display: flex;
    flex-direction: column;
    padding: 20rpx 30rpx;
    width: 100%;
    // max-width: 600rpx;
    box-sizing: border-box;
    .phone-label {
      font-size: 28rpx;
      color: #333;
      margin-bottom: 10rpx;
    }
    .phone-input {
      width: 100%;
      height: 80rpx;
      font-size: 24rpx;
      color: #333;
      border-bottom: 1rpx solid #eee;
      padding-bottom: 10rpx;
      margin-bottom: 20rpx;
      background: transparent;
    }
  }
  .save-button {
    width: 100%;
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
