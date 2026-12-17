<template>
	<nut-popup v-model:visible="popupShow" position="center" @close="close()">
		<swiper class="red-packet-swiper" :indicator-dots="false" :autoplay="false" :circular="false"
			previous-margin="50rpx" next-margin="50rpx" @change="onSwiperChange">
			<swiper-item v-for="(item, index) in redPacketList" :key="index">
				<view class="red-packet-card" :class="{ active: currentIndex === index }">
					<!-- 红包编号 -->
					<view class="packet-no">NO.{{ item.Id }}</view>
					<!-- 红包规则 -->
					<view class="packet-rule" @click="popupRule = true">{{ $t('红包规则') }}</view>
					<!-- 头像 -->
					<view class="avatar-wrapper">
						<image class="avatar" :src="getImageStatic(item.Head)" mode="aspectFill"></image>
					</view>
					<template v-if="item.DrawAmount || item.IsFinish">
						<view class="greeting" style="top:400rpx">
							<text v-if="item.DrawAmount" style="font-size: 56rpx;">{{item.DrawAmount}}</text>
							<text v-else>{{$t('红包已抢完')}}</text>
						</view>
						<view class="seeDetail" @click="goDetail">{{ $t('查看领取详情') }}</view>
					</template>
					<template v-else>
						<!-- 红包名称 -->
						<view class="greeting">{{ item.ShowName }}</view>
						<!-- 开启按钮 -->
						<view class="open-btn" @click="openRedPacket(item)">{{ $t('开启红包') }}</view>
					</template>

				</view>
			</swiper-item>
		</swiper>

	</nut-popup>
	<nut-popup v-model:visible="popupRule" safe-area-inset-bottom @close="popupRule = false"
		pop-class="w-[600rpx] !p-[0]" round>
		<view class="f-col bg-[white] f-a-c w-[100%]">
			<view class="f-col text-[#000] bg-[white] px-[37rpx] f-a-c w-[100%]">
				<view class="bg-[#902df5] w-[214rpx] h-[8rpx] mx-[auto]" />
				<view class="fz-14 text-[#323232] mt-[22rpx] mb-[10rpx]">{{ $t('红包规则') }}</view>
			</view>
			<scroll-view scroll-y class="w-[100%] mt-[20rpx] mb-[10rpx] px-[40rpx] w-[100%] fz-13 text-[#666]"
				style="max-height: 600rpx">
				<template v-if="ruleContent">
					<view class="whitespace-pre-wrap" v-html="ruleContent" />
				</template>
				<nut-empty v-else :description="$t('暂未添加规则')"></nut-empty>
			</scroll-view>
			<view class="f-row fz-14 mt-[30rpx] w-[100%]">
				<view class="flex-1 text-[#902df5] text-center bg-[#eef0f8] pt-[25rpx] pb-[25rpx]"
					@tap.stop="popupRule = false">{{
		          $t('我知道了')
		        }}</view>
			</view>
		</view>
	</nut-popup>
	<nut-popup v-model:visible="popupSn" safe-area-inset-bottom @close="popupSnClose()" pop-class=" w-[526rpx] !p-[0]"
		round>
		<view class="f-col text-[#000] bg-[#f3f5f7] pt-[30rpx] pb-[60rpx] px-[40rpx] f-a-c w-[100%] relative">
			<nut-icon name="close" size="22rpx" class="top-[30rpx] right-[30rpx]" style="position: absolute;"
				@click="popupSnClose()"></nut-icon>
			<view class="fz-16 text-[#323232] mt-[22rpx] mb-[10rpx]">{{ $t('输入激活码') }}</view>
			<view class="mt-[40rpx] mb-[60rpx] bg-[#fff] w-[100%] h-[80rpx]  rounded-[40rpx] ">
				<nut-input v-model="Sn" placeholder-style="color:#72798a63" :border="false"
					:placeholder="$t('请输入激活码')" />
			</view>
			<view class="text-[white] flex f-cc bg-[#902df5] w-[100%] h-[80rpx]  rounded-[40rpx]"
				:style="{opacity: Sn?1:.5}" @tap.stop="Sn && grabRedPagket()">{{ $t('确认') }}
			</view>
		</view>
	</nut-popup>
	<view class="popup-error" v-if="popupError">
		<text class="error-msg">{{errorMsg}}</text>
	</view>
	<image src="/src/static/home/hongbao.png" style="display: none;"></image>
</template>

<script setup lang="ts">
	import { useConfig, useTheme } from '@/store';
	import { reactive, ref, onMounted, watch } from 'vue';
	import dayjs from 'dayjs';
	import UmyImg from "@/components/umy-img.vue";
	import { imgSrc } from "@/api/axios";
	import { getImgUrl } from '@/utils/staticimg';
	import { getLangApi, t } from '@/i18n';
	import { getRedPagketListApi, getRedPagketRuleApi, grabRedPagketApi } from '@/api/redPacket';

	const mConfig = useConfig();
	const popupShow = ref(false)
	const currentIndex = ref(0)
	const redPacketList = ref([])
	const ruleContent = ref('');
	const popupRule = ref(false);
	const popupSn = ref(false);
	const Sn = ref('');
	const errorMsg = ref('');
	const popupError = ref(false);
	watch(() => mConfig.showRedPacket, (newVal) => {
		newVal && init()
	})
	const onSwiperChange = (e) => {
		currentIndex.value = e.detail.current
	}
	const openRedPacket = async (item) => {
		if (item.IsSn) {
			popupSn.value = true
		} else {
			grabRedPagket()
		}
	}
	function popupSnClose() {
		popupSn.value = false
		Sn.value = ''
	}
	const grabRedPagket = async () => {
		const res = await grabRedPagketApi({ Id: redPacketList.value[currentIndex.value].Id, Sn: Sn.value || undefined });
		if (res.status.Code === "ES_1000") {
			redPacketList.value[currentIndex.value].DrawAmount = res.data.Amount
			if (popupSn.value) {
				popupSnClose()
			}
			goDetail()
		} else {
			popupError.value = true
			errorMsg.value = res.status.Msg
			setTimeout(() => {
				popupError.value = false
			}, 3000)
		}
	}
	const getRedPagketList = async () => {
		const res = await getRedPagketListApi();
		if (res.status.Code === "ES_1000") {
			if (res.data?.length) {
				redPacketList.value = res.data
				popupShow.value = true
				getRedPagketRule();
			} else {
				close()
				uni.showToast({
					title: t('暂无红包'),
					icon: 'none'
				})
			}
		}
	}
	const getRedPagketRule = async () => {
		const res = await getRedPagketRuleApi();
		if (res.status.Code === "ES_1000") {
			ruleContent.value = res.data.Desc;
		}
	}
	const getImageStatic = (src : string) => {
		if (!src || src.indexOf('.') === -1) {
			return getImgUrl(`@/static/lottery/me/head/${src || 0}.png`);
		} else {
			return imgSrc(src)
		}
	}
	const goDetail = () => {
		uni.navigateTo({
			url: '/pages/view/redPacket/detail?Id=' + redPacketList.value[currentIndex.value].Id
		})
		close()
	}
	function init() {
		getRedPagketList();
	}
	function close() {
		mConfig.showRedPacket = false
		popupShow.value = false
		currentIndex.value = 0
		redPacketList.value = []
	}
</script>

<style lang="scss" scoped>
	.red-packet-swiper {
		width: 750rpx;
		height: 820rpx;

		// swiper-item {
		// 	// width: 600rpx !important;
		// 	display: flex;
		// 	justify-content: center;
		// 	align-items: center;
		// }
	}

	.red-packet-card {
		width: 100%;
		height: 100%;
		background: url('@/static/home/hongbao.png') no-repeat;
		background-size: 100% 100%;
		border-radius: 20rpx;
		position: relative;
		transition: all 0.3s ease;
		transform: scale(0.9);

		&.active {
			transform: scale(1);
		}

		.packet-no {
			position: absolute;
			top: 38rpx;
			left: 47rpx;
			font-size: 26rpx;
			color: #f6ce83;
		}

		.packet-rule {
			position: absolute;
			top: 38rpx;
			right: 47rpx;
			font-size: 26rpx;
			color: #f6ce83;
		}

		.avatar-wrapper {
			width: 210rpx;
			height: 210rpx;
			border-radius: 50%;
			position: absolute;
			top: 135rpx;
			left: 50%;
			transform: translateX(-50%);
			overflow: hidden;

			.avatar {
				width: 100%;
				height: 100%;
			}
		}

		.greeting {
			position: absolute;
			top: 450rpx;
			left: 0;
			right: 0;
			text-align: center;
			font-size: 50rpx;
			color: #fed7a8;
			font-weight: 500;
			padding: 0 30rpx;
		}

		.open-btn {
			position: absolute;
			top: 660rpx;
			left: 50%;
			transform: translateX(-50%);
			width: 450rpx;
			height: 75rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 32rpx;
			color: #d44134;
			border-radius: 37.5rpx;
			background-color: #fcf0b6;
		}

		.seeDetail {
			position: absolute;
			top: 720rpx;
			left: 50%;
			transform: translateX(-50%);
			color: #fed7a8;
			font-size: 28rpx;
			text-decoration: underline;
		}
	}

	.popup-error {
		width: 750rpx;
		height: 100vh;
		position: fixed;
		top: 0;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 999999;

		.error-msg {
			max-width: 600rpx;
			font-size: 26rpx;
			line-height: 40rpx;
			text-align: center;
			color: #efefef;
			padding: 20rpx 30rpx;
			background-color: rgba(0, 0, 0, .6);
			border-radius: 20rpx;
		}

	}

	.orange .bg-\[\#902df5\] {
		background-color: #fc5800 !important;
	}

	.orange .text-\[\#902df5\] {
		color: #fc5800 !important;
	}
</style>