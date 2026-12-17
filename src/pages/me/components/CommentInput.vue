<template>
	<view class="comment-input-container !pb-[calc(var(--umy-nav-bottom)+20rpx)]"
		style="padding: 20rpx; border-top: 1rpx solid #f4f4f4; background-color: white;">
		<!-- 如果是回复，显示"回复谁" -->

		<!-- <view v-if="replyTo!=null" class="reply-to" style="padding: 10rpx 0; color: #007aff; font-size: 36rpx;">
			回复 {{ replyTo.Nickname}}:
		</view> -->

		<view class="input-wrapper" style="display: flex; align-items: center;">
			<input v-if="replyTo!=null" v-model="content" type="text" :placeholder="getReplyPlaceholder(replyTo)"
				style="flex: 1; background-color: #fff; height: 60rpx; border: 1rpx solid #eee; border-radius: 40rpx; padding: 0 30rpx; font-size: 28rpx;" />
			<input v-else v-model="content" type="text" :placeholder="$t('添加评论')+'...'"
				style="flex: 1;background-color: #fff; height: 60rpx; border: 1rpx solid #eee; border-radius: 10rpx; padding: 0 30rpx; font-size: 24rpx;" />
			<button @click="handleSubmit" class="flex f-cc"
				style="margin-left: 20rpx; height: 60rpx; background-color: #999; color: white; border-radius: 10rpx; font-size: 28rpx;">
				{{$t('发送')}}
			</button>
			<!-- <button
				@click="handleCancel"
				v-if="replyTo"
				style="margin-left: 20rpx; padding: 0 20rpx; height: 60rpx; background-color: #f5f5f5; color: #333; border-radius: 40rpx; font-size: 28rpx;"
			>
				取消
			</button> -->
		</view>
	</view>
</template>

<script setup lang="ts">
	import { t } from '@/i18n';
	import { defineProps, defineEmits, ref, watch } from 'vue';

	const props = defineProps({
		replyTo: {
			type: Object,
			default: null
		}
	});

	const emit = defineEmits(['submit', 'cancel']);

	const content = ref('');

	// 监听replyTo变化，清空输入框
	watch(() => props.replyTo, () => {
		console.log(props.replyTo,)
		content.value = '';
	});
	// 在<script setup>中添加方法，明确处理逻辑并打印调试
	const getReplyPlaceholder = (replyTo) => {
		// 打印replyTo的结构，确认是否有Nickname和UserAccount
		console.log('replyTo数据:', replyTo);

		// 优先取Nickname，不存在则取UserAccount，都不存在则显示默认文字
		const name = replyTo.Nickname || replyTo.UserAccount || t('对方');

		return `${t('回复')}：${name}`;
	};
	const handleSubmit = () => {
		if (content.value.trim()) {
			emit('submit', content.value.trim());
			content.value = '';
		}
	};

	const handleCancel = () => {
		emit('cancel');
	};
</script>

<style scoped>
	.comment-input-container {
		width: 100%;
    max-width: var(--app-max-width);
	}
</style>
