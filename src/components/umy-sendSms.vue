<template>
	<view class="send-sms f-row f-a-c">
		<image v-if="leftIcon" src="/src/static/img/phone.png" mode="aspectFit" style="width: 20rpx;height: 40rpx;margin-right: 15rpx;"></image>
		<input v-model="innerCode" type="number" :maxlength="6" :placeholder="$t('请输入验证码')" @input="handleCodeInput"
			style="flex:1" :style="{fontSize:fontSize}" :placeholder-style="placeholderStyle" />
		<view @tap="handleSendCode" class="text" :style="{fontSize:fontSize}">
			{{ isCounting ? `${countDown}s${$t('后重新发送')}` : $t('发送验证码') }}
		</view>
	</view>
</template>

<script setup lang="ts">
	import { t } from '@/i18n';
	import { ref, defineProps, defineEmits, watch } from 'vue';
	import { sendSms } from '@/api/app'

	// 1. 定义Props：接收父组件传递的 手机号 + v-model绑定值（modelValue 对应验证码）
	const props = defineProps({
		needPhone: {
			type: Boolean,
			default: true
		},
		phoneKey: {
			type: String,
			default: 'Phone'
		},
		data: {
			type: Object,
			default() {
				return {}
			}
		},
		modelValue: {
			type: String,
			default: ''
		},
		fontSize: {
			type: String,
			default: '28rpx'
		},
		placeholderStyle: {
			type: String,
			default() {
				return {}
			}
		},
		leftIcon: {
			type: Boolean,
			default: false
		}
	});

	// 2. 定义Emits：触发更新事件（update:modelValue 是Vue3双向绑定约定事件）
	const emits = defineEmits(['update:modelValue']);

	// 3. 子组件内部验证码变量（避免直接修改props.modelValue）
	const innerCode = ref(props.modelValue);
	const innerData = ref(props.data);

	// 4. 监听props.modelValue变化（父组件主动修改时，同步更新子组件内部值）
	watch(
		() => props.data,
		(newValue) => {
			console.log(newValue)
			innerData.value = newValue;
		}
	);

	// 5. 输入框变化时，触发emit更新父组件（实现双向绑定核心）
	const handleCodeInput = () => {
		emits('update:modelValue', innerCode.value); // 通知父组件更新绑定的变量
	};

	// 倒计时相关变量
	const countDown = ref<number>(60);
	const isCounting = ref<boolean>(false);

	/**
	 * 发送验证码逻辑（使用父组件传递的props.phone）
	 */
	const handleSendCode = async () => {
		if (isCounting.value) return
		console.log(props)
		if (props.needPhone) {
			const Phone = innerData.value[props.phoneKey];

			if (!Phone) {
				uni.showToast({ title: t('请先输入手机号'), icon: 'none' });
				return;
			}
		}
		try {
			uni.showLoading({
				title: t('短信发送中'),
				mask: true
			})
			// 调用后端发送验证码接口
			const res = await sendSms(innerData.value)
			if (res?.status?.Code === 'ES_1000') {
				uni.showToast({ title: t('发送成功'), icon: 'success' });
				startCountDown();
			} else {
				uni.showToast({ title: res?.status?.Msg || t('验证码发送失败'), icon: 'none' });
			}
		} catch (error) {
			console.error('发送验证码失败：', error);
			uni.showToast({ title: t('验证码发送失败'), icon: 'none' });
		}
	};

	/**
	 * 启动倒计时逻辑
	 */
	const startCountDown = () => {
		isCounting.value = true;
		const timer = setInterval(() => {
			countDown.value--;
			if (countDown.value <= 0) {
				clearInterval(timer);
				isCounting.value = false;
				countDown.value = 60;
			}
		}, 1000);
	};
</script>

<style lang="scss" scoped>
	.send-sms {
		height: 100%;
	}

	.text {
		margin-left: 30rpx;
		color: var(--theme-color, #0c186c)
	}
</style>