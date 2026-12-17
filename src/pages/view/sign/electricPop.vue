<template>
	<nut-popup :visible="!!signType" @update:visible="(bool) => bool ? undefined : mUser.popupSign()" overlay
		:close-on-click-overlay="false" pop-class="w-[100%] h-[100%] !bg-[white] " position="top" :z-index="4002"
		safe-area-inset-top>
		<scroll-view scroll-y :scroll-top="scrollTop" class="login_bg f-col "
			:style="{ height: (screenHeight - (keyboardHeight > 0 ? 150 : 0)) + 'px' }">
			<view class="f-col pb-[92rpx]">
				<view class="top_empty" />
				<umy-img src="@/static/electric_purple/login_close.png"
					class="mt-[calc(88rpx+var(--umy-bar-top))]  mr-[32rpx] w-[58rpx] ml-[auto] z-[10]"
					:class="[isIosApp ? 'top_close' : '', !isParent ? '' : 'opacity-0']"
					@tap.stop="isParent ? {} : mUser.popupSign()" />
				<umy-img src="@/static/electric_purple/login_top.png"
					class="w-[750rpx]  p-a top-[calc(var(--umy-bar-top))]" :class="isIosApp ? 'top_bg' : ''" />
				<umy-img :src="imgSrc(mConfig.getSys('LOGO_CONFIG'))"
					class="w-[226rpx]  p-a top-[calc(98rpx+var(--umy-bar-top))] left-[263rpx] top_icon"
					:class="isIosApp ? '!top-[98rpx]' : ''" @tap="goLogin" />
				<view class="login_mid  pb-[20rpx] mt-[436rpx] px-[32rpx] mx-[29rpx] z-[10]" v-if="signType == 'in'">
					<div class="pt-[28rpx] pb-[20rpx]">
						<uni-easyinput v-model="loginData.Account" type="text" :placeholder="$t('请输入账号')"
							:clearable="true" autocomplete="off" prefixIcon="person" class="fz-15" />
					</div>
					<UmyPassword prefixIcon="locked" :placeholder="$t('请输入密码')" v-model="loginData.Password"
						class="fz-15" />
					<div class="pt-[20rpx]" v-if="!mConfig.showLoginCaptcha">
						<captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID"
							radius="rounded-[0_56rpx_56rpx_0]" @netError="onCaptchaNetError" />
					</div>
					<umy-click-captcha v-else-if="mConfig.showClickCaptcha" :modelValue="showCaptcha"
						@update:modelValue="updateShowCaptcha" @success="goSingInClick" @netError="onCaptchaNetError"
						v-model:ID="loginData.PuzzleCaptchaKey" />
					<umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha"
						@success="goSingIn" @netError="onCaptchaNetError" v-model:ID="loginData.PuzzleCaptchaKey" />
					<!--  <view v-if="NeedSmsCode" class="text-wrap !bg-[#ffffff] !rounded-[40rpx] h-[80rpx] mt-[20rpx]  pl-[44rpx] pr-[30rpx]" >
		  	<umy-sendSms :data="{
		  		Scene:'login',
				Account:loginData.Account,
		  	}" :needPhone="false" fontSize="24rpx" :placeholderStyle="{color:'var(--theme-txt-color-2)'}" v-model="loginData.SmsCode"></umy-sendSms>
		  </view> -->
					<div class="w-[100%] fz-15 f-row f-a-c j-s-e py-[36rpx_36rpx] text-[#222]">
						<div class="goto_reg_row">
							<checkbox class="fz-16 mr-[-10rpx]" color="#fff" :checked="loginData.save"
								@tap="loginData.save = !loginData.save" />
							{{ $t('自动登录') }}
						</div>
						<span @tap="mUser.popupSign('forgot')">{{ $t('忘记密码?') }}</span>
					</div>
					<nut-button :disabled="!loginData.Account || loginData.Password.length < 6"
						custom-color="var(--theme-color-1)" block :loading="loginData.loading" @tap="startSingIn"
						class="login_submit_btn" style="font-family: SourceHanSansSC">
						{{ $t('登录账号') }}
					</nut-button>
					<div class="f-row f-a-c j-s-e p-[28rpx_100rpx] text-login-secondary-action">
						<span class="text-[var(--theme-txt-color-2)]" @tap="mUser.popupSign()">{{ $t("先去逛逛") }}</span>
						<span class="text-[var(--theme-color-1)]" @tap="mUser.popupSign('up')"
							v-if="mConfig.isHaveRegister">{{ $t("注册账号") }} </span>
					</div>
				</view>
				<view class="login_mid  mt-[436rpx] px-[32rpx] mx-[29rpx] z-[10]" v-if="signType == 'up'">
					<div class="pt-[28rpx] " v-show="mConfig.showInputRegister(1)">
						<uni-easyinput v-model="registerData.Account" type="text" :placeholder="$t('请输入账号')"
							:clearable="true" autocomplete="off" prefixIcon="person" />
					</div>
					<div class="pt-[20rpx]" v-show="mConfig.showInputRegister(2)">
						<UmyPassword prefixIcon="locked" ref="password" :placeholder="$t('请输入密码')"
							v-model="registerData.Password" show-tips :tips="registerData.Tips" />
					</div>
					<div class="pt-[20rpx]" v-show="mConfig.showInputRegister(2)">
						<UmyPassword prefixIcon="locked" :placeholder="$t('请再次输入密码')"
							v-model="registerData.ConfirmPassword" :repeatModelValue="registerData.Password" />
					</div>
					<div class="pt-[20rpx]" v-show="mConfig.showInputRegister(9)">
						<uni-easyinput :placeholder="$t('推广码')" v-model="registerData.SpreadCode" />
					</div>
					<div class="pt-[20rpx] " v-show="mConfig.showInputRegister(3) && !mConfig.showPuzzleCaptchaKey">
						<Captaha v-model:Answer="registerData.Answer" v-model:ID="registerData.ID"
							radius="rounded-[0_56rpx_56rpx_0]" />
					</div>
					<umy-slider-captcha v-if="mConfig.showPuzzleCaptchaKey" :modelValue="showCaptcha"
						@update:modelValue="updateShowCaptcha" @success="goSingUp"
						v-model:ID="registerData.PuzzleCaptchaKey" />
					<view class="h-[20rpx] w-fill" />

					<nut-button custom-color="var(--theme-color-1)" block :disabled="disabledSign"
						:loading="registerData.loading" @tap="suDown = true; startSingUp()" class="login_submit_btn"
						style="font-family: SourceHanSansSC">
						{{ $t('注册后下载APP') }}
					</nut-button>
					<view class="h-[20rpx] w-fill" />
					<nut-button custom-color="var(--theme-color-1)" block :disabled="disabledSign"
						:loading="registerData.loading" @tap="startSingUp" class="login_submit_btn"
						style="font-family: SourceHanSansSC">
						{{ $t('注册账号') }}
					</nut-button>

					<view class="fz-15 text-[#292f3d] my-[30rpx] f-j-c f-row" @tap="mUser.popupSign('in')"
						v-show="!isParent">
						{{ $t('返回登录') }}</view>
				</view>

				<view class="login_mid mt-[436rpx] px-[32rpx] mx-[29rpx] z-[10]" v-if="signType == 'up1'">
					<div class="pt-[28rpx] " v-show="mConfig.showInputRegister(1)">
						<uni-easyinput v-model="registerData.Account" type="text" :placeholder="$t('请输入账号')"
							:clearable="true" autocomplete="off" prefixIcon="person" />
					</div>
					<div class="pt-[20rpx]" v-show="mConfig.showInputRegister(2)">
						<UmyPassword prefixIcon="locked" ref="password" :placeholder="$t('请输入密码')"
							v-model="registerData.Password" show-tips :tips="registerData.Tips" />
					</div>
					<div class="pt-[20rpx]" v-show="mConfig.showInputRegister(2)">
						<UmyPassword prefixIcon="locked" :placeholder="$t('请再次输入密码')"
							v-model="registerData.ConfirmPassword" :repeatModelValue="registerData.Password" />
					</div>
					<div class="pt-[20rpx] " v-show="mConfig.showInputRegister(3) && !mConfig.showPuzzleCaptchaKey">
						<Captaha v-model:Answer="registerData.Answer" v-model:ID="registerData.ID"
							radius="rounded-[0_56rpx_56rpx_0]" />
					</div>
					<umy-slider-captcha v-if="mConfig.showPuzzleCaptchaKey" :modelValue="showCaptcha"
						@update:modelValue="updateShowCaptcha" @success="goSingUp"
						v-model:ID="registerData.PuzzleCaptchaKey" />
					<view class="h-[20rpx] w-fill" />
					<nut-button custom-color="var(--theme-color-1)" block :disabled="disabledSign"
						:loading="registerData.loading" @tap="suDown = true; startSingUp()"
						class="login_submit_btn mt-[53rpx]" style="font-family: SourceHanSansSC">
						{{ $t('注册后下载APP') }}
					</nut-button>
					<view class="h-[20rpx] w-fill" />
					<nut-button custom-color="var(--theme-color-1)" block :disabled="disabledSign"
						:loading="registerData.loading" @tap="startSingUp" class="login_submit_btn"
						style="font-family: SourceHanSansSC">
						{{ $t('注册并进入网页版') }}
					</nut-button>
					<view class="h-[20rpx] w-fill" />
					<!-- <nut-button custom-color="var(--theme-color-1)" block @tap.stop="mUser.popupSign('in')"
						class="login_submit_btn mb-[68rpx]" style="font-family: SourceHanSansSC">
						{{ $t('已有账号直接登录') }}
					</nut-button> -->
				</view>
				<view class="login_mid pt-[82rpx] pb-[48rpx] mt-[366rpx] px-[46rpx] mx-[29rpx] z-[10]"
					v-if="signType == 'forgot'">
					<ForgotView @back="mUser.popupSign('in')" @success="mUser.popupSign('in')" />
				</view>
				<view class="f-row f-a-c fz-14 text-[#1f285a] f-j-c mt-[65rpx]" @tap.stop="mUser.showService = true">
					<nut-icon name="service" />
					<view class="ml-[13rpx] service_text">{{ $t('在线客服') }}</view>
				</view>
			</view>


		</scroll-view>
		<NetErrorPop :visible="showNetError" @confirm="goNetCheck" @cancel="showNetError = false" />
	</nut-popup>


</template>

<script setup lang="ts">
import { onActivated, onMounted, ref, watch, nextTick, computed } from 'vue';
import useSignIn from './in'; // 导入重构后的函数
import Captaha from './captaha.vue';
import { useConfig, useUser } from "@/store";
import UmyPassword from "@/components/umy-password.vue";
import singUpFun from "@/pages/view/sign/up";
// @ts-ignore Vue SFC default export is provided by Vite
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
// @ts-ignore Vue SFC default export is provided by Vite
import UmyClickCaptcha from "@/components/umy-clickCaptcha.vue";
// @ts-ignore Vue SFC default export is provided by Vite
import ForgotView from './forgot.vue';
// @ts-ignore Vue SFC default export is provided by Vite
import NetErrorPop from './netErrorPop.vue';
import { onShow } from '@dcloudio/uni-app';
import { goRoute } from "@/utils/route";
import { applyCaptcha } from "@/utils/captcha";
import { t } from '@/i18n';
import { imgSrc } from '@/api/axios';
import { isIOSDevice, useDevice } from "@/utils/device";
const mUser = useUser()
const signType = computed(() => mUser.signTyp)

const refreshNumber = ref(0)
// const NeedSmsCode = ref(false)
// 使用重构的函数，传入成功回调
const onSuccess = () => {
	mUser.popupSign()
	if (suDown.value) {
		goRoute({
			url: `/pages/me/menu?name=download&title=${t('APP下载')}`
		})
	} else {
		mUser.apiRechargeInfo?.();
		// #ifdef APP
		// APP 模式：登录成功后无需 reLaunch（首页已挂载），仅刷新用户态数据，
		// 避免 reLaunch 触发整页重载造成 1-2 秒空白。
		mUser.apiUser?.();
		mUser.apiWallet?.();
		// #endif
		// #ifndef APP
		uni.reLaunch({ url: '/pages/view/index' });
		// #endif
	}
	showCaptcha.value = false
	suDown.value = false
};
const onErr = (res: any) => {
	if (res?.data?.NeedLoginValid && res.data?.ValidType != 0) {
		const { LoginToken, ValidType } = res.data
		uni.navigateTo({
			url: `/pages/view/accountVerify?LoginToken=${LoginToken}&ValidType=${ValidType}`
		})
		mUser.Account = loginData.Account
		mUser.Password = loginData.Password
		mUser.popupSign()
	}
	showCaptcha.value = false

}
const {
	showPlayInfo,
	loginData,
	signIn
} = useSignIn(onSuccess, onErr);

const {
	registerData,
	mConfig,
	signUp
} = singUpFun(onSuccess, onErr);
const isParent = computed(() => {
	return (registerData.SpreadCode != '' || registerData.Uid != 0 || registerData.AgentUid != 0 || registerData.PromoId != 0)
})
const keyboardHeight = ref(0);
const screenHeight = uni.getSystemInfoSync().screenHeight;
const showCaptcha = ref(false)
function updateShowCaptcha(value: boolean) {
	showCaptcha.value = value
}
function goSingUp(data: { x: number; y: number }) {
	applyCaptcha(registerData, data)
	registerData.ID = ''
	signUp()
}
function goSingIn(data: { x: number; y: number }) {
	loginData.X = Math.trunc(data.x)
	loginData.Y = data.y
	loginData.ID = ''
	signIn()
}
function goSingInClick(data: { points: { X: number; Y: number }[] }) {
	loginData.ClickCaptchaKey = loginData.PuzzleCaptchaKey
	loginData.ClickPoints = data.points
	loginData.ID = ''
	signIn()
}
function startSingUp() {
	console.log('startSingUp')
	if (mConfig.showPuzzleCaptchaKey) {
		showCaptcha.value = true
	} else {
		signUp()
	}
}
function startSingIn() {
	console.log('startSingUp1')
	if (mConfig.showLoginCaptcha) {
		showCaptcha.value = true
	} else {
		signIn()
	}
}
const suDown = ref(false)
onMounted(() => {
	showPlayInfo();

	// App 模式监听键盘高度
	if (typeof plus !== 'undefined' && plus.key) {
		uni.onKeyboardHeightChange(res => {
			console.log(res.height)
			keyboardHeight.value = res.height;
		})
	}
});
const scrollTop = ref(0);

watch(() => keyboardHeight.value, async () => {
	if (keyboardHeight.value > 0) {
		await nextTick();
		scrollTop.value = 999999;  // 滚到底部
	} else {
		scrollTop.value = 0
	}
});

onActivated(() => {
	showPlayInfo();
});
const password = ref<any>(null);
const disabledSign = ref(false);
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
					const tips = password.value?.evaluate?.tipsData as Array<{ bool: boolean }> | undefined;
					disabledSign.value = tips?.some((item: { bool: boolean }) => !item.bool) ?? false;
				},
				{ immediate: true } // 初始就触发一次
			);
		}
	},
	{ immediate: true }
);
function goLogin() {
	// if (signType.value == 'up1') {
	// 	mUser.popupSign()
	// }
}
const isIosApp = computed(() => {
	return useDevice().isApp && isIOSDevice()
})

const showNetError = ref(false)
let waitNetCheckBack = false
function onCaptchaNetError() {
	// #ifdef APP
	showCaptcha.value = false
	loginData.loading = false
	showNetError.value = true
	// #endif
}
function goNetCheck() {
	showNetError.value = false
	waitNetCheckBack = true
	mUser.popupSign()
	goRoute(`/pages/me/menu?name=netCheck&title=${t('网络检测')}&auto=1`)
}
onShow(() => {
	if (!waitNetCheckBack) return
	waitNetCheckBack = false
	mUser.popupSign('in')
})
</script>

<style scoped>
.login_bg {
	background: url("@/static/electric_purple/login_bg.jpeg") no-repeat;
	background-size: 100% 100%;
}

.login_mid {
	background: url("@/static/electric_purple/login_mid_bg.png") no-repeat;
	background-size: 100% 100%;
}

.orange .login_mid {
	background: url("@/static/orange/login_mid_bg.png") no-repeat;
	background-size: 100% 100%;

}

.orange .login_bg {
	background: url("@/static/orange/login_bg.png") no-repeat;
	background-size: 100% 100%;
}


:deep(.uni-easyinput) {
	height: 85rpx !important;
	border-radius: 37.8px;
	box-shadow: 0px 9rpx 16rpx 0 rgba(216, 226, 250, 0.68);
	background-color: #fff;

}

:deep(.uni-easyinput__content) {
	border-radius: 37.8rpx !important;
	padding-left: 25rpx;
	height: inherit !important;
}

:deep(.uni-easyinput__content-input) {
	height: inherit !important;
}

:deep(.uni-input-input) {
	font-size: 30rpx !important;
}

.login_mid :deep(.uni-easyinput__placeholder-class) {
	color: #EAEAEA !important;
	font-size: 30rpx !important;
}

.register_mid :deep(.uni-easyinput__placeholder-class) {
	color: #EAEAEA !important;
	font-size: 30rpx !important;
}


:deep(.login_submit_btn .nut-button__wrap) {
	font-size: 36rpx !important;

}

.orange :deep(.login_submit_btn) {
	--nut-button-default-height: 90rpx;
	box-shadow: 0px 9rpx 16rpx 0 rgba(216, 226, 250);
	background-color: #f16f00 !important;
}

.login_btn {
	box-shadow: 0 18rpx 32rpx 0 rgba(216, 226, 250, 0.38);
	background-image: linear-gradient(to top, #c193f6, #c193f6);
}

:deep(.nut-button--round) {
	border-radius: 100rpx !important;
}

.btn {
	box-shadow: 0 9rpx 16rpx 0 rgba(216, 226, 250, 0.38);
	background-image: linear-gradient(to top, #c193f6, #c193f6);
}

.goto_reg_row {
	font-size: 30rpx;
	font-family: SourceHanSansSC;
}

.service_text {
	font-size: 28rpx;
	font-family: SourceHanSansSC;
}

.orange .top_bg {
	top: 0 !important
}

.orange .top_close {
	margin-top: 88rpx !important;
}

.top_empty {
	height: 0;
}


.top_icon {
	display: none;
}

.orange .top_icon {
	display: unset !important;
}
</style>
