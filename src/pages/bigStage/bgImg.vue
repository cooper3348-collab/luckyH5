<template>
	<umy-theme :show="false">
		<view class="text-[#000] page flex flex-col">
			<!-- 头部导航 -->
			<umy-topbar backgroundColor="#f3f4fa" />
			<nut-navbar :title="$t('更换背景')" custom-color="#464d58">
				<template #left>
					<uni-icons type="left" size="22" color="#464d58 !important" @tap="goBack()"></uni-icons>
				</template>
			</nut-navbar>
			<template v-if="imageList?.length">
				<nut-cell :title="$t('官方固定背景')" round-radius="0" style="background: #f3f4fa; color: #464d58"></nut-cell>
				<view class="flex-1 flex-wrap mx-[20rpx]" style="overflow-y: scroll">
					<image v-for="(item, index) in imageList" :src="imgSrc(item.Image)" :key="item.Image"
						mode="aspectFill" class="w-[170rpx] h-[170rpx] mx-[3rpx] mb-[3rpx] bg-[#efefef]" @tap="
							previewImgRes?.show({
								index: index,
								list: imageList.map((elm) => elm.Image),
								btn: $t('设为背景')
							})
							">
					</image>
				</view>
			</template>

			<nut-cell :title="$t('从手机相册选择')" is-link round-radius="0" style="background: #f3f4fa; color: #464d58"
				@tap="chooseImage()"></nut-cell>
			<umy-previewImg ref="previewImgRes" @select="selectImg"></umy-previewImg>
		</view>
	</umy-theme>
</template>

<script setup lang="ts">
import { t } from '@/i18n';
import { reactive, ref, toRefs, computed } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { uploadFile, imgSrc } from '@/api/axios';
import { getImgUrl } from '@/utils/staticimg';
import { setBgImg, getOfficialBgImg, getHomeSelf } from '@/api/bigStage';
import { startUpload } from '@/utils/uploadFile';
import { userInfoReview } from '@/api/user';
import { useUser } from '@/store';

const previewImgRes = ref(null);
const state = reactive({
	imageList: []
});
const { imageList } = toRefs(state);
const getOfficialBgList = () => {
	getOfficialBgImg().then((res) => {
		if (res.data?.length) {
			state.imageList = res.data;
		}
	});
};
const selectImg = (Image) => {
	if (bgIsReview.value) {
		previewImgRes.value.close();
		return uni.showToast({
			title: t('您有背景图正在审核中，请审核通过后再操作'),
			icon: 'none',
			duration: 3500
		});
	}
	setBg(Image);
};
const chooseImage = () => {
	if (bgIsReview.value) {
		return uni.showToast({
			title: t('您有背景图正在审核中，请审核通过后再操作'),
			icon: 'none',
			duration: 3500
		});
	}
	uni.chooseImage({
		count: 1,
		success: async (res) => {
			const file = res.tempFiles[0];
			const max = 10 * 1024 * 1024;
			if (file.size > max) {
				uni.showToast({ icon: 'none', title: t('图片文件大小不能超过 10Mb') });
				return;
			}
			try {
				const Image = await startUploadFile({
					tempFile: res.tempFiles[0],
					tempFilePath: res.tempFilePaths[0],
					name: res.tempFilePaths[0].split('/').pop() || Date.now().toString(),
					size: res.tempFiles[0].size
				});
				setBg(Image);
			} catch (error) {
				uni.hideLoading();
				uni.showToast({ icon: 'none', title: t('图片上传失败') });
			}
		}
	});
};
const startUploadFile = (
	target: {
		tempFile?: File;
		tempFilePath: string;
		name: string;
		size: number;
	},
	paste?: (s?: string) => void
) => {
	console.log(target);
	return new Promise((resolve, reject) => {
		startUpload(target, {
			start: () => {
				uni.showLoading({
					mask: true,
					title: t('图片上传中')
				});
			},
			end: (e) => {
				if (e.data?.FilePath) {
					resolve(e.data.FilePath);
				} else {
					reject(e);
				}
			}
		});
	});
};
const bgIsReview = ref(false);
const getBgimgReview = () => {
	return new Promise(async (resolve, reject) => {
		userInfoReview({ Typ: 3 }).then((res) => {
			bgIsReview.value = res.data?.IsReview || false;
		});
	});
};
const setBg = async (Image) => {
	try {
		const res = await setBgImg({ Image });
		if (res.status.Code === 'ES_1000') {
			uni.showToast({ title: t('设置成功'), icon: 'none' });
		}

		const stateData = uni.getStorageSync("meState") || {} as any
		stateData.image = Image
		uni.setStorageSync("meState", stateData)
		previewImgRes.value.close();
		setTimeout(() => {
			uni.navigateBack();
		}, 1000);
	} catch (error) {
		console.log(error);
	}
};
const goBack = () => {
	uni.navigateBack();
};
onLoad(() => {
	getOfficialBgList();
	getBgimgReview();
});
</script>

<style lang="scss" scoped>
::v-deep .nut-navbar {
	background: #f3f4fa;
}

html,
body {
	height: 100%;
	padding: 0;
	margin: 0;
}

.page {
	background-color: #ffffff;
	height: 100%;
	overflow: hidden;

	.header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 30rpx 35rpx;
		/* #ifdef APP-PLUS */
		padding-top: var(--status-bar-height);
		/* #endif */
	}
}

:deep(.nut-navbar__title .text) {
	font-size: 36rpx !important;
}
</style>