<template>
	<nut-popup :custom-style="{ width: '100%', height: '100%', zIndex:'99999' }" v-model:visible="showPopup">
		<view class="w-[100%] h-[100%] f-col">
			<umy-topbar backgroundColor="#f3f4fa" />
			<nut-navbar :title="title" custom-color="#464d58">
				<template #left>
					<uni-icons type="left" size="22" color="#464d58 !important" @tap="showPopup=false"></uni-icons>
				</template>
			</nut-navbar>
			<view class="flex-1 f-col w-[100%] bg-[#000]" @tap="showPopup=false">
				<swiper class="w-[100%] flex-1" circular :current="index" @change="intervalChange">
					<swiper-item v-for="item in list" :key="item" class="f-row f-cc">
						<!-- #ifdef APP-PLUS -->
					<scroll-view scroll-y="true" class="w-[100%] h-[100%]" @longpress.stop="onLongPress">
						<view style="min-height: 100%; display: flex; align-items: center; justify-content: center;">
							<image :src="imgSrc(item)" mode="widthFix" class="w-[100%]"></image>
						</view>
					</scroll-view>
					<!-- #endif -->
					<!-- #ifdef H5 -->
					<scroll-view scroll-y="true" class="w-[100%] h-[100%]">
						<view style="min-height: 100%; display: flex; align-items: center; justify-content: center;">
							<img :src="imgSrc(item)" class="w-[100%] save-img" draggable="false"
								@touchstart="startLongPress"
								@touchend="cancelLongPress"
								@touchmove="cancelLongPress"
								@mousedown="startLongPress"
								@mouseup="cancelLongPress"
								@mouseleave="cancelLongPress"
							/>
						</view>
					</scroll-view>
						<!-- #endif -->
					</swiper-item>
				</swiper>
				<view v-if="btn" @tap.stop="selectImg" class="w-[100%] h-[200rpx] flex f-cc">
					<view class="btn">
						{{btn}}
					</view>
				</view>
			</view>
		</view>
	</nut-popup>

	<!-- 长按保存 ActionSheet -->
	<nut-popup v-model:visible="showSaveSheet"  position="bottom" round :custom-style="{ background:'white',zIndex: '999999' }">
		<view class="bg-[white] ">
			<view class="pt-[10rpx] ">
				<view class="uni-actionsheet__cell" @tap="saveCurrentImage">{{ t('保存图片') }}</view>
			</view>
      <view class="w-[100%] h-[10rpx] bg-[#EDEDED]"/>
			<view class="pt-[10rpx] " @tap="showSaveSheet = false">
				<view class="uni-actionsheet__cell cancel-cell text-[#B59B9A]">{{ t('取消') }}</view>
			</view>
		</view>
	</nut-popup>

</template>

<script setup lang="ts">
	import { t } from "@/i18n";
	import {  ref } from 'vue'
	import {imgSrc } from '@/api/axios';
	const showPopup = ref(false)
	const datas = ref({})
	const list = ref([])
	const index = ref(0)
	const title = ref('')
	const btn = ref('')
	const emit = defineEmits(['select'])
	const show = (data) => {
		datas.value = data
		list.value = data.list
		index.value = data.index
		if (data.title) {
			title.value = data.title
		} else {
			title.value = `${data.index + 1}/${data.list.length}`
		}
		data.btn && (btn.value = data.btn)
		showPopup.value = true
	}

	const intervalChange = (e) => {
		index.value = e.detail.current
		if (!datas.title) {
			title.value = `${e.detail.current + 1}/${list.value.length}`
		}
	}
	const selectImg = () => {
		const img = list.value[index.value]
		emit('select', img)
	}
	const close = () => {
		showPopup.value = false
	}

	// 长按保存
	const showSaveSheet = ref(false)
	const onLongPress = () => {
		showSaveSheet.value = true
	}

	// #ifdef H5
	let longPressTimer: any = null
	let isTouchEvent = false
	const startLongPress = (e: any) => {
		// 移动端 touch 触发时，忽略随后触发的 mousedown，防止双触发
		if (e.type === 'touchstart') {
			isTouchEvent = true
		} else if (e.type === 'mousedown' && isTouchEvent) {
			return
		}
		// iOS Safari 原生长按菜单可直接保存，无需弹 ActionSheet
		if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) return
		clearTimeout(longPressTimer)
		longPressTimer = setTimeout(() => {
			onLongPress()
			longPressTimer = null
		}, 500)
	}
	const cancelLongPress = () => {
		clearTimeout(longPressTimer)
		longPressTimer = null
		setTimeout(() => { isTouchEvent = false }, 300)
	}
	// #endif

	const saveCurrentImage = () => {
    uni.showLoading()
		showSaveSheet.value = false
		const url = imgSrc(list.value[index.value])

		// #ifdef APP-PLUS
		uni.downloadFile({
			url,
			success: (res) => {
				if (res.statusCode === 200) {
					uni.saveImageToPhotosAlbum({
						filePath: res.tempFilePath,
						success: () => uni.showToast({ title: t('保存成功'), icon: 'none' }),
						fail: () => uni.showToast({ title: t('保存失败'), icon: 'none' })
					})
				}
			},
			fail: () => uni.showToast({ title: t('下载失败'), icon: 'none' })
		})
		// #endif

		// #ifdef H5
		fetch(url)
			.then(r => r.blob())
			.then(blob => {
				const blobUrl = URL.createObjectURL(blob)
				const a = document.createElement('a')
				a.href = blobUrl
				a.download = 'image.jpg'
				a.click()
				URL.revokeObjectURL(blobUrl)
			})
			.catch(() => uni.showToast({ title: t('保存失败'), icon: 'none' }))
		// #endif
	}

	defineExpose({
		show,
		close
	})
</script>

<style lang="scss" scoped>
	::v-deep .nut-navbar {
		background: #f3f4fa;
	}

	.btn {
		padding: 20rpx 40rpx;
		background: #234cff;
		border-radius: 10rpx;
		color: #fff;
		font-size: 30rpx;
	}

	.orange .btn {
		background: #fc5800;
	}

	.uni-actionsheet {
		padding-bottom: env(safe-area-inset-bottom);

		&__menu,
		&__action {
			background: #fff;
			border-radius: 12rpx;
			margin: 0 20rpx;
			overflow: hidden;
		}

		&__action {
			margin-top: 12rpx;
			margin-bottom: 20rpx;
		}

		&__cell {
			text-align: center;
			padding: 28rpx 0;
			font-size: 32rpx;
			color: #333;

			& + & {
				border-top: 1rpx solid #f0f0f0;
			}
		}

		.cancel-cell {
			color: #ff3b30;
		}
	}
  .save-img {

    /* ⭐ iOS 长按必备 */
    -webkit-touch-callout: default;
    -webkit-user-select: none;
  }
</style>
