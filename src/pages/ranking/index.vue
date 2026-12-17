<template>
	<umy-theme class="text-[#000]">
		<electricHead :title="typeTabs.find(elm => elm.id === typeTabId)?.planName" bar-class="!bg-[white]">
		</electricHead>
		<scroll-view :scroll-y="true" class="w-[100%] h-[calc(var(--layout-nonav-view-h)-133rpx)] scrollBOX"
			:show-scrollbar="false">

			<view class="type-tab f-row j-s-e py-[20rpx] pl-[26rpx] pr-[10rpx] ">
				<view class="item flex f-cc" :class="{ active: typeTabId === item.id }" v-for="item in typeTabs"
					:key="item.id" @click="typeTabClick(item)">{{ item.name }}{{ $t('排行') }}</view>
			</view>
			<view class="rule-view flex f-cc text-[#fff] h-[57rpx] ">
				{{ $t('本周排名倒计时')
				}}<nut-countdown :start-time="ServerTime" :end-time="NextMondayTime" :format="`DD${$t('天')}HH:mm:ss`"
					class="ml-[10rpx]" style="font-size: 24rpx"></nut-countdown>
				<view class="rule-text" @click="popupRule = true">
					{{ $t('活动规则') }}
				</view>
			</view>
			<swiper class="swiper w-[100%] h-[316rpx] ">
				<swiper-item v-for="item in bannerList" :key="item">
					<image :src="item" mode="aspectFill" class="w-[100%] h-[100%]"></image>
				</swiper-item>
			</swiper>
			<view
				class="mx-[26rpx] h-[66rpx] mb-[20rpx] p-[15rpx_30rpx]  f-row  border-1 border-[#fff] shadow-[0_0.08rem_0.21333rem_0_rgba(75,106,184,.18)]  rounded-[20rpx] bg-[#f4f6fa] f-a-c j-s-e  text-[var(--theme-n-color-4)]"
				v-if="mList.length > 0">
				<umy-img src="src\static\electric_purple\notice1.png" class="h-[30rpx]" />
				<div class="f-g ml-[10rpx] fz-11 over"
					style="--nut-noticebar-box-padding: 0 0;--nut-noticebar-across-height:50rpx">
					<nut-noticebar direction='across' :speed='50' :standTime='1000' :text="mList.map(x => {
						return x.Content
					}).join('&nbsp&nbsp&nbsp&nbsp')" background="rgba(251, 248, 220, 0)" custom-color="#000"
						:left-icon="false"></nut-noticebar>
				</div>
			</view>
			<view class="pl-[26rpx] pr-[26rpx] pb-[30rpx]">
				<view class="class-tab">
					<view v-if="typeTabId === 1" class="flex h-[100%]">
						<view class="item flex-1 flex f-cc" :class="{ 'active-left': classTabId === 1 }"
							@click="classTabClick(1)">{{ $t('三方游戏排行') }}</view>
						<view class="item flex-1 flex f-cc" :class="{ 'active-right': classTabId === 2 }"
							@click="classTabClick(2)">{{ $t('彩票排行') }}</view>
					</view>
					<view v-if="typeTabId === 2" class="h-[100%] flex f-cc active-one">
						{{typeTabs.find(elm => elm.id === typeTabId)?.planName}}
					</view>
					<view v-if="typeTabId === 3" class="h-[100%] flex f-cc active-one">{{ $t('大舞台等级排行榜') }}</view>
				</view>
				<view class="sort-tab flex mt-[20rpx]">
					<view class="item flex f-cc" :class="{ active: sortTabId === item.id }" v-for="item in sortTabs"
						:key="item.id" @click="sortTabClick(item)">{{ item.name }}</view>
				</view>
				<view class="ranking-list">
					<view class="ranking-list-header list-item">
						<view class="flex f-cc">{{ $t('名次') }}</view>
						<view class="flex f-cc">{{ $t('会员昵称') }}</view>
						<view v-if="typeTabId === 3" class="flex f-cc">{{ $t('等级') }}</view>
						<template v-else>
							<view class="flex f-cc">{{ (sortTabId === 1 ? $t('本周') : $t('上周'))
							}}{{ typeTabId == 1 ? $t('流水') : $t('充值') }}
							</view>
							<view class="flex f-cc">{{ $t('预估奖金') }}</view>
						</template>
					</view>
					<scroll-view scroll-y class="ranking-list-body h-[600rpx]" @scrolltolower="scrolltolower">
						<view class="list-item" v-for="(item, index) in dataList" :key="index">
							<view class="flex f-cc sort-col">
								{{ index > 2 ? `${$t('第')}${index + 1}${$t('名')}` : '' }}
							</view>
							<view class="flex f-cc">{{ item.NickName || item.UserAccount }}</view>
							<view v-if="typeTabId === 3" class="flex f-cc">{{ item.Grade }}</view>
							<template v-else>
								<view class="flex f-cc">{{ item.Amount }}</view>
								<view class="flex f-cc">{{ item.RewardAmount }}</view>
							</template>
						</view>
						<nut-empty v-if="!dataList.length && !loading" :description="$t('没有数据~')"></nut-empty>
						<uni-load-more
							v-if="dataList.length > 10 || (dataList.length === 0 && loadMoreStatus === 'loading')"
							:status="loadMoreStatus" iconType="circle" :iconSize="14"
							:contentText="{ contentrefresh: `${$t('加载中')}...`, contentnomore: $t('没有更多了') }" />
					</scroll-view>
				</view>
			</view>
		</scroll-view>
		<view class="ranking ranking-my !mx-[26rpx]">
			<view class="item" :style="dataSelf.Ranking ? '' : 'padding-left:20rpx'">
				{{ dataSelf.Ranking ? `${$t('第')}${dataSelf.Ranking}${$t('名')}` : $t('暂无排名') }}
			</view>
			<view class="item">{{ $t('我的排名') }}</view>
			<view v-if="typeTabId === 3" class="item">{{ dataSelf.Grade || 0 }}</view>
			<template v-else>
				<view class="item">{{ dataSelf.Amount || 0 }}</view>
				<view class="item">{{ dataSelf.RewardAmount || 0 }}</view>
			</template>
		</view>
	</umy-theme>
	<nut-popup v-model:visible="popupRule" safe-area-inset-bottom @close="popupRule = false" position="bottom"
		pop-class=" !p-[0]" round>
		<view class="f-col bg-[white] f-a-c w-[100%]">
			<view class="f-col text-[#000] bg-[white] px-[37rpx] f-a-c w-[100%]">
				<view :class="isOrange ? 'bg-[#fc5800]' : 'bg-[#902df5]'" class="w-[214rpx] h-[8rpx] mx-[auto]" />
				<view class="fz-14 text-[#323232] mt-[10rpx] ">
					{{typeTabs.find((elm) => elm.id === typeTabId).name}}{{ $t('活动规则') }}
				</view>
			</view>
			<scroll-view :scroll-y="true" class="w-[100%] mt-[10rpx]   w-[100%] fz-13 text-[#666] !max-h-[60vh]"
				:show-scrollbar="false">
				<template v-if="ruleContent.length">
					<template v-if="typeTabId === 3">
						<view class="py-[20rpx] f-col">
							<view v-for="(item, index) in stateRuleContent" :key="index" class="px-[40rpx]">
								{{ $t('等级') }}{{ item.Min }}<text v-if="item.Min != item.Max">-{{ item.Max }}</text>{{
									$t('升级') }}，{{ $t('每级需要') }}{{ item.Points }}{{ $t('积分') }}；
							</view>
						</view>

					</template>
					<view v-else class="whitespace-pre-wrap main_box" v-html="ruleContent" />
				</template>
				<nut-empty v-else :description="$t('暂未添加活动规则')"></nut-empty>
			</scroll-view>
			<view class="f-row fz-14  w-[100%]">
				<view :class="isOrange ? 'text-[#fc5800]' : 'text-[#902df5]'"
					class="flex-1 text-center bg-[#eef0f8] pt-[25rpx] pb-[calc(var(--umy-nav-bottom)+25rpx)]"
					@tap.stop="popupRule = false">{{
						$t('我知道了')
					}}</view>
			</view>
		</view>
	</nut-popup>
</template>

<script setup lang="ts">
import { computed, defineComponent, onMounted, reactive, ref } from 'vue';
import { getLangApi, t } from '@/i18n';
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app';
import { imgSrc, imgSrcUrl } from '@/api/axios';
import { useTheme } from '@/store/data/theme';
import {
	getRankingWeekTime,
	getBanner,
	getThisWeekLiushui,
	getLastWeekLiushui,
	getThisWeekChongzhi,
	getLastWeekChongzhi,
	getThisWeekDawutai,
	getLastWeekDawutai,
	getRankingWeekRule,
	getBigStageRule,
	getRankingNameApi
} from '@/api/ranking';
import { marqueeList } from "@/api/user";
import UmyImg from "@/components/umy-img.vue";
import { stripHtml } from "@/utils/imgSrcReplace";
import { electricHead } from "@/pages/view/heads";
const theme = useTheme();
const isOrange = computed(() => theme.getTheme === 'orange');
const loading = ref(true);
const loadMoreStatus = ref('loading'); //more/loading/noMore
const Page = reactive({
	Idx: 1,
	Size: 300
});
const typeTabs = reactive([
	{ name: t('流水'), id: 1, planName: '' },
	{ name: t('充值'), id: 2, planName: '' },
	{ name: t('大舞台'), id: 3, planName: t('大舞台等级排行') }
]);
const sortTabs = [
	{ name: t('本周排行'), id: 1 },
	{ name: t('上周排行'), id: 2 }
];
const mList = ref([] as any)
const typeTabId = ref(1);
const typeTabClick = (item: any) => {
	typeTabId.value = item.id;
	Page.Idx = 1;
	classTabId.value = 1;
	sortTabId.value = 1;
	init();
};
const classTabId = ref(1);
const classTabClick = (item: any) => {
	classTabId.value = item;
	Page.Idx = 1;
	sortTabId.value = 1;
	getDataList();
};
const sortTabId = ref(1);
const sortTabClick = (item: any) => {
	sortTabId.value = item.id;
	Page.Idx = 1;
	getDataList();
};
const refreshEndTime = ref(Date.now() + 600 * 1000);
function getSundayTimestamp() {
	const now = new Date();
	const dayOfWeek = now.getDay();
	const daysUntilSunday = dayOfWeek !== 0 ? 7 - dayOfWeek : 0;
	const sunday = new Date(now);
	sunday.setDate(now.getDate() + daysUntilSunday);
	sunday.setHours(23, 59, 59);
	const timestamp = sunday.getTime();
	return timestamp;
}
const ServerTime = ref(Date.now());
const NextMondayTime = ref(getSundayTimestamp());
const getTimes = async () => {
	try {
		const res = await getRankingWeekTime({ Typ: typeTabId.value });
		if (res.status.Code === 'ES_1000') {
			ServerTime.value = new Date(res.data.ServerTime).getTime();
			NextMondayTime.value = new Date(res.data.NextMondayTime).getTime();
		}
	} catch (error) {
		console.log(error);
	}
};
const getRankingName = async () => {
	const item = typeTabs.find(elm => elm.id === typeTabId.value)
	if (!item?.planName && typeTabId.value !== 3) {
		try {
			const res = await getRankingNameApi({ Typ: typeTabId.value });
			if (res?.data?.ShowName) {
				item.planName = res.data.ShowName
			} else {
				item.planName = `${item.name}${t('排行榜')}`
			}
		} catch (error) {
			console.log(error);
		}
	}
}
const formatDetail = (html: string) => {
	if (!html) return '';

	html = html.replace(/<img\b[^>]*\bsrc=['"]([^'"]+)['"][^>]*>/gi, (match, src) => {
		if (!/^https?:\/\//i.test(src)) {
			const newSrc = imgSrcUrl(src.replace(/^\/+/, ''));

			return match.replace(src, newSrc);
		}
		return match;
	});
	if (typeof DOMParser === 'undefined') {
		html = html.replace(/text-wrap-mode:/g, '');
	}
	return html;
};
const ruleContent = ref('');
const stateRuleContent = ref([] as any[]);
const popupRule = ref(false);
const getRule = async () => {
	try {
		if (typeTabId.value === 3) {
			const res = await getBigStageRule({ Typ: typeTabId.value });
			if (res.status.Code === 'ES_1000') {
				stateRuleContent.value = res.data || [];
			}
		} else {
			const res = await getRankingWeekRule({ Typ: typeTabId.value });
			if (res.status.Code === 'ES_1000') {
				ruleContent.value = formatDetail(res.data?.RuleContent || '');
			}
		}
	} catch (error) {
		console.log(error);
	}
};
const bannerList = ref([]);
const getBanners = async () => {
	try {
		const res = await getBanner({ Typ: typeTabId.value });
		if (res?.data?.Image) {
			bannerList.value = res.data.Image.split(',').map((elm) => {
				return imgSrc(elm);
			});
		}
	} catch (error) {
		console.log(error);
	}
};
const dataList = ref([]);
const dataSelf = ref({});
const getDataList = async () => {
	loading.value = true;
	Page.Idx === 1 && (dataList.value = []);
	let res = {};
	loadMoreStatus.value = 'loading';
	try {
		switch (typeTabId.value) {
			case 1:
				const options = {
					...Page,
					IsLottery: classTabId.value === 1 ? false : true
				};
				if (sortTabId.value === 1) {
					res = await getThisWeekLiushui(options);
				} else if (sortTabId.value === 2) {
					res = await getLastWeekLiushui(options);
				}
				break;
			case 2:
				if (sortTabId.value === 1) {
					res = await getThisWeekChongzhi(Page);
				} else if (sortTabId.value === 2) {
					res = await getLastWeekChongzhi(Page);
				}
				break;
			case 3:
				if (sortTabId.value === 1) {
					res = await getThisWeekDawutai(Page);
				} else if (sortTabId.value === 2) {
					res = await getLastWeekDawutai(Page);
				}
				break;
		}
		loading.value = false;
		dataSelf.value = res.data?.Self || {};
		if (res.data.Total) {
			dataList.value = [...dataList.value, ...res.data.Rows];

			if (dataList.value.length === res.data.Total) {
				loadMoreStatus.value = 'noMore';
			}
		} else {
			dataList.value = [];
			loadMoreStatus.value = 'more';
		}
	} catch (error) {
		loading.value = false;
		loadMoreStatus.value = 'more';
	}
};
function scrolltolower() {
	if (loadMoreStatus.value === 'noMore' || loading) return;
	Page.Idx++;
	getDataList();
}
function init() {
	getRule();
	getBanners();
	getDataList();
	getRankingName()
}
const refreshTimer = ref(null);
function refresh() {
	refreshTimer.value = setInterval(() => {
		refreshEndTime.value = ref(Date.now() + 600 * 1000);
		Page.Idx = 1;
		init();
	}, 600000);
}
function goBack() {
	uni.navigateBack();
}
onLoad(() => {
	init();
	getTimes();
	// refresh();
	marqueeList({
		Position: 5
	}).then((res) => {
		mList.value = res.data.map((x) => {
			return {
				...x,
				Content: stripHtml(x.Content)
			}
		})
	})
});
onUnload(() => {
	console.log('onUnload');
	clearInterval(refreshTimer.value);
});
</script>

<style lang="scss" scoped>
.page {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	font-size: 26rpx;
	color: #52462f;
}

.type-tab {
	.item {
		width: 177rpx;
		height: 58rpx;
		line-height: 60rpx;
		border-radius: 30rpx;
		margin-right: 10rpx;
		color: #252525;
		background: #f9f9f9 url('@/static/ranking/bg-4.png') no-repeat;
		background-size: 100% 100%;
		font-size: 28rpx;

		&.active {
			background: #7b34de url('@/static/ranking/bg-5.png') no-repeat;
			background-size: 100% 100%;
			color: #fff;
		}
	}
}

.rule-view {
	background: linear-gradient(90deg, #c16ffc, #7b34de);
	position: relative;
	font-size: 28rpx;

	.rule-text {
		position: absolute;
		right: 26rpx;
		top: 50%;
		transform: translateY(-50%);
	}
}

.class-tab {
	height: 83rpx;
	margin: 8rpx auto;
	background: linear-gradient(0.427turn, #fff 6.73%, #e6e8f2 55.77%, #f0f1f6 91.54%);
	border: 1px solid #d9dce9;
	border-radius: 20rpx 20rpx 0 0;
	overflow: hidden;
	color: #74767b;
	font-size: 30rpx;

	.active-one {
		background: linear-gradient(#c16ffc, #7b34de);
		color: #fff;
		border: 0;
	}

	.item {
		&.active-left {
			background: url('@/static/ranking/bg-6.png') no-repeat;
			background-size: 100% 100%;
			color: #fff;
		}

		&.active-right {
			background: url('@/static/ranking/bg-7.png') no-repeat;
			background-size: 100% 100%;
			color: #fff;
		}
	}
}

.ranking-my {
	height: 83rpx;
	display: flex;
	margin: 25rpx auto;
	font-size: 24rpx;
	background: url('@/static/ranking/bg-1.png') no-repeat;
	background-size: 100% 100%;

	.item {
		display: flex;
		align-items: center;
		justify-content: center;

		&:nth-of-type(1) {
			width: 120rpx;
		}

		&:nth-of-type(2) {
			flex: 1;
			text-align: center;
		}

		&:nth-of-type(3) {
			width: 160rpx;
		}

		&:nth-of-type(4) {
			width: 160rpx;
			color: #f5422f;
		}
	}
}

.sort-tab {
	.item {
		color: #5e5657;
		width: 150rpx;
		height: 60rpx;
		border-radius: 30rpx;
		border: solid 1px #ddd;
		background: #f9f9f9;
		margin-right: 50rpx;
		font-size: 24rpx;

		&.active {
			background: linear-gradient(90deg, #b867f9, #843be2);
			color: #fff;
			border: 0;
		}
	}
}

.ranking-list {
	margin-top: 30rpx;
	background-color: rgb(250 251 254);
	font-size: 22rpx;

	.list-item {
		display: flex;

		>view {
			&:nth-of-type(1) {
				width: 120rpx;
			}

			&:nth-of-type(2) {
				flex: 1;
				text-align: center;
			}

			&:nth-of-type(3) {
				width: 160rpx;
			}

			&:nth-of-type(4) {
				width: 160rpx;
			}
		}
	}

	&-header {
		height: 83rpx;
		color: #7b7d83;
	}

	&-body {
		color: #4d4b49;

		.list-item {
			padding: 20rpx 0;

			&:nth-of-type(1) {
				height: 83rpx;
				margin: 0 auto 20rpx;
				background: url('@/static/ranking/bg-1.png') no-repeat;
				background-size: 100% 100%;

				.sort-col {
					background: url('@/static/ranking/icon-1.png') no-repeat center center;
					background-size: 51rpx 48rpx;
				}
			}

			&:nth-of-type(2) {
				height: 83rpx;
				margin: 0 auto 20rpx;
				background: url('@/static/ranking/bg-2.png') no-repeat;
				background-size: 100% 100%;

				.sort-col {
					background: url('@/static/ranking/icon-2.png') no-repeat center center;
					background-size: 51rpx 48rpx;
				}
			}

			&:nth-of-type(3) {
				height: 83rpx;
				margin: 0 auto 20rpx;
				background: url('@/static/ranking/bg-3.png') no-repeat center;
				background-size: 100% 100%;

				.sort-col {
					background: url('@/static/ranking/icon-3.png') no-repeat center center;
					background-size: 51rpx 48rpx;
				}
			}

			>view {
				&:nth-of-type(4) {
					color: #f5422f;
				}
			}
		}
	}
}

::v-deep .uni-load-more__text {
	font-size: 24rpx;
}

.orange {
	.type-tab {
		.item {
			background: #f9f9f9 url('@/static/ranking/orange/bg-4.png') no-repeat;
			background-size: 100% 100%;

			&.active {
				background: #7b34de url('@/static/ranking/orange/bg-5.png') no-repeat;
				background-size: 100% 100%;
			}
		}
	}

	.class-tab {
		.active-one {
			background: linear-gradient(to top, #fe5502, #fe9613) !important;
		}

		.item {
			&.active-left {
				background: url('@/static/ranking/orange/bg-6.png') no-repeat;
				background-size: 100% 100%;
			}

			&.active-right {
				background: url('@/static/ranking/orange/bg-7.png') no-repeat;
				background-size: 100% 100%;
			}
		}
	}

	.ranking-my {
		background: url('@/static/ranking/orange/bg-1.png') no-repeat;
		background-size: 100% 100%;
	}

	.ranking-list {
		&-body {
			.list-item {
				&:nth-of-type(1) {
					background: url('@/static/ranking/orange/bg-1.png') no-repeat;
					background-size: 100% 100%;

					.sort-col {
						background: url('@/static/ranking/orange/icon-1.png') no-repeat center center;
						background-size: 51rpx 48rpx;
					}
				}

				&:nth-of-type(2) {
					background: url('@/static/ranking/orange/bg-2.png') no-repeat;
					background-size: 100% 100%;

					.sort-col {
						background: url('@/static/ranking/orange/icon-2.png') no-repeat center center;
						background-size: 51rpx 48rpx;
					}
				}

				&:nth-of-type(3) {
					background: url('@/static/ranking/orange/bg-3.png') no-repeat center;
					background-size: 100% 100%;

					.sort-col {
						background: url('@/static/ranking/orange/icon-3.png') no-repeat center center;
						background-size: 51rpx 48rpx;
					}
				}
			}
		}
	}

	.rule-view {
		background: linear-gradient(to top, #fe5502, #fe9613) !important;
	}

	.sort-tab {
		.item.active {
			background: linear-gradient(to top, #fe5502, #fe9613) !important;
		}
	}
}

.main_box {
	:deep(img) {
		max-width: 100% !important;
	}

	:deep(img) {
		max-width: 100% !important;
	}

	:deep(p),
	:deep(span) {
		white-space: normal;
		word-break: break-all;
		overflow-wrap: break-word;
		text-wrap-mode: wrap !important;
	}
}
</style>
