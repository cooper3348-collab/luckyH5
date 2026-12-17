<template>
	<view class="pages">
		<view class="nav-bar flex f-a-c" @tap="goBack()">
			<uni-icons class="icons" type="left" size="18" color="#fff !important"></uni-icons>
			<view class="title">{{$t('详情')}}</view>
			<view class="right-text"></view>
		</view>
		<view class="shouyi flex j-s-e text-[#fff]">
			<view class="">
				<view class="text">{{$t('彩金收益')}}</view>
				<view class="money">{{pageData.TotalAmount}}</view>
			</view>
			<!-- <view class="btn">{{$t('去兑换')}}</view> -->
			<image src="/src/static/signIn/sign-bi-2.png" mode="aspectFit" class="img-bi"></image>
		</view>
		<view class="list flex-1 flex f-col">
			<view class="title">{{$t('签到记录')}}</view>
			<scroll-view scroll-y="true" class="scroll-view" @scrolltolower="scrolltolower">
				<view v-for="(item,index) in dataList" :key="index" class="list-item">
					<view class="">{{item.CreatedAt}}</view>
					<view class="">{{$t('签到获得彩金')}}
						<text class="text-[#fb692d]">+{{item.AwardAmount}}</text>
					</view>
				</view>
				<!-- 加载更多提示 -->
				<view class="flex f-cc h-[100rpx] text-[#999]" style="text-align: center;font-size: 24rpx;">
					<view v-if="loadMore" class="flex f-cc">
						<uni-icons type="spinner-cycle" size="20" color="#999"></uni-icons>
						<text class="ml-[8rpx]">{{$t('加载中')}}...</text>
					</view>
					<text v-if="noMore">{{ $t('没有更多了') }}</text>
				</view>
			</scroll-view>
		</view>

	</view>
</template>

<script setup lang="ts">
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
	import { getSignInListApi } from '@/api/signIn'

	const Idx = ref(1)
	const loadMore = ref(false)
	const noMore = ref(false)
	const pageData = ref({})
	const dataList = ref([])
	const getSignInList = async () => {
		try {
			const res = await getSignInListApi({
				Idx: Idx.value,
				Size: 20,
			})
			if (Idx.value == 1) {
				pageData.value = res.data
				dataList.value = res.data.Rows
			}else{
				dataList.value = dataList.value.concat(res.data.Rows)
			}
			if (!res.data.Rows?.length) {
				noMore.value = true
			}
			loadMore.value = false
		} catch (error) {
			loadMore.value = false
		}
	}
	const scrolltolower = () => {
		if (!noMore.value && !loadMore.value) {
			Idx.value++
			loadMore.value = true
			getSignInList()
		}
	}
	onLoad(() => {
		getSignInList()
	})
	const goBack = () => {
		console.log('111')
		uni.navigateBack()
	}
	const goPage = (url : string) => {
		uni.navigateTo({
			url
		})
	}
</script>

<style lang="scss" scoped>
	page, body {
	  height: 100%;
	  margin: 0;
	  padding: 0;
	}
	.pages {
		width: 750rpx;
		height: 100%;
		background: linear-gradient(to top, #f3f5f7 60%, rgb(255, 104, 50) 70%);
		display: flex;
		flex-direction: column;
		align-items: center;

		.nav-bar {
			width: 100%;
			padding: 25rpx 35rpx 25rpx 30rpx;
			color: #FFFFFF;
			/* #ifdef APP-PLUS */
			padding-top: var(--status-bar-height);
			/* #endif */

			.title {
				flex: 1;
				text-align: center;
				font-size: 28rpx;
				font-weight: 500;
				margin-left: -35rpx;
			}

			.right-text {
				font-size: 24rpx;
			}
		}
	}

	.shouyi {
		width: 100%;
		padding: 20rpx 30rpx 100rpx 40rpx;
		position: relative;

		.money {
			font-size: 66rpx;
			font-weight: 600;
			margin-top: 10rpx;
		}

		.btn {
			width: 212rpx;
			height: 68rpx;
			background: #fff;
			border-radius: 34rpx;
			text-align: center;
			line-height: 68rpx;
			font-size: 26rpx;
			color: #FF6C32;
		}

		.img-bi {
			width: 240rpx;
			height: 240rpx;
			position: absolute;
			right: 0;
			bottom: -70rpx;
		}
	}

	.list {
		width: 720rpx;
		margin: 0 auto 50rpx;
		overflow: hidden;
		background: #fff;
		border-radius: 32rpx;
		color: #545252;

		.title {
			padding: 40rpx 0 20rpx;
			font-size: 28rpx;
			text-align: center;
		}

		.scroll-view {
			height: calc(100% - 110rpx);

			.list-item {
				width: 680rpx;
				margin: 0 auto;
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 40rpx 5rpx;
				border-bottom: 2rpx solid #f7f8fc;
				font-size: 22rpx;

				&:last-child {
					border-bottom: none;
				}
			}
		}

	}
</style>