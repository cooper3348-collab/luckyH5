<template>
	<scroll-view scroll-y="true" class="pages">
		<view class="nav-bar flex f-a-c">
			<uni-icons class="icons" type="left" size="18" color="#fff !important" @tap="goBack()"></uni-icons>
			<view class="title">{{ $t('详情') }}</view>
			<view class="right-text" @click="goPage('/pages/signIn/history')">{{ $t('我的签到') }}</view>
		</view>
		<view class="main">
			<view class="fz-30" style="font-family: WenYue-JuJiuWuTi-J;">
				{{ $t('每日签到送福利') }}
			</view>
			<view class="tips-btn">
				{{ $t('签到赠送现金奖励') }}
			</view>
			<view class="card sign-card mt-[380rpx] pb-[50rpx]">
				<view class="title">{{ $t('惊喜大礼等你来领') }}</view>
				<view class="" style="min-height: 160rpx;">
					<DaySign v-if="pageData.ShowTyp === 1" :list="pageData.Detail" @refresh="getSignInUser()"></DaySign>
					<CalendarSign v-if="pageData.ShowTyp === 2" :list="pageData.Detail" @refresh="getSignInUser()">
					</CalendarSign>
				</view>
				<view v-if="pageData.Status === 2 || pageData.Status === 3" class="sign-btn"
					:style="{ 'opacity': pageData.Status === 2 ? '.5' : '1' }"
					@click="pageData.Status === 3 && signIn()">
					{{ $t('立即签到') }}
				</view>
				<view v-if="pageData.Status === 4" class="sign-btn">
					<image src="/src/static/signIn/sign-icon.png" mode="aspectFit"
						class="w-[36rpx] h-[36rpx] mr-[15rpx]"></image>
					{{ $t('已签到') }}
				</view>
				<view class="text-[#fb692d]" style="font-size: 24rpx;">
					<view v-if="pageData.Status === 2" class="">
						<view v-if="pageData.ReasonTyp === 1">{{ $t('充值未达标') }}</view>
						<view v-else-if="pageData.ReasonTyp === 2">{{ $t('投注不达标') }}</view>
						<view v-else-if="pageData.ReasonTyp === 3">{{ $t('未绑定手机号') }}</view>
						<view v-else-if="pageData.ReasonTyp === 4">{{ $t('未绑定提现信息') }}</view>
						<view v-else-if="pageData.ReasonTyp === 5">{{ $t('未绑定姓名') }}</view>
						<view v-else-if="pageData.ReasonTyp === 6">{{ $t('同设备多账号') }}</view>
						<view v-else-if="pageData.ReasonTyp === 7">{{ $t('同IP多账号') }}</view>
						<view v-else-if="pageData.ReasonTyp === 8">{{ $t('同姓名多账号') }}</view>
						<view v-else>
							{{ $t('暂不满足签到条件') }}
						</view>
					</view>
					<view v-if="pageData.Status === 4" class="">
						{{ $t('已连续签到') }}{{ pageData.ContinuousCheckinDay }}{{ $t('天') }}
					</view>
				</view>

			</view>
			<view class="card mt-[57rpx]">
				<view class="title">{{ $t('签到规则') }}</view>
				<view class="w-[100%]" style="min-height: 100rpx;">
					<view class="text-[#fb692dde] px-[30rpx] pt-[30rpx] pb-[50rpx]" style="font-size: 24rpx;">
						{{ pageData.Desc }}
					</view>
				</view>

			</view>
		</view>

		<nut-popup v-model:visible="popupSuccess" safe-area-inset-bottom @close="popupSuccess = false"
			pop-class="w-[680rpx] !p-[0]" round>
			<view class="popupSuccess">
				<view class="">
					<image src="/src/static/signIn/qbg.png" mode="aspectFill" class="w-[680rpx] h-[230rpx] m-[0] p-[0]">
					</image>
				</view>
				<view class="content f-col f-a-c text-[#3b3b3b] p-[40rpx] bg-[#fff] rounded-[40rpx] mt-[-20rpx]">
					<view class="fz-26">
						{{ $t('签到成功') }}
					</view>
					<view class="mt-[50rpx] mb-[10rpx]">
						{{ $t('恭喜您获得') }}<text class="text-[#fb692d]">{{ successAmount }}</text>{{ $t('彩金') }}
					</view>
					<view class="text-[#999]" style="font-size: 24rpx;">{{ $t('连续签到奖励更丰富') }}</view>
					<view class="w-[300rpx] h-[80rpx] bg-[#fb692d] text-[#fff] flex f-cc rounded-[40rpx] mt-[60rpx]"
						@click="popupSuccess = false">{{ $t('返回') }}</view>
				</view>
			</view>
		</nut-popup>
	</scroll-view>
</template>

<script setup lang="ts">
import CalendarSign from './components/CalendarSign.vue'
import DaySign from './components/DaySign.vue'
import {
	getLangApi,
	t
} from '@/i18n';
import {
	ref,
	computed,
} from 'vue'
import {
	onLoad
} from '@dcloudio/uni-app'
import { getSignInUserApi, signInApi, signInMakeUpApi } from '@/api/signIn'

import { useConfig } from '@/store';
const mConfig = useConfig();

const pageData = ref({
	Detail: []
})
const popupSuccess = ref(false)
const successAmount = ref(0)
const getSignInUser = async () => {
	const res = await getSignInUserApi()
	pageData.value = res.data
	if (res.data.Status === 0) {
		uni.showToast({
			title: t('活动未开始'),
			icon: 'none'
		})
		setTimeout(() => {
			goBack()
		}, 1500)
	}
}
const signIn = async () => {
	const res = await signInApi()
	if (res.status.Code === "ES_1000") {
		popupSuccess.value = true
		successAmount.value = res.data.Amount
		getSignInUser()
	}
}
const goBack = () => {
	uni.navigateBack()
}
const goPage = (url: string) => {
	uni.navigateTo({
		url
	})
}
const goHome = () => {
	mConfig.isNavName = 'CUSTOMHOME';
	goPage('/')
}
onLoad(() => {
	getSignInUser()
})
</script>

<style lang="scss" scoped>
page,
body {
	height: 100%;
	margin: 0;
	padding: 0;
}

.pages {
	width: 750rpx;
	height: 100%;
	position: relative;

	.nav-bar {
		width: 750rpx;
		padding: 25rpx 35rpx 25rpx 30rpx;
		color: #FFFFFF;
		background: rgb(255, 151, 101);
		position: fixed;
		top: 0;
		left: 50%;
		transform: translateX(-50%);
		z-index: 999;
		/* #ifdef APP-PLUS */
		padding-top: var(--status-bar-height);
		/* #endif */

		.title {
			flex: 1;
			text-align: center;
			font-size: 28rpx;
			font-weight: 500;
			margin-left: 60rpx;
		}

		.right-text {
			font-size: 24rpx;
		}
	}

}

.main {
	width: 100%;
	min-height: 100%;
	padding-top: 100rpx;
	padding-bottom: 50rpx;
	margin-top: var(--status-bar-height);
	background: rgb(248, 131, 106) url('@/static/signIn/bg-img.png') no-repeat;
	background-size: 100% auto;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.tips-btn {
	width: 458rpx;
	height: 69rpx;
	margin: 28rpx 0;
	border-radius: 33.8rpx;
	border: solid 1rpx #fff4d0;
	background: linear-gradient(to top, #fe857e, #ff5357);
	color: #fff;
	font-size: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;

	text {
		font-size: 28rpx;
	}
}

.card {
	width: 720rpx;
	border-radius: 32rpx;
	background: #fff;
	display: flex;
	flex-direction: column;
	align-items: center;

	>.title {
		width: 522rpx;
		height: 84rpx;
		background: url('@/static/signIn/bg-title.png') no-repeat;
		background-size: 100% 100%;
		font-size: 32rpx;
		color: #fff;
		display: flex;
		justify-content: center;
		align-items: center;
	}
}

.sign-card {
	.sign-btn {
		width: 354rpx;
		height: 88rpx;
		margin: 45rpx 15rpx 30rpx;
		border-radius: 43rpx;
		background-color: #fb692d;
		color: #fff8d9;
		font-size: 32rpx;
		display: flex;
		justify-content: center;
		align-items: center;
	}

}

.popupSuccess {
	background: linear-gradient(to right, rgb(249, 219, 143), rgb(252, 241, 209));
}
</style>