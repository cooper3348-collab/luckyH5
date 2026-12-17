<template>
	<view class="action-menu" @click.stop style="display: flex;  justify-content: center; align-items: center;">
		<view class="menu-item text-action-menu-item" @click="$emit('like')" style="margin-right: 20rpx;">
			<uni-icons type="heart" size="16" v-if="props.IsLike==false"></uni-icons>
			<text style="margin-left: 10rpx;" v-if="props.IsLike==false">{{$t('赞')}}</text>

			<uni-icons type="heart-filled" color="#F56C6C !important" size="16" v-if="props.IsLike"></uni-icons>
			<text style="margin-left: 10rpx;" v-if="props.IsLike==true">{{$t('取消赞')}}</text>
		</view>
		<view class="menu-item text-action-menu-item" style="border-left: 1rpx solid #000; height: 30rpx;width: 1rpx;"></view>
		<view class="menu-item text-action-menu-item" @click="$emit('comment')" style="margin-left: 20rpx;">
			<uni-icons type="chat" size="18"></uni-icons>
			<text style="margin-left: 10rpx;">{{$t('评论')}}</text>
		</view>


	</view>
</template>

<script setup>
	import {
		t
	} from '@/i18n';
	import {
		ref,
		watch
	} from 'vue';
	const props = defineProps({
		Id: {
			type: Number,
			default: 0
		},
		Uid: {
			type: Number,
			default: 0
		},
		IsLike: {
			type: Boolean,
			default: false
		}
	});
	// 接收关闭事件（可选）
	const emit = defineEmits(['like', 'comment', 'close'])
</script>

<style lang="scss" scoped>
	.action-menu {
		position: absolute;
		padding: 10rpx 20rpx;
		// width: 300rpx;
		// background: rgba(0, 0, 0, 0.8);
		background: #4c4c4c;

		border-radius: 8rpx;
		z-index: 100;
		overflow: hidden;

		.menu-item {
			height: 50rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			color: #fff;

			&:first-child {
				// border-bottom: 1px solid rgba(255, 255, 255, 0.1);
			}

			&:active {
				background: rgba(255, 255, 255, 0.15);
			}
		}
	}
</style>