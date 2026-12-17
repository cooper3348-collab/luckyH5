<template>
	<view class="text-[#000] f-col over h-[var(--layout-view-h)] p-r myfont"
		:class="mTheme.isElectricFamily ? 'bg-[#f4f6fa] ' : 'bg-[#eee]'">
		<umy-themedom :doms="mThemeIndexDoms" />
		<view class="absolute right-[0rpx] f-col"
			:class="!mTheme.isElectricFamily ? 'bottom-[202rpx]' : 'bottom-[102rpx]'">
			<nut-drag direction="y" :boundary="safeAreaInsets" v-if="!mTheme.isElectricFamily">
				<umy-img class="w-[94rpx]" src="/src/static/home/img/home_service.png" @tap.stop="goService" />
			</nut-drag>
			<!--      <nut-drag direction="y" :boundary="safeAreaInsets" v-if="mTheme.getTheme == 'electric_purple'&&!(hideBtn||hideActivity)">-->
			<!--       <view class="p-r">-->
			<!--         <view class="p-a text-[white] fz-8 font-[700] bottom-[20rpx] left-1/2 -translate-x-1/2  whitespace-nowrap text-center text-outline-red">{{$t('红包活动')}}</view>-->
			<!--         <umy-img class="w-[104rpx]" src="@/static/electric_purple/home/home_red.png" @tap.stop="goService" />-->
			<!--       </view>-->
			<!--      </nut-drag>-->
			<!--      <nut-drag direction="y" :boundary="safeAreaInsets" v-if="mTheme.getTheme == 'electric_purple'&&!(hideBtn||hideActivity)">-->
			<!--        <view class="p-r">-->
			<!--          <view class="p-a text-[white] fz-8 font-[700] bottom-[26rpx] left-1/2 -translate-x-1/2  whitespace-nowrap text-center text-outline-red" >{{$t('幸运大转盘')}}</view>-->
			<!--          <umy-img class="w-[104rpx]" src="@/static/electric_purple/home/home_lucky.png" @tap.stop="goService" />-->
			<!--        </view>-->
			<!--      </nut-drag>-->
			<nut-transition name="fade-right" :show="mTheme.isElectricFamily && !(hideBtn || !showIcon)"
				:duration="dur">
				<view class="f-col">
					<view class="p-r right-[26rpx]" v-show="showRanking">
						<umy-img class="w-[104rpx]" src="@/static/electric_purple/home/home-ranking.png"
							@tap.stop="goRanking" v-if="rankImage == ''" />
						<umy-img class="w-[104rpx]  rounded-full" :src="imgSrc(rankImage)" @tap.stop="goRanking"
							v-else />
					</view>
					<view class="p-r right-[26rpx]" v-for="item in popList" :key="'pop-' + item.Id">
						<umy-img class="w-[104rpx] rounded-full" :src="imgSrc(item.Image)"
							@tap.stop="goActivity(item)" />
					</view>
					<view class="p-r right-[26rpx]" v-for="item in entryFloatList" :key="item.type">
						<umy-img class="w-[104rpx] rounded-full" :src="imgSrc(item.Image)"
							@tap.stop="goEntryFloat(item)" />
					</view>
				</view>
			</nut-transition>

			<view class="p-r f-col f-a-c right-[26rpx]" v-if="mTheme.isElectricFamily && !hideBtn">
				<view
					class="p-a text-[white] fz-8 font-[700] bottom-[34rpx] left-1/2 -translate-x-1/2 whitespace-nowrap text-center text-outline-96 tracking-[4rpx] pl-[2rpx] showIcon">
					{{ $t('精彩活动') }}</view>
				<umy-img class="w-[104rpx]" src="@/static/electric_purple/home/home_activity.png"
					@tap.stop="showIcon = !showIcon" />
				<view
					class="bg-[#000] opacity-50 w-[80rpx] h-[30rpx] rounded-[0_0_20rpx_20rpx] text-[white] fz-10 text-center f-row f-cc"
					@tap.stop="hideBtn = true">{{ $t('关闭') }}</view>
			</view>
		</view>
	</view>
</template>

<script lang="ts">
import { defineComponent, onMounted, ref } from 'vue';
import { useConfig, useTheme, useUser } from '@/store';
import { imgSrc } from '@/api/axios';
import { goReplace, goRoute } from '@/utils/route';
import { getLangApi, t } from '@/i18n';
import { mThemeIndexDoms } from '@/pages/view/home/home01/component/page-theme';
import { homeImage } from '@/api/ranking';
import { getActivityListV2 } from "@/api/user";
import { coopPlanEntryApi } from "@/api/venture";
import { activityEntryCfg, coopSupportInfo } from "@/api/coop";
export default defineComponent({
	methods: { goReplace },
	computed: {
		mThemeIndexDoms() {
			return mThemeIndexDoms;
		}
	},
	setup() {
		const sysInfo = uni.getSystemInfoSync(); //
		const mTheme = useTheme();
		const hideBtn = ref(false);
		const rankImage = ref('');
		const hideActivity = ref(false);
		const activityList = ref<IActivityListData[]>([]);
		const safeAreaInsets = sysInfo.safeAreaInsets || { top: 0, right: 0, bottom: 0, left: 0 };
		safeAreaInsets.top += (92 * sysInfo.screenWidth) / 750;
		safeAreaInsets.bottom += (104 * sysInfo.screenWidth) / 750;
		const mConfig = useConfig();
		const mUser = useUser()
		const popList = ref([] as any[])
		const entryFloatList = ref<{ type: 'coop' | 'invite'; Image: string }[]>([])
		const hideBottom = ref(true);
		const showRanking = ref(false);
		const dur = ref(0)
		const showIcon = ref(true)
		const getRankingSwitch = () => {
			try {
				homeImage().then((res) => {
					showRanking.value = res.data?.RankingImage || false;
					rankImage.value = res.data?.Image || '';
					popList.value = res.data?.ImageList || []
					if (!showRanking.value && popList.value.length == 0 && entryFloatList.value.length == 0) {
						hideBtn.value = false
					}
					dur.value = 300
				})

			} catch (e) {
				console.log(e);
			}
		};
		/** 合营中心 / 邀请好友：按 IsShowHome + HomeImage 控制精彩活动浮标 */
		const getEntryFloats = () => {
			Promise.all([
				coopPlanEntryApi().catch(() => null),
				activityEntryCfg().catch(() => null),
				coopSupportInfo().catch(() => null)
			]).then(([coopRes, activityRes, coopRes1]) => {
				const list: { type: 'coop' | 'invite'; Image: string }[] = []
				const coopData = coopRes?.data
				if (coopData?.IsShowHome && coopData?.HomeImage) {
					list.push({ type: 'coop', Image: coopData.HomeImage })
				}
				if (activityRes?.IsShowHome && activityRes?.HomeImage) {
					list.push({ type: 'invite', Image: activityRes.HomeImage })
				}
				uni.setStorageSync('support', coopRes1)
				entryFloatList.value = list
			})
		};
		onMounted(() => {
			// #ifdef H5
			if (uni.getStorageSync('hideHomeDown')) {
				hideBottom.value = true;
			} else if (mConfig.getSys('HOME_APP_DOWNLOAD_POP_SWITCH') == 1) {
				hideBottom.value = false;
			}
			const el = document.getElementById('umy_back_but_game_wv');
			if (el) {
				el.style.display = 'none';
				console.log('[隐藏] umy_back_but_game_wv 按钮已隐藏');
			}
			// #endif

			if (mUser.isLogin) {
				getActivityListV2({
					Idx: 1,
					Size: 100,
					ActivityClass: 0,
					Currency: mUser.user.Currency,
					Lang: getLangApi()
				}).then((res) => {
					if (res?.status?.Code == 'ES_1000') {
						activityList.value = res.data?.Rows || [];
					}
				})
			}
			getRankingSwitch();
			getEntryFloats();
		});
		return {
			safeAreaInsets,
			hideBottom,
			mConfig,
			mTheme,
			hideBtn,
			hideActivity,
			rankImage,
			popList,
			entryFloatList,
			imgSrc,
			dur,
			showIcon,
			showRanking,
			goRanking: () => {
				goRoute('/pages/ranking/index');
			},
			goActivity: (item: any) => {
				if (item.IsGrabRp) {
					if (!mUser.isLogin) {
						mUser.popupSign('in');
					} else {
						mConfig.showRedPacket = true
					}
				} else if (item.IsCheckin) {
					console.log('Checking in activity');
					if (!mUser.isLogin) {
						mUser.popupSign('in');
					} else {
						goRoute('/pages/signIn/index');
					}
				} else {
					activityList.value.map((x) => {
						if (x.Id == item.Id) {
							uni.setStorageSync('activity_details', x);
							goRoute('/pages/view/activity/details');
						}
					})
				}
			},
			goEntryFloat: (item: { type: 'coop' | 'invite'; Image: string }) => {
				if (item.type === 'coop') {
					if (!mUser.isLogin) {
						mUser.popupSign('in');
						return;
					}
					if (!mUser.user.IsCoopAgent) {
						goRoute('/pages/venture/nothome');
					} else {
						goRoute('/pages/venture/index');
					}
					return;
				}
				if (!mUser.isLogin) {
					mUser.popupSign('in');
					return;
				}
				const support = uni.getStorageSync('support') || {};
				support.agent = true;
				uni.setStorageSync('support', support);
				uni.navigateTo({
					url: `/pages/me/menu?name=support&title=` + t('扶持计划')
				});
			},
			goService: () => {
				const mUser = useUser();
				mUser.showService = true;
			}
		};
	}
});
</script>
<style>
.text-outline-red {
	text-shadow: -1px -1px 0 #ff0000, 1px -1px 0 #ff0000, -1px 1px 0 #ff0000, 1px 1px 0 #ff0000;
}

.text-outline-96 {
	text-shadow: -1px -1px 0 #9652e9, 1px -1px 0 #9652e9, -1px 1px 0 #9652e9, 1px 1px 0 #9652e9;
}

@keyframes fadeOutDown {
	0% {
		opacity: 1;
		transform: translateY(0);
	}

	100% {
		opacity: 0;
		transform: translateY(40rpx);
	}
}

@keyframes fadeInUp {
	0% {
		opacity: 0;
		transform: translateY(40rpx);
	}

	100% {
		opacity: 1;
		transform: translateY(0);
	}
}

.animate-fadeInUp {
	animation: fadeInUp 0.3s ease-out forwards;
}

.animate-fadeOutDown {
	animation: fadeOutDown 0.3s ease-in forwards;
}

.orange .showIcon {
	display: none;
}
</style>
