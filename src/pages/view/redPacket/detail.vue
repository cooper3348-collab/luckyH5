<template>
	<view class="pages" :style="pageBgStyle">
		<!-- 头部导航 -->
		<view class="header">
			<umy-topbar backgroundColor="transparent" />
			<view class="nav-bar flex j-s-e f-a-c">
				<uni-icons class="icons" type="left" size="22" @tap="goBack()" color="#fff !important"></uni-icons>
				<view class="text text-[#fff] flex-1" style="text-align: center;">
					{{ $t('红包详情') }}
				</view>
				<view class="w-[22px] h-[22px]"></view>
			</view>
		</view>
		<view class="avatar-wrapper" :style="avatarBgStyle">
			<image class="avatar" :src="imgSrc(pageData.SelfUserHead)" mode="aspectFill"></image>
		</view>
		<view class="list-content f-col f-a-c">
			<view class="static" v-if="pageData.IsFinish">{{$t('共')}}{{pageData.TotalGrabAmount}}{{$t('元')}}，{{pageData.SecondsFinish}}{{$t('秒被抢完')}}</view>
			<!-- <view class="static" v-else>{{$t('共')}}{{pageData.TotalGrabAmount}}{{$t('元')}}，{{`$t('已抢')`}}{{pageData.TotalGrabAmount}}{{$t('元')}}</view> -->
			<view class="flex-1 w-[100%] h-[100%] overflow-hidden">
				<scroll-view scroll-y class="h-[100%]">
					<view class="pt-[20rpx] pb-[20rpx]">
						<view v-for="(item,index) in pageData.DrawList" :key="index" class="list-item">
							<image class="avatar" :src="getImageStatic(item.Head)" mode="aspectFill"
								style="width: 85rpx; height:85rpx;border-radius: 50%;">
							</image>
							<view class="list-item-right">
								<view class="ml-[20rpx] flex-1">
									<view class="text-[#525365] name">{{item.NickName || item.UserAccount}}</view>
									<view class="text-[#a3accd] time">{{item.DrawAt}}</view>
								</view>
								<view class="text-[#ed0f0f] money">{{item.DrawAmount}}</view>
							</view>
						</view>
					</view>
				</scroll-view>
			</view>
		</view>

	</view>
</template>

<script setup lang="ts">
	import { defineComponent, onMounted, reactive, ref, computed } from 'vue';
	import { getLangApi, t } from '@/i18n';
	import { onLoad, onShow, onUnload } from '@dcloudio/uni-app';
	import { imgSrc } from '@/api/axios';
	import { getImgUrl } from '@/utils/staticimg';
	import { getRedPagketDetailApi } from '@/api/redPacket';
	import { useTheme } from '@/store/data/theme';

	const mTheme = useTheme();
	const isOrange = computed(() => mTheme.getTheme === 'orange');
	const pageBgStyle = computed(() => isOrange.value ? { backgroundImage: `url(${getImgUrl('@/static/home/orange/hongbao_bg.png')})` } : {});
	const avatarBgStyle = computed(() => isOrange.value ? { backgroundImage: `url(${getImgUrl('@/static/home/orange/hongbao2.png')})` } : {});

	const Id = ref('')
	const pageData = ref({})
	const getRedPagketDetail = async () => {
		const res = await getRedPagketDetailApi({ Id: Id.value })
		if (res.status.Code === "ES_1000") {
			pageData.value = res.data
		}
	}
	const getImageStatic = (src : string) => {
		if (!src || src.indexOf('.') === -1) {
			return getImgUrl(`@/static/lottery/me/head/${src || 0}.png`);
		} else {
			return imgSrc(src)
		}
	}
	onLoad((options) => {
		Id.value = Number(options.Id)
		getRedPagketDetail()
	})
	const goBack = () => {
		uni.navigateBack();
	}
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
		overflow: hidden;
		background: url('@/static/home/hongbao_bg.png') no-repeat;
		background-size: 100% 488rpx;
		position: relative;
	}

	.header {
		width: 100%;
		position: absolute;
		top: 0;
		left: 0;
		z-index: 999;

		.nav-bar {
			padding: 25rpx 30rpx;
		}
	}

	.avatar-wrapper {
		width: 710rpx;
		height: 590rpx;
		margin: 40rpx auto 0;
		background: url('@/static/home/hongbao2.png') no-repeat 20rpx top;
		background-size: 100% 100%;
		overflow: hidden;

		.avatar {
			width: 195rpx;
			height: 195rpx;
			border-radius: 50%;
			margin: 200rpx auto;
			display: block;
		}
	}

	.list-content {
		width: 100%;
		height: calc(100% - 450rpx);
		border-radius: 40rpx;
		background: #fff;
		transform: translateY(-180rpx);

		.static {
			font-size: 30rpx;
			text-align: center;
			color: #b2b3cd;
			margin: 40rpx 0 20rpx;
		}

		.list-item {
			display: flex;
			align-items: center;
			margin: 0 60rpx 20rpx;

			.list-item-right {
				flex: 1;
				display: flex;
				align-items: center;
				padding: 20rpx 0;
				border-bottom: 2rpx solid #f7f8fc;

				.name {
					font-size: 28rpx;
				}

				.time {
					font-size: 24rpx;
					margin-top: 10rpx;
				}

				.money {
					font-size: 32rpx;
					font-weight: 500;
				}
			}

			&:last-of-type {
				.list-item-right {
					border: 0;
				}
			}

		}
	}
</style>