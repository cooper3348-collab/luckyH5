<template>
	<umy-theme class="text-[#000]" :show="false">
		<view class="nav-bar flex j-s-e f-a-c">
			<uni-icons class="icons" type="left" size="22" @tap="goBack()"></uni-icons>
			<view class="">
				{{$t('详情')}}
			</view>
			<view class="" style="font-size: 26rpx;" @tap="clearMsg()">{{$t('清空')}}</view>
		</view>
		<scroll-view scroll-y class="scroll-view">
			<view class="flex list" v-for="(item,index) in pageList" :key="index">
				<image :src="getImageStatic(item.Head)" mode="aspectFill" class="w-[82rpx] h-[82rpx]"
					@tap="goHomePage(item.Uid)" style="border-radius: 50%;" />
				<view class="flex-1 ml-[22rpx] mr-[30rpx] ">
					<view class="text-[#6371a1]" @tap="goHomePage(item.Uid)">{{item.Nickname}}</view>
					<view class="word-break mt-[15rpx] mb-[20rpx]" @tap="godDnamicDetail(item.StageDynamicId)">
						<uni-icons v-if="item.Typ === 3" type="heart" size="18" color="#69709f !important"></uni-icons>
						<text v-else-if="item.Typ === 4" class="text-[red]">{{$t('驳回')}}：{{item.Content}}</text>
						<text v-else>{{item.Content}}</text>
					</view>
					<view class="text-[#aeadad]" style="font-size: 25rpx;">{{item.CreatedAt}}</view>
				</view>
				<view @tap="godDnamicDetail(item.StageDynamicId)">
					<template v-if="item.Image" class="">
						<image v-if="isImage(item.Image)" :src="imgSrc(item.Image)" mode="aspectFill"
							class="w-[168rpx] h-[168rpx]">
						</image>
						<!-- #ifdef H5 -->
						<video v-if="isVideo(item.Image)" :src="imgSrc(item.Image)" :controls="false"
							:show-center-play-btn="false" class="w-[168rpx] h-[168rpx]"></video>
						<!-- #endif -->
						<!-- #ifdef APP-PLUS -->
						<umy-videocover v-if="isVideo(item.Image)" :src="imgSrc(item.Image)"
							class="w-[168rpx] h-[168rpx]"></umy-videocover>
						<!-- #endif -->
					</template>
					<view v-else
						class="flex f-cc w-[168rpx] h-[168rpx] bg-[#f3f4fa] pl-[24rpx] pr-[24rpx] text-[#565962] word-break"
						style="overflow:hidden;font-size: 24rpx;">
						{{item.DynamicContent?.substring(0,15)}}
					</view>
				</view>
			</view>
			<!-- 底部提示 -->
			<view class="end-hint">
				<text>{{ $t('没有更多了') }}</text>
			</view>
		</scroll-view>


	</umy-theme>
</template>

<script setup lang="ts">
	import dayjs from 'dayjs';
	import { t } from "@/i18n";
	import { defineComponent, provide, ref } from 'vue';
	import { onLoad, onShow } from '@dcloudio/uni-app';
	import { imgSrc } from '@/api/axios';
	import { isImage, isVideo } from '@/utils/fileType'
	import { getImgUrl } from '@/utils/staticimg';
	import { getUnreadList, setReadMsg } from '@/api/bigStage'

	const pageList = ref([] as ODynamicUnreadPageRow[])

	const getPageList = async () => {
		const res = await getUnreadList()
		pageList.value = res.data
		res.data.length && setReadMsg()
	}
	const clearMsg = async () => {
		uni.showModal({
			title: t('提示'),
			content: t('确定清空消息？'),
			success: async (res) => {
				if (res.confirm) {
					const res = await setReadMsg()
					if (res.status.Code === "ES_1000") {
						uni.showToast({ title: t('清空成功'), icon: 'none' })
						pageList.value = []
					}
				}
			}
		})
	}
	const getImageStatic = (src : string) => {
		if (!src || src.indexOf('.') === -1) {
			return getImgUrl(`@/static/lottery/me/head/${src || 0}.png`);
		} else {
			return imgSrc(src)
		}
	}
	function goHomePage(Uid : number) {
		uni.navigateTo({
			url: `/pages/bigStage/homepage?Uid=${Uid}`
		})
	}
	function godDnamicDetail(StageDynamicId : number) {
		uni.navigateTo({
			url: `/pages/bigStage/dawutai_xiangqing?dynamicId=${StageDynamicId}`
		})
	}
	function goBack() {
		uni.navigateBack();
	}
	onLoad(() => {
		getPageList()
	})
</script>

<style lang="scss" scoped>
	.dynamic-page {
		background-color: #fff;
		color: #464d58;
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		overflow: hidden;
	}

	.nav-bar {
		width: 100%;
		padding: 25rpx 35rpx 25rpx 30rpx;
		background-color: #f3f4fa;

		/* #ifdef APP-PLUS */
		padding-top: var(--status-bar-height);
		/* #endif */
	}

	.scroll-view {
		height: calc(100% - 98rpx);
	}

	.list {
		padding: 40rpx 30rpx 40rpx 40rpx;
		border-bottom: 1rpx solid #eee;
	}

	.end-hint {
		text-align: center;
		color: #999;
		font-size: 24rpx;
		padding: 30rpx 0;
	}
</style>
