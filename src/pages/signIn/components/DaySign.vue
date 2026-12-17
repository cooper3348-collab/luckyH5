<template>
	<view class="day-content flex f-w">
		<view v-for="(item,index) in dataList" :key="index" class="item" @click="handleClick(item)">
			<view class="item-content">
				<view class="Amount">
					<text v-if="item.Amount">+{{item.Amount}}</text>
					<text v-if="item.Status===3">{{$t('补签')}}</text>
				</view>
				<view class="Status">
					<view v-if="item.Status === 1" class="signed">
						<nut-icon name="Check" custom-color="#fc8424" size="24rpx"></nut-icon>
					</view>
					<image v-else src="/src/static/signIn/sign-bi.png" mode="aspectFit" class="w-[48rpx] h-[48rpx]">
					</image>
				</view>
				<view class="Day" :class="{IsToday:item.IsToday}">
					<text v-if="item.IsToday">{{$t('今天')}}</text>
					<text v-else>{{item.Day}}{{$t('天')}}</text>
				</view>
			</view>
			<view v-if="index < (dataList.length-1) && (index+1) % 6 !== 0" class="bg-line"
				:class="{isSign: dataList[index+1].Status === 2}"></view>
		</view>
	</view>
</template>

<script setup lang="ts">
	import {
		getLangApi,
		t
	} from '@/i18n';
	import {
		computed
	} from 'vue';
	import { signInMakeUpApi } from '@/api/signIn'
	const emits = defineEmits(['refresh'])
	const props = defineProps({
		list: {
			type: Array,
			default: () => []
		}
	})
	const dataList = computed(() => props.list)
	const handleClick = (item) => {
		if (item.Status === 3) {
			signInMakeUpApi()
				.then(res => {
					emits('refresh')
					uni.showToast({
						title: t('补签成功'),
						icon: 'success'
					})
				})
		}
	}
</script>

<style lang="scss" scoped>
	.day-content {
		width: 660rpx;
		margin: 50rpx auto 20rpx;

		.item {
			width: 110rpx;
			height: 138rpx;
			margin-bottom: 10rpx;
			position: relative;

			&-content {
				position: absolute;
				top: 0;
				right: 0;
				bottom: 0;
				left: 0;
				z-index: 2;

				>view {
					width: 100%;
					display: flex;
					justify-content: center;
					align-items: center;
					z-index: 2;
				}

				.Amount {
					color: #d4512c;
					font-size: 26rpx;
					height: 40rpx;
				}

				.Status {
					.signed {
						width: 48rpx;
						height: 48rpx;
						border: solid 4rpx #ffd84f;
						background-color: #f9e683;
						display: flex;
						align-items: center;
						justify-content: center;
						border-radius: 50%;
					}

					>image {
						transform: scale(1.1);
					}
				}

				.Day {
					margin-top: 10rpx;
					font-size: 26rpx;
					height: 40rpx;
					color: #999999;
				}

				.IsToday {
					width: 90rpx;
					margin: 10rpx auto 0;
					background: #FF6C00;
					color: #fff;
					border-radius: 20rpx;
				}
			}




			.bg-line {
				position: absolute;
				width: 100%;
				height: 10rpx;
				background: #E5E5E5;
				top: 60rpx;
				left: 50%;
				z-index: 1;

				&.isSign {
					background: rgb(255, 175, 71);
				}
			}
		}
	}
</style>