<template>
	<nut-popup :visible="visible" @update:visible="(v) => !v && emit('cancel')" position="center" round
		:close-on-click-overlay="false" :z-index="4100" pop-class="!bg-transparent !p-[0]">
		<view class="net_err_box f-col f-a-c">
			<view class="net_err_close f-row f-cc" @tap.stop="emit('cancel')">
				<uni-icons type="closeempty" size="18" color="#c4c4c4" />
			</view>
			<image src="@/static/orange/net_error.png" class="w-[240rpx] h-[240rpx] mt-[40rpx]" mode="aspectFit" />
			<view class="net_err_title">{{ $t('网络连接异常') }}</view>
			<view class="net_err_desc">{{ $t('验证码加载失败，请进行网络检测') }}</view>
			<view class="net_err_btn f-row f-cc" @tap.stop="emit('confirm')">{{ $t('立即检测') }}</view>
			<view class="net_err_cancel" @tap.stop="emit('cancel')">{{ $t('取消') }}</view>
		</view>
	</nut-popup>
</template>

<script setup lang="ts">
defineProps<{ visible: boolean }>();
const emit = defineEmits<{
	(e: 'confirm'): void;
	(e: 'cancel'): void;
}>();
</script>

<style scoped>
.net_err_box {
	position: relative;
	width: 600rpx;
	padding: 40rpx 48rpx 36rpx;
	background: #fff;
	border-radius: 40rpx;
}

.net_err_close {
	position: absolute;
	top: 24rpx;
	right: 24rpx;
	width: 52rpx;
	height: 52rpx;
	border: 2rpx solid #c4c4c4;
	border-radius: 50%;
}

.net_err_title {
	margin-top: 28rpx;
	font-size: 34rpx;
	font-weight: 600;
	color: #222;
}

.net_err_desc {
	margin-top: 20rpx;
	font-size: 26rpx;
	color: #b5b5b5;
}

.net_err_btn {
	width: 100%;
	height: 96rpx;
	margin-top: 48rpx;
	border-radius: 48rpx;
	font-size: 32rpx;
	color: #fff;
	background: linear-gradient(to right, #ffa63d, #ff7d1a);
	box-shadow: 0 12rpx 24rpx rgba(255, 125, 26, 0.35);
}

.net_err_cancel {
	margin-top: 32rpx;
	padding: 8rpx 40rpx;
	font-size: 28rpx;
	color: #b5b5b5;
}
</style>
