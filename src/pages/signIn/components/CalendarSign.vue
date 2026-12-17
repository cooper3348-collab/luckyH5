<template>
	<view class="calendar-container">
		<!-- 月份标题 -->
		<view class="calendar-header">
			<text class="month-text">{{currentYear}}{{$t('年')}}{{ currentMonth }}{{$t('月')}}</text>
		</view>

		<!-- 星期表头 -->
		<view class="week-row">
			<text v-for="(item, index) in weekList" :key="index" class="week-item">{{ item }}</text>
		</view>

		<!-- 日期列表（可滑动） -->
		<scroll-view class="date-scroll" scroll-x="true" :scroll-with-animation="true" @touchstart="onTouchStart"
			@touchend="onTouchEnd">
			<view class="date-content">
				<!-- 上月日期 -->
				<view v-for="item in prevMonthDays" :key="'prev-' + item" class="date-item other-month">{{ item }}
				</view>

				<!-- 本月日期 -->
				<view v-for="item in currentMonthDays" :key="'current-' + item" class="date-item" :class="{
				  'signed': getCurrentData(item)?.Status === 2
				}" @click="onDateClick(item)">
					<text class="date-num" :class="{'today': getCurrentData(item)?.IsToday}">{{ item }}</text>
					<text v-if="getCurrentData(item)?.Status === 2"
						class="sign-tag">+{{getCurrentData(item).Amount}}</text>
					<text v-if="getCurrentData(item)?.Status === 3" class="sign-tag">{{$t('补签')}}</text>
				</view>
				<!-- 下月日期 -->
				<view v-for="item in nextMonthDays" :key="'next-' + item" class="date-item other-month">{{ item }}
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup lang="ts">
	import { signInMakeUpApi } from '@/api/signIn'
	import {
		getLangApi,
		t
	} from '@/i18n';
	import {
		ref,
		computed,
		onMounted
	} from 'vue'
	const emits = defineEmits(['refresh'])
	const props = defineProps({
		list: {
			type: Array,
			default: () => []
		}
	})
	const dataList = computed(() => props.list)
	console.log('1111', dataList.value)
	// 已签到的日期列表
	// const signedDays = ref(dataList.value.map(item => item.Day))
	// 星期列表
	const weekList = ['日', '一', '二', '三', '四', '五', '六']

	// 当前日期
	const today = new Date()
	const todayYear = ref(today.getFullYear())
	const todayMonth = ref(today.getMonth() + 1)
	const todayDay = ref(today.getDate())

	// 显示的年月
	const currentYear = ref(today.getFullYear())
	const currentMonth = ref(today.getMonth() + 1)

	const getCurrentData = (item) => {
		return dataList.value.find(({ Day }) => Day === `${currentYear.value}-${currentMonth.value.toString().padStart(2, '0')}-${item.toString().padStart(2, '0')}`)
	}

	// 触摸开始坐标
	let startX = 0

	// 计算本月天数
	const getMonthDays = (year, month) => {
		return new Date(year, month, 0).getDate()
	}

	// 计算本月1号是星期几（0-6，0是周日）
	const getFirstDayOfMonth = (year, month) => {
		return new Date(year, month - 1, 1).getDay()
	}

	// 上月日期
	const prevMonthDays = computed(() => {
		const firstDay = getFirstDayOfMonth(currentYear.value, currentMonth.value)
		const prevMonthTotal = getMonthDays(currentYear.value, currentMonth.value - 1)
		const days = []
		for (let i = firstDay - 1; i >= 0; i--) {
			days.push(prevMonthTotal - i)
		}
		return days
	})

	// 本月日期
	const currentMonthDays = computed(() => {
		const total = getMonthDays(currentYear.value, currentMonth.value)
		return Array.from({
			length: total
		}, (_, i) => i + 1)
	})

	// 下月日期
	const nextMonthDays = computed(() => {
		const total = 35 - prevMonthDays.value.length - currentMonthDays.value.length
		// 避免负数（当月日期+上月日期已超过35天的情况）
		return total > 0 ? Array.from({ length: total }, (_, i) => i + 1) : []
	})

	// 触摸开始
	const onTouchStart = (e) => {
		startX = e.touches[0].clientX
	}

	// 触摸结束（判断滑动方向）
	const onTouchEnd = (e) => {
		const endX = e.changedTouches[0].clientX
		const diffX = startX - endX

		// 滑动阈值
		if (Math.abs(diffX) > 50) {
			if (diffX > 0) {
				// 左滑 → 下个月
				nextMonth()
			} else {
				// 右滑 → 上个月
				prevMonth()
			}
		}
	}

	// 切换到上个月
	const prevMonth = () => {
		if (currentMonth.value === 1) {
			currentYear.value--
			currentMonth.value = 12
		} else {
			currentMonth.value--
		}
	}

	// 切换到下个月
	const nextMonth = () => {
		if (currentMonth.value === 12) {
			currentYear.value++
			currentMonth.value = 1
		} else {
			currentMonth.value++
		}
	}

	// 点击日期（签到逻辑）
	const onDateClick = (item) => {
		const dataObj = getCurrentData(item)
		if (dataObj.Status === 3) {
			signInMakeUpApi()
				.then(res => {
					emits('refresh')
					uni.showToast({
						title: t('补签成功'),
						icon: 'success'
					})
				})
		}
		// 仅今天可以签到
		// if (dateStr ===
		// 	`${todayYear.value}-${todayMonth.value.toString().padStart(2, '0')}-${todayDay.value.toString().padStart(2, '0')}`
		// ) {
		// 	if (!signedDays.value.includes(dateStr)) {
		// 		signedDays.value.push(dateStr)
		// 		uni.showToast({
		// 			title: t('签到成功'),
		// 			icon: 'success'
		// 		})
		// 	} else {
		// 		uni.showToast({
		// 			title: t('今日已签到'),
		// 			icon: 'none'
		// 		})
		// 	}
		// } else {
		// 	uni.showToast({
		// 		title: t('只能签到今天'),
		// 		icon: 'none'
		// 	})
		// }
	}

	onMounted(() => {
		// 初始化可以从接口获取已签到日期
		// signedDays.value = await api.getSignedDays()
	})
</script>

<style lang="scss" scoped>
	.calendar-container {
		background: #fff;
		border-radius: 12rpx;
		width: 665rpx;
		margin: 20rpx auto;
	}

	.calendar-header {
		text-align: center;
		margin-bottom: 20rpx;
	}

	.month-text {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
	}

	.week-row {
		display: flex;
		justify-content: space-around;
		margin-bottom: 20rpx;
	}

	.week-item {
		font-size: 28rpx;
		color: #666;
		width: 95rpx;
		text-align: center;
	}

	.date-scroll {
		white-space: nowrap;
	}

	.date-content {
		display: flex;
		flex-wrap: wrap;
		width: 100%;
	}

	.date-item {
		width: 95rpx;
		height: 95rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		// margin: 10rpx 0;
		border-radius: 50%;
		font-size: 28rpx;
		color: #333;
		position: relative;
	}

	.date-item.other-month {
		color: #ccc;
	}

	.date-item.signed .date-num {
		font-size: 24rpx;
	}

	.date-num {
		width: 50rpx;
		height: 50rpx;
		line-height: 50rpx;
		border-radius: 50%;
		text-align: center;
		&.today {
			color: #fff;
			background: #ff6b35;
		}
	}

	.sign-tag {
		position: absolute;
		bottom: 2rpx;
		font-size: 18rpx;
		line-height: 1;
		color: #ff6b35;
		transform: translateX(-3rpx);
	}
</style>