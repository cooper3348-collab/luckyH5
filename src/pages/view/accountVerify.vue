<template>
	<umy-theme class="lottery text-[#000]">
		<!-- <umy-topbar backgroundColor="#f3f4fa" /> -->
		<nut-navbar :title="$t('账户验证')" custom-color="#282827" border>
			<template #left>
				<uni-icons type="left" size="22" color="#464d58 !important" @tap="goBack()"></uni-icons>
			</template>
			<template #right>
				<view class="text-[#282827]" @tap.stop="mUser.showService = true">{{ $t('客服') }}</view>
			</template>
		</nut-navbar>
		<view class="pl-[30rpx] pr-[28rpx] f-col f-a-c ">
			<view class="text-[#db4646] fz-14 pt-[40rpx] pb-[40rpx] text-c">
				{{ $t('由于系统检测到您的账号存在安全隐患，已被平台禁止登录，请验证以下信息确保本次操作是您本人') }}
			</view>
			<view class="text-[#db4646] fz-14" v-if="ValidType == 1">
				{{ $t('请验证真实姓名') }}
			</view>
			<view class="text-[#db4646] fz-14" v-else-if="ValidType == 2">
				{{ $t('请验证手机号码') }}
			</view>
			<view class="text-[#db4646] fz-14" v-else-if="ValidType == 3">
				{{ $t('请验证账户暗号') }}
			</view>
			<!-- <view class="tabs">
				<view class="tab-item" :class="{ active: verifyType == 1 }" @tap="verifyType = 1">
					{{ $t('姓名验证') }}
				</view>
				<view class="tab-item" :class="{ active: verifyType == 2 }" @tap="verifyType = 2">
					{{ $t('验证码验证') }}
				</view>
			</view> -->
			<view v-if="ValidType != 2" class="input-box">
				<input v-model="RealName" :placeholder="ValidType == 1 ? $t('请输入真实姓名') : $t('请输入账户暗号')" />
			</view>
			<view v-if="ValidType == 2" class="input-box flex j-s-e">
				<input v-model="SmsCode" :placeholder="$t('请输入手机验证码')"></input>
				<view @tap="handleSendCode" class="text-btn flex f-cc">
					{{ isCounting ? `${countDown}s${$t('后重新发送')}` : $t('发送验证码') }}
				</view>
			</view>
			<view class="submit flex f-cc" @tap="submit()">
				{{ $t('提交') }}
			</view>
		</view>

	</umy-theme>
</template>


<script setup lang="ts">
import { onLoad, onShow } from '@dcloudio/uni-app'
import { onActivated, onMounted, ref, watch, nextTick, computed } from 'vue';
import { useConfig, useUser } from "@/store";
import { t } from '@/i18n';
import { sendSms } from '@/api/app'
import { loginValid } from '@/api/user'
const mUser = useUser()

const RealName = ref('')
const SmsCode = ref('')
const ValidType = ref('1')
const LoginToken = ref('')
onLoad((options) => {
	ValidType.value = options.ValidType
	LoginToken.value = options.LoginToken
	console.log(options)
})
const submit = () => {
	const options = {
		DeviceId: uni.getDeviceInfo().deviceId,
		LoginToken: LoginToken.value,
		ValidType: Number(ValidType.value),
	}
	if (ValidType.value == 1) {
		if (!RealName.value) {
			uni.showToast({
				title: t('请输入真实姓名'),
				icon: 'none'
			})
			return
		}
		options.RealName = RealName.value
	} else if (ValidType.value == 2) {
		if (!SmsCode.value) {
			uni.showToast({
				title: t('请输入验证码'),
				icon: 'none'
			})
			return
		}
		options.SmsCode = SmsCode.value
	} else if (ValidType.value == 3) {
		if (!RealName.value) {
			uni.showToast({
				title: t('请输入账户暗号'),
				icon: 'none'
			})
			return
		}
		options.AccountSignal = RealName.value
	}
	loginValid(options)
		.then((res) => {
			if (res.status.Code === 'ES_1000') {
				mUser.setUser(res.data);
				uni.showToast({
					title: '登录成功',
					icon: 'none',
					duration: 2000
				});
				uni.reLaunch({ url: '/pages/view/index' });
			} else {
				uni.showToast({
					title: res.status.Msg,
					icon: "none",
					duration: 2500,
				})
				if (res.status.Code === 'ES_1009') {
					setTimeout(() => {
						uni.navigateBack()
					}, 1000)
				}
			}
		})
}
// 倒计时相关变量
const countDown = ref<number>(60);
const isCounting = ref<boolean>(false);

/**
 * 发送验证码逻辑（使用父组件传递的props.phone）
 */
const handleSendCode = async () => {
	if (isCounting.value) return
	try {
		uni.showLoading({
			title: t('短信发送中'),
			mask: true
		})
		// 调用后端发送验证码接口
		const res = await sendSms({
			Scene: 'login',
			Account: mUser.Account
		})
		if (res?.status?.Code === 'ES_1000') {
			uni.showToast({ title: t('发送成功'), icon: 'success' });
			startCountDown();
		} else {
			uni.showToast({ title: res?.status?.Msg || t('验证码发送失败'), icon: 'none' });
		}
	} catch (error) {
		console.error('发送验证码失败：', error);
		uni.showToast({ title: t('验证码发送失败'), icon: 'none' });
	}
};

/**
 * 启动倒计时逻辑
 */
const startCountDown = () => {
	isCounting.value = true;
	const timer = setInterval(() => {
		countDown.value--;
		if (countDown.value <= 0) {
			clearInterval(timer);
			isCounting.value = false;
			countDown.value = 60;
		}
	}, 1000);
};
const goBack = () => {
	uni.navigateBack();
};
</script>


<style lang="scss" scoped>
.tabs {
	width: 100%;
	display: flex;
	margin-top: 60rpx;
	border: solid 2rpx #a236f0;

	.tab-item {
		width: 50%;
		height: 80rpx;
		line-height: 80rpx;
		text-align: center;
		font-size: 28rpx;
		color: #a236f0;
		font-weight: 500;

		&.active {
			background: #a236f0;
			color: #fff;
		}
	}
}

.input-box {
	width: 646rpx;
	background: transparent;
	border-bottom: 1px solid rgba(94, 94, 94, 0.29);
	margin-top: 100rpx;

	input {
		font-size: 28rpx;
		color: #282827;
		height: 60rpx;
	}

	.text-btn {
		width: 160rpx;
		height: 60rpx;
		background-color: #a236f0;
		color: #fff;
		font-size: 20rpx;
		border-radius: 8rpx;
	}
}

.submit {
	width: 590rpx;
	height: 80rpx;
	margin: 160rpx 0 0;
	border-radius: 13rpx;
	background-color: var(--theme-color);
	color: #fff;
	font-size: 28rpx;
	font-weight: 500;
}

.orange .text-btn {
	background-color: var(--theme-color);
}
</style>
