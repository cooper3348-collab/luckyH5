<template>
  <umy-theme class="text-[#000]" :show="false">
		<view class="nav-bar flex j-s-e f-a-c" :class="{scroll:headScrollSty}">
			<uni-icons type="left" size="22" @tap="goBack()"
				:color="headScrollSty || !userInfo.Image?'#464d58 !important':'#fff !important'"></uni-icons>
			<navigator v-if="!Uid" url="/pages/bigStage/msg" hover-class="none">
				<image src="/src/static/bigStage/icon/news.png" mode="" class="w-[37rpx] h-[31rpx] icons"></image>
			</navigator>
		</view>
		<scroll-view scroll-y class="h-[100%]" @scrolltolower="scrolltolower" @scroll="scroll">
			<view class="w-[100%] h-[480rpx] bg-[#eef0f8]" style="position: relative">
				<image v-show="userInfo.Image" :src="imgSrc(userInfo.Image)" mode="aspectFill"
					class="w-[100%] h-[100%]"></image>
			</view>
			<!-- 头像 -->
			<view class="f-col f-a-e mr-[40rpx] mt-[-95rpx]">
       <view class="f-row z-[10] f-a-c">
         <text class="fz-18 font-[700] text-[white] mr-[10rpx] mt-[10rpx]">{{userInfo.NickName}}</text>
         <image :src="getImageStatic(userInfo.Head)" mode="aspectFill" class="w-[138rpx] h-[138rpx] rounded-[26rpx]"
                 />
       </view>
				<text class="avatar-hint">{{ userInfo.Content || $t('暂未设置个性签名') }}</text>
			</view>

			<!-- 动态列表 -->
			<view class="dynamic-list mt-[40rpx]" v-if="dynamicList.length">
				<view class="flex mb-[40rpx]" v-for="(item, index) in dynamicList" :key="item.CreatedAt">
					<view class="date-label">
						<text v-if="formatDate(item.CreatedAt).length === 1"
							style="font-size: 34rpx;">{{ formatDate(item.CreatedAt)[0] }}</text>
						<template v-else>
							<text style="font-size: 36rpx;" class="mr-[2rpx]">{{ formatDate(item.CreatedAt)[1] }}</text>
							<text style="font-size: 26rpx;">{{ formatDate(item.CreatedAt)[0] }}{{$t('月')}}</text>
						</template>
					</view>
					<view class="flex-1">
						<navigator v-if="!Uid" url="/pages/bigStage/publish" hover-class="none">
							<image v-if="index === 0" src="/src/static/bigStage/icon/camera.png" mode="aspectFill"
								class="w-[146rpx] h-[146rpx]">
							</image>
						</navigator>
						<navigator v-for="list in item.list" :key="list.Id" hover-class="none"
							:url="`/pages/bigStage/dawutai_xiangqing?dynamicId=${list.Id}`">
							<view class="dynamic-content flex mb-[20rpx]"
								:class="list.ImageAs?.length ? 'mt-[0]' : 'mt-[6rpx]'">
								<view v-if="list.ImageAs?.length" class="w-[146rpx] pt-[10rpx]">
									<view v-if="list.ImageAs?.length === 1" class="w-[146rpx] h-[146rpx]">
										<image v-if="isImage(list.ImageAs[0])" :src="list.ImageAs[0]" mode="aspectFill"
											class="w-[100%] h-[100%]">
										</image>
										<!-- #ifdef H5 -->
										<video v-if="isVideo(list.ImageAs[0])" :src="list.ImageAs[0]" :controls="false"
											:show-center-play-btn="false" class="w-[146rpx] h-[146rpx]"></video>
										<!-- #endif -->
										<!-- #ifdef APP-PLUS -->
										<umy-videocover v-if="isVideo(list.ImageAs[0])" :src="list.ImageAs[0]"
											class="w-[146rpx] h-[146rpx]"></umy-videocover>
										<!-- #endif -->
									</view>
									<view v-else class="flex flex-wrap j-s-e">
										<image v-for="img in list.ImageAs.slice(0,4)" :key="img" :src="img"
											mode="aspectFill" class="w-[72rpx] h-[72rpx] mb-[2rpx]">
										</image>
									</view>
								</view>

								<div class="flex-1 f-col" :class="list.ImageAs?.length ? 'ml-[10rpx]' : 'mt-[0]'">
									<view class="comment flex-1">
										<nut-ellipsis :content="list.Content"
											:rows="list.ImageAs?.length === 2 ? 1 : 3"></nut-ellipsis>
									</view>

									<view v-if="list.ImageAs?.length && isImage(list.ImageAs[0])" class="count">
										{{ $t('共') }}{{ list.ImageAs.length }}{{ $t('张') }}
									</view>
								</div>

							</view>
						</navigator>
					</view>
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


  </umy-theme>

</template>

<script setup lang="ts">
	import dayjs from 'dayjs';
	import { t } from "@/i18n";
	import { defineComponent, onUnmounted, provide, ref } from 'vue';
	import { onLoad, onShow, onReachBottom, onPageScroll, onHide } from '@dcloudio/uni-app';
	import { imgSrc } from '@/api/axios';
	import { getImgUrl } from '@/utils/staticimg';
	import { isImage, isVideo } from '@/utils/fileType'
	import { getSelfDynamicList, getHomeSelf, getOtherDynamicList } from '@/api/bigStage'
	interface ListItem {
		list : Array<ODynamicPageRow>
		CreatedAt : string
	}
	const Uid = ref(0)
	const userInfo = ref({} as OuserInfoRow)
	const dynamicList = ref([] as ListItem[])
	const Idx = ref(1)
	const loadMore = ref(false)
	const noMore = ref(false)
	const headScrollSty = ref(false)
	function formatDate(date : string) {
		const today = dayjs(); // 获取当前日期和时间
		const targetDate = dayjs(date); // 转换输入的日期为dayjs对象
		const yesterday = today.subtract(1, 'day'); // 昨天的日期

		if (targetDate.isSame(today, 'day')) {
			return [t('今天')];
		} else if (targetDate.isSame(yesterday, 'day')) {
			return [t('昨天')];
		} else {
			return [(targetDate.month() + 1).toString().padStart(2, '0'), targetDate.date().toString().padStart(2, '0')]
		}
	}
	function getNowDate() {
		const now = dayjs();
		const year = now.format('YYYY');
		const month = now.format('MM');
		const day = now.format('DD');
		return `${year}-${month}-${day}`;
	}
	const getPageList = async () => {
		Idx.value > 1 && (loadMore.value = true)
		if (Uid.value) {
			getOtherDynamicList({
				Idx: Idx.value,
				Size: 10,
				Uid: Uid.value
			}).then(res => {
				const pageList = Idx.value === 1 ? [] : dynamicList.value
				if (res.data.Rows?.length) {
					setDynamicList(pageList, res.data.Rows)
				} else {
					noMore.value = true
				}
			}).finally(() => {
				loadMore.value = false
			})

		} else {
			getSelfDynamicList({
				Idx: Idx.value,
				Size: 10,
			}).then(res => {
				const pageList = Idx.value === 1 ? [{
					CreatedAt: getNowDate(),
					list: []
				}] : dynamicList.value
				if (res.data.Rows?.length) {
					setDynamicList(pageList, res.data.Rows)
				} else {
					dynamicList.value = pageList
					noMore.value = true
				}
			}).finally(() => {
				loadMore.value = false
			})

		}
	}
	function setDynamicList(pageList, data) {
		data.forEach(item => {
			const CreatedAt = item.CreatedAt.substring(0, 10)
			if (item.ImageAs?.length) {
				item.ImageAs = item.ImageAs.map(img => {
					return imgSrc(img)
				})
			}

			if (pageList.length) {
				if (pageList[pageList.length - 1].CreatedAt === CreatedAt) {
					pageList[pageList.length - 1].list.push(item)
				} else {
					pageList.push({
						CreatedAt,
						list: [item]
					})
				}
			} else {
				pageList.push({
					CreatedAt,
					list: [item]
				})
			}
		})
		Idx.value === 1 && (dynamicList.value = pageList)
		noMore.value = data.length < 10
	}

	const scrolltolower = () => {
		if (!noMore.value && !loadMore.value) {
			Idx.value++
			getPageList()
		}
	}
	const scroll = (e : any) => {
		const scrollTop = e.detail.scrollTop
		if (scrollTop > 150) {
			headScrollSty.value = true
		} else {
			headScrollSty.value = false
		}
	}
	const getUserInfo = async () => {
		const res = await getHomeSelf()
		userInfo.value = res.data
	}
	const getImageStatic = (src : string) => {
		if (!src || src.indexOf('.') === -1) {
			return getImgUrl(`@/static/lottery/me/head/${src || 0}.png`);
		} else {
			return imgSrc(src)
		}
	}
	function goBack() {
		uni.navigateBack();
	}
	const pageInte = () => {
		Idx.value = 1
		getPageList()
	}
	onLoad((options) => {
		console.log(options)
		if (options) {
			if (options.userInfo) {
				userInfo.value = JSON.parse(decodeURIComponent(options.userInfo))
        console.log(userInfo)
			} else {
				getUserInfo()
			}
			options.Uid && (Uid.value = Number(options.Uid))
		}
		pageInte()
	})
	onShow(() => {
		uni.$on('refreshPage', (shouldRefresh) => {
			if (shouldRefresh) {
				pageInte(); // 执行刷新操作
				uni.$off('refreshPage'); // 解除监听器，防止内存泄漏
			}
		});
	})
</script>

<style lang="scss" scoped>
	.dynamic-page {
		background-color: #fff;

	}

	.nav-bar {
		width: 100%;
		padding: 25rpx 35rpx 25rpx 30rpx;
		position: absolute;
		top: 0;
		left: 0;
		z-index: 999;
		// transition: all 0.3s;
		/* #ifdef APP-PLUS */
		padding-top: var(--status-bar-height);
		/* #endif */

		&.scroll {
			background-color: #f3f4fa;
		}
	}

	.back-icon {
		font-size: 40rpx;
		color: #333;
		position: absolute;
		left: 30rpx;
	}

	.title {
		flex: 1;
		text-align: center;
		font-size: 32rpx;
		font-weight: bold;
	}


	.avatar-hint {
		font-size: 20rpx;
		color: #a0adc3;
		margin-top: 5rpx;
	}

	.year-title {
		padding: 30rpx;
		font-size: 40rpx;
		font-weight: bold;
		color: #333;
	}

	.dynamic-list {
		padding: 0 30rpx;
	}

	.date-label {
		width: 120rpx;
		font-size: 28rpx;
		color: #333;
		font-weight: bold;
	}

	.dynamic-content {
		flex: 1;
	}

	.no-content {
		color: #666;
		font-size: 28rpx;
	}


	.comment {
		font-size: 28rpx;
		color: #0c0c0c;
	}

	.count {
		font-size: 24rpx;
		color: #999;
	}
</style>
