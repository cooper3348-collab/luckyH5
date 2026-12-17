<template>
	<umy-theme  :show="false">
		<scroll-view scroll-y class="h-full">
			<!-- 头部导航 -->
			<view class="header">
				<view class="cancel-btn" @click="goBack">{{ $t('取消') }}</view>
				<view class="publish-btn flex f-cc" @click="publishPost">{{ $t('发表') }}</view>
			</view>

			<!-- 输入框区域 -->
			<view class="input-area">
				<nut-textarea v-model="data.postContent" :placeholder="$t('这一刻的想法') + '......'" autosize
					placeholder-class="placeholder-style" />
			</view>

			<!-- 图片上传区域 -->
			<view class="upload-area flex flex-wrap">
				<template v-if="data.uploadType === 'image' && data.fileList.length">
					<view class="item" v-for="(item, index) in data.fileList" :key="item">
						<image :src="item.tempFilePath" mode="aspectFill" class="w-[100%] h-[100%]"
							@click="previewImage(index)"> </image>
						<view class="delete-icon" @tap.stop="deleteFile(index)">×</view>
					</view>
				</template>
				<view class="item item-video" v-if="data.uploadType === 'video' && data.fileList.length">
					<!-- #ifdef APP-PLUS -->
					<DomVideoPlayer :src="data.fileList[0].tempFilePath" controls
						style="width: 350rpx; height: 350rpx" />
					<!-- #endif -->
					<!-- #ifndef APP-PLUS -->
					<video :src="data.fileList[0].tempFilePath" style="width: 350rpx; height: 350rpx"
						@loadedmetadata="checkDuration"></video>
					<!-- #endif -->
					<view class="delete-icon" @tap.stop="deleteFile(0)">×</view>
				</view>
				<view v-if="showUpload" class="item upload flex f-cc" @click="uploadHandle">
					<view class="plus-icon">+</view>
				</view>
			</view>

			<!-- 活动打赏提示 -->
			<view class="reward-tip">
				<view class="gift-icon">
					<image src="/src/static/bigStage/icon/gift.png" mode="aspectFit"></image>
				</view>
				<view class="tip-content">
					<view class="tip-title">{{ $t('动态打赏') }}</view>
					<view class="tip-desc">{{ $t('满足当日存款') }}{{data.rewardCfg.Amount}}{{ $t('或者最近三天存款') }}{{data.rewardCfg.Amount3}}{{ $t('元') }}</view>
				</view>
			</view>
			<nut-popup position="bottom" round :safe-area-inset-bottom="true" v-model:visible="data.selectType">
				<view class="upload-select">
					<view class="flex f-cc" @click="chooseImage()">{{ $t('上传图片') }}</view>
					<view class="flex f-cc" @click="chooseVideo()">{{ $t('上传视频') }}</view>
				</view>
			</nut-popup>
		</scroll-view>
	</umy-theme>
</template>

<script setup lang="ts">
	import { t } from '@/i18n';
	import { computed, reactive, ref, watch } from 'vue';
	import { isImage, isVideo } from '@/utils/fileType';
	import { addDynamic, getStageDynamicRewardCfgApi } from '@/api/bigStage';
	import { uploadFile, imgSrc } from '@/api/axios';
	import { pasteConten, startUpload } from '@/utils/uploadFile';
import { onLoad } from '@dcloudio/uni-app';

	const data = reactive({
		postContent: '',
		selectType: false,
		uploadType: '',
		fileList: [],
		uploadStatus: {
			uploading: false,
			progress: 0,
			total: 0
		},
		rewardCfg:{}
	});

	watch(
		() => data.fileList,
		(newVal) => {
			console.log(newVal);
			if (newVal.length === 0) {
				data.uploadType = '';
			}
		},
		{ deep: true }
	);
	onLoad(()=>{
		getStageDynamicRewardCfg()
	})
	const getStageDynamicRewardCfg = () => {
		getStageDynamicRewardCfgApi({
			StageDynamicId:0
		}).then(res => {
			data.rewardCfg = res.data
		})
	}
	const showUpload = computed(() => {
		if (data.uploadType === 'image') {
			return data.fileList.length < 9;
		} else if (data.uploadType === 'video') {
			return data.fileList.length < 1;
		} else {
			return true;
		}
	});

	// 上传单个文件并返回Promise
	const startUploadFile = (
		target : {
			tempFile ?: File;
			tempFilePath : string;
			name : string;
			size : number;
		},
		paste ?: (s ?: string) => void
	) => {
		console.log(target);
		return new Promise((resolve, reject) => {
			startUpload(target, {
				start: () => {
					uni.showLoading({
						mask: true,
						title: t(data.uploadType === 'image' ? '正在上传图片' : '正在上传视频')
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
	// 批量上传所有文件
	const uploadAllFiles = () => {
		// 创建所有文件的上传Promise数组
		const uploadPromises = data.fileList.map((elm) => {
			return startUploadFile(elm).then((path) => {
				return path;
			});
		});

		// 使用Promise.all等待所有上传完成
		return Promise.all(uploadPromises);
	};

	const publishPost = () => {
		if (!data.postContent) {
			uni.showToast({
				title: t('请输入内容'),
				icon: 'none'
			});
			return;
		}

		// 这里添加发布逻辑
		uni.showLoading({ title: t('发布中...') });

		// 如果有图片/视频需要先上传
		if (data.fileList.length > 0) {
			uploadAllFiles()
				.then((uploadedFiles) => {
					// 上传成功后发布动态
					addDynamic({
						Content: data.postContent,
						ImageAs: uploadedFiles
					})
						.then((res) => {
							if (res.status.Code === 'ES_1000') {
								uni.showToast({
									title: t('发布成功'),
									icon: 'success'
								});
								setTimeout(() => {
									uni.$emit('refreshPage', true);
									uni.navigateBack();
								}, 1000)
							}
						})
						.catch((err) => {
							uni.showToast({
								title: t('发布失败'),
								icon: 'none'
							});
						});
				})
				.catch((err) => {
					uni.showToast({
						title: t('上传失败'),
						icon: 'none'
					});
				});
		} else {
			// 无图片/视频，直接发布
			addDynamic({
				Content: data.postContent,
				ImageAs: ''
			}).then((res) => {
				if (res.status.Code === 'ES_1000') {
					uni.showToast({ title: t('发布成功') });
					setTimeout(() => {
						uni.$emit('refreshPage', true);
						uni.navigateBack();
					}, 1000)
				}
			});
		}
	};
	const uploadHandle = () => {
		if (!data.uploadType) {
			data.selectType = true;
		} else if (data.uploadType === 'image') {
			chooseImage();
		}
	};
	const chooseImage = () => {
		data.selectType = false;
		uni.chooseImage({
			count: 9 - data.fileList.length,
			success: (res) => {
				console.log(res);
				// 检查每张图片大小是否超过5Ms
				const maxSize = 5 * 1024 * 1024;
				if (res.tempFiles?.length) {
					let sizeErrMsg = '';
					res.tempFiles.forEach((item, index) => {
						if (item.size <= maxSize) {
							data.uploadType = 'image';
							data.fileList.push({
								tempFile: item,
								tempFilePath: res.tempFilePaths[index],
								name: res.tempFilePaths[index].split('/').pop() || Date.now().toString(),
								size: item.size
							});
						} else {
							sizeErrMsg = t('单张图片不能超过5M');
						}
					});
					if (sizeErrMsg) {
						uni.showToast({
							title: sizeErrMsg,
							icon: 'none',
							duration: 3000
						});
					}
				}
			}
		});
	};
	// 预览图片
	const previewImage = (index : number) => {
		uni.previewImage({
			urls: data.fileList.map((elm) => elm.tempFilePath),
			current: index
		});
	};
	// 删除图片
	const deleteFile = (index : number) => {
		data.fileList.splice(index, 1);
	};
	const chooseVideo = () => {
		data.selectType = false;
		uni.chooseVideo({
			maxDuration: 30,
			sourceType: ['album', 'camera'],
			compressed: false,
			success: (res) => {
				console.log(res);
				// 检查视频大小是否超过15M
				const maxSize = 15 * 1024 * 1024;
				if (res.size > maxSize) {
					uni.showToast({
						title: t('视频不能超过15M'),
						icon: 'none',
						duration: 3000
					});
					return;
				}

				data.uploadType = 'video';

				const fileName = res.tempFilePath.split('/').pop();
				const { tempFile, tempFilePath, name = Date.now() + '.' + fileName, size } = res;
				data.fileList.push({ tempFile, tempFilePath, name, size });
			}
		});
	};
	function checkDuration(e) {
		console.log(e.detail.duration);
		if (e.detail.duration > 30) {
			uni.showToast({
				title: t('视频不能超过30秒'),
				icon: 'none'
			});
			data.fileList = [];
		}
	}

	const goBack = () => {
		uni.navigateBack();
	};
</script>

<style scoped lang="scss">
	.publish-page {
		background-color: #ffffff;
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		overflow: hidden;
	}

	.header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 30rpx 35rpx;
		/* #ifdef APP-PLUS */
		padding-top: var(--status-bar-height);
		/* #endif */
	}

	.cancel-btn {
		font-size: 29rpx;
		color: rgba(0, 0, 0, 0.62);
	}

	.publish-btn {
		width: 81rpx;
		height: 41rpx;
		object-fit: contain;
		border-radius: 9rpx;
		background-color: #8f34f5;
		color: #fff;
		font-size: 28rpx;
	}
	.orange .publish-btn {
		background-color: #fc5800;
	}

	.input-area {
		margin: 0 36rpx;
		border-bottom: 1px solid #f0f0f0;
	}

	.thought-input {
		width: 100%;
		font-size: 28rpx;
	}

	.placeholder-style {
		color: #cccccc;
	}

	.upload-area {
		// padding: 20rpx 30rpx;
		margin: 60rpx 50rpx 0;
		position: relative;

		.item {
			width: 200rpx;
			height: 200rpx;
			margin-right: 20rpx;
			margin-bottom: 20rpx;
			background-color: #f5f5f5;
			position: relative;
			border-radius: 8rpx;
			// overflow: hidden;

			.delete-icon {
				position: absolute;
				top: -15rpx;
				right: -15rpx;
				width: 35rpx;
				height: 35rpx;
				background-color: rgba(0, 0, 0, 0.6);
				color: #fff;
				border-radius: 50%;
				display: flex;
				justify-content: center;
				align-items: center;
				font-size: 32rpx;
				z-index: 6;
			}

			&:nth-of-type(3n) {
				margin-right: 0;
			}
		}

		.item-video {
			width: 350rpx;
			height: 350rpx;
			background: #333;
		}

		.upload {
			background-color: #f0f0f0;

			.plus-icon {
				font-size: 60rpx;
				color: #999;
			}
		}
	}

	.reward-tip {
		padding: 20rpx 50rpx;
		background-color: #ffffff;
		display: flex;
		align-items: center;
	}

	.gift-icon {
		width: 64rpx;
		height: 64rpx;
		margin-right: 10rpx;
	}

	.gift-icon image {
		width: 100%;
		height: 100%;
	}

	.tip-content {
		flex: 1;
	}

	.tip-title {
		font-size: 28rpx;
		color: #333;
		font-weight: bold;
	}

	.tip-desc {
		font-size: 24rpx;
		color: #ff4d4f;
		margin-top: 5rpx;
	}

	.upload-select {
		background-color: #fff;
		padding: 20rpx 0;
		border-radius: 20rpx 20rpx 0 0;

		view {
			height: 100rpx;
			font-size: 32rpx;
			color: #333;

			&:nth-child(1) {
				border-bottom: 1px solid #f0f0f0;
			}
		}
	}
</style>
