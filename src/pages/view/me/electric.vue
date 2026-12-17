<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useUser } from '@/store';
import { useConfig } from '@/store';
import { t } from '@/i18n';
import { getInviteConfigList, getMessageList } from '@/api/user';
import { goBackUrl, goRoute } from '@/utils/route';
import { onHide, onPageHide, onShow, onUnload } from '@dcloudio/uni-app';
import { getHomeSelf, getOfficialBgImg } from "@/api/bigStage";
import { imgSrc } from "@/api/axios";
import UmyImg from "@/components/umy-img.vue";
import { activityEntryCfg, coopSupportInfo } from "@/api/coop";
import { getSignInInfoApi } from "@/api/signIn";
import { coopRebatePromoCfgApi, coopPlanEntryApi } from "@/api/venture";

const haveMessage = ref(false);
const showUser = ref(false);
const showAgent = ref(false);
const CoopType = ref(1)
const ShowMethod = ref(1)
const stateData = ref({

} as any)
const scrollTop = ref(0)
const InviteType = ref(1)
const CoopContent = ref('')
const ShowContent = ref('')
const InviteContent = ref('')
const mConfig = useConfig();
mConfig.ElectricNavName = '';
const image = ref('-1')

const items = ref();

function getImageUrl(title: string) {
	return `@/static/electric_purple/${title}.png`;
}

const userStore = useUser();
const isLogin = computed(() => !!userStore.user.Id);
function goPage(pageName?: string) {
	if (pageName) {
		switch (pageName) {
			case 'nav-activity':
				mConfig.setNavName('TAB3');
				return;
			case 'service':
				userStore.showService = true
				return
			// return router.push('/lotteryRecord');
			// case 'record':
			// return router.push('/record');
			// case 'service':
			//   // return window.open(mConfig.getKefu);
			//   return mConfig.popupOverAll(mConfig.getKefu, true);
			case 'supportUser': {
				const item = uni.getStorageSync('support')
				item.agent = false
				uni.setStorageSync('support', item)
				uni.navigateTo({
					url: `/pages/me/menu?name=support&title=` + t('扶持计划')
				});
				return
			}
			case 'supportAgent': {
				const item = uni.getStorageSync('support')
				item.agent = true
				uni.setStorageSync('support', item)
				uni.navigateTo({
					url: `/pages/me/menu?name=support&title=` + t('扶持计划')
				});
				return
			}
			case 'venture': {
				if (!userStore.user.IsCoopAgent) {
					goRoute('/pages/venture/nothome')
				} else {
					goRoute('/pages/venture/index')
				}
				return
			}
		}
		goRoute(pageName);
	}
}
defineOptions({
	name: 'me',
	inheritAttrs: false
});
const handleCopy = async (text: string) => {
	//   await toClipboard(text);
	//   showToast(t('复制成功'));
	await uni.setClipboardData({ data: text, showToast: true });
};

const otherCard = [
	{
		title: '<t=我的钱包',
		icon: 'src/static/electric_purple/wdqb.png',
		path: '/pages/me/menu?name=wallet&title=' + t('我的钱包')
	},
	{
		title: '<t=账户明细',
		path: '/pages/me/menu?name=Transaction&title=' + t('账户明细'),
		icon: 'src/static/electric_purple/zhmx.png'
	},
	{
		title: '<t=投注记录',
		path: '/pages/me/menu?name=record&title=' + t('投注记录'),
		icon: 'src/static/electric_purple/tzjl.png'
	},
	{
		title: '<t=安全设置',
		path: '/pages/me/menu?name=safe&title=' + t('安全设置'),
		icon: 'src/static/electric_purple/aqsz.png'
	}
];


const deImage = ref('')

const showAccount = ref(false)
const displayAccount = computed(() => {
	const acc = userStore.user?.Account || ''
	if (showAccount.value) return acc
	if (acc.length <= 4) return '*'.repeat(acc.length)

	// 显示前两位 + 星号 + 后两位
	return `${acc.slice(0, 2)}${'*'.repeat(acc.length - 4)}${acc.slice(-2)}`
})
const getVipImageUrl = (lv: string) => {
	return `/static/electric_purple/vip/vip${lv || 0}.png`;
}
const loadData = () => {
	if (userStore.isLogin) {
		getMessageList().then((messageData) => {
			if (messageData.data?.status?.Code == 'ES_1000') {
				if ((messageData.data?.data || []).length > 0) {
					haveMessage.value = true;
				} else {
					haveMessage.value = false;
				}
			}
		});
		userStore.apiUser();
		getOfficialBgImg().then(res => {
			if (res.data?.length) {
				if (res.data.length > 0) {
					deImage.value = res.data[0].Image
				}
			}
		})
	}
	activityEntryCfg().then((res) => {
		InviteContent.value = res.InviteContent
		InviteType.value = Number(res.InviteType) || 1
	})
	// 合营中心入口配置：按 CoopType 渲染 CoopContent（1文本 / 2图片）
	coopPlanEntryApi().then((res) => {
		const data = res?.data
		if (data) {
			CoopType.value = Number(data.CoopType) || 1
			CoopContent.value = data.CoopContent || ''
		}
	})
};

function getItemData() {
	// 保存原始状态
	const oldItemsJson = JSON.stringify(items.value);

	// 基础菜单数据
	let tempItems: any[] = [
		{
			title: '<t=追号记录',
			path: '/pages/me/menu?name=LotteryOrder&title=' + t('追号记录'),
			icon: 'me_track'
		},
		{
			title: '<t=合营中心',
			path: "venture",
			right: t('加入我们,共赢财富'),
			icon: 'me_venture'
		},
		{
			title: '<t=帮助中心',
			path: '/pages/me/menu?name=help&title=' + t('帮助中心'),
			icon: 'me_help'
		},
		{
			title: '<t=设置中心',
			icon: 'me_setting',
			path: '/pages/me/menu?name=setting&title=' + t('设置')
		},

		{
			title: '<t=设备信息',
			icon: 'me_device',
			path: '/pages/me/menu?name=device&title=' + t('设备信息')
		}
	];

	// 并行获取所有数据
	Promise.all([
		getInviteConfigList(),
		coopSupportInfo(),
		getSignInInfoApi(),
		coopRebatePromoCfgApi()
	]).then(([inviteRes, coopRes, signInRes, cfgRes]) => {
		// 处理邀请配置
		let isHave = false;
		if (inviteRes?.status?.Code == 'ES_1000') {
			if (inviteRes?.data?.Rows?.length > 0) {
				isHave = true;
			}
		}
		if (!isHave) {
			const index = tempItems.findIndex((item: any) => item.icon === 'share');
			if (index !== -1) {
				tempItems.splice(index, 1);
			}
		}

		// 处理合营扶持信息
		uni.setStorageSync('support', coopRes)
		showUser.value = coopRes.UserSupportInfo?.HighSupportInfo?.IsShow || coopRes.UserSupportInfo?.NormalSupportInfo?.IsShow
		showAgent.value = coopRes.AgentSupportInfo?.HighSupportInfo?.IsShow || coopRes.UserSupportInfo?.NormalSupportInfo?.IsShow

		const coopIndex = tempItems.findIndex(
			(item: any) => item.title === '<t=合营中心'
		)

		if (coopIndex !== -1) {
			let insertIndex = coopIndex + 1

			// 1️⃣ 先插入「合营专属扶持」
			if (showAgent.value) {
				tempItems.splice(insertIndex, 0, {
					title: '<t=合营专属扶持',
					path: 'supportAgent',
					right: t('千万彩金,新人礼物'),
					icon: 'me_agent_support'
				})
				insertIndex++
			}

			// 2️⃣ 再插入「邀请好友扶持」
			if (showUser.value) {
				tempItems.splice(insertIndex, 0, {
					title: '<t=邀请好友扶持',
					path: 'supportUser',
					right: '',
					icon: 'me_user_support'
				})
			}
		}



		const anchors = ['<t=合营中心', '<t=合营专属扶持', '<t=邀请好友扶持']
		let insertAt = -1
		anchors.forEach(title => {
			const aIdx = tempItems.findIndex((i: any) => i.title === title)
			if (aIdx !== -1 && aIdx + 1 > insertAt) insertAt = aIdx + 1
		})
		if (insertAt === -1) insertAt = tempItems.length
		// 处理返点信息（无限代模式）
		const rebateIdx = tempItems.findIndex((i: any) => i.icon === 'me_myRebate')
		if (cfgRes.data?.InfiniteMode === 1) {
			if (rebateIdx === -1) {
				tempItems.splice(insertAt, 0, {
					title: '<t=自身返点',
					path: '/pages/me/menu?name=myRebate&title=' + t('自身返点'),
					right: '',
					icon: 'me_myRebate'
				})
				insertAt++
			}
		} else if (rebateIdx !== -1) {
			tempItems.splice(rebateIdx, 1)
		}
		// 处理签到信息（ShowMethod: 1文本 / 2图片）
		const signInIndex = tempItems.findIndex((item: any) => item.path === '/pages/signIn/index')
		if (signInRes.data.IsShow) {
			console.log(signInRes.data)
			ShowMethod.value = Number(signInRes.data.ShowMethod) || 1
			ShowContent.value = signInRes.data.Content || ''
			const options = {
				title: '<t=签到有奖',
				path: '/pages/signIn/index',
				right: signInRes.data.Content,
				icon: 'me_signIn'
			}
			if (signInIndex !== -1) {
				tempItems[signInIndex] = options
			} else {
				tempItems.splice(insertAt, 0, options)
			}
		} else {
			ShowMethod.value = 1
			ShowContent.value = ''
			if (signInIndex !== -1) {
				tempItems.splice(signInIndex, 1)
			}
		}
		stateData.value.ShowMethod = ShowMethod.value
		// 比较数据是否真的改变
		const newItemsJson = JSON.stringify(tempItems);
		console.log(newItemsJson, oldItemsJson, newItemsJson != oldItemsJson)
		if (oldItemsJson !== newItemsJson) {
			items.value = tempItems
			stateData.value.items = items.value
		}
		uni.setStorageSync("meState", stateData.value)
		// 然后执行依赖项的后续处理
		hideCoop()
	})
}


watch(() => mConfig.isNavName, () => {
	if (mConfig.isNavName == 'ME') {
		getItemData()
		const stateData1 = uni.getStorageSync("meState") || {} as any
		if (stateData1.image != stateData.value.image) {
			stateData.value.image = stateData1.image
			image.value = stateData1.image
		}

	}
})
watch(() => mConfig.sysData, () => {
	hideCoop()
}, { deep: true })
function hideCoop() {

	if (!mConfig.isShowCOOP) {
		// 找到「合营中心」索引
		const coopIndex = items.value.findIndex(
			(item: any) => item.path === 'venture'
		)
		if (coopIndex != -1) {

			items.value.splice(coopIndex, 1)
		}
	} else {
		const coopIndex = items.value.findIndex(
			(item: any) => item.path === 'venture'
		)
		if (coopIndex == -1) {
			const trackIndex = items.value.findIndex(
				(item: any) => item.path?.includes('LotteryOrder')
			)
			const insertAt = trackIndex !== -1 ? trackIndex + 1 : 0
			items.value.splice(insertAt, 0, {
				title: '<t=合营中心',
				path: "venture",
				right: t('加入我们,共赢财富'),
				icon: 'me_venture'
			})
		}
	}

}
onMounted(() => {
	stateData.value = uni.getStorageSync("meState") || {} as any
	scrollTop.value = stateData.value.top
	if (stateData.value.items != undefined) {
		items.value = stateData.value.items
	}
	console.log(stateData.value)
	if (stateData.value.ShowMethod != undefined) {
		console.log(stateData.value)
		ShowMethod.value = Number(stateData.value.ShowMethod) || 1
	}
	if (stateData.value.image != undefined) {
		hideCoop()
		image.value = stateData.value.image
	} else {
		getItemData()
	}
	getHomeSelf().then((res) => {
		image.value = res.data.Image
		if (image.value == "") {
			image.value = deImage.value
		}
		stateData.value.image = image.value
		uni.setStorageSync("meState", stateData.value)
		loadData();
	})
});
const onScroll = (e: any) => {
	stateData.value.top = e.detail.scrollTop
	uni.setStorageSync("meState", stateData.value)
}
</script>

<template>
	<div class="h-[var(--layout-view-h2)] ">
		<scroll-view :scroll-y="true" class="mine-wrap h-[100%]" :scroll-top="scrollTop" @scroll="onScroll">
			<view class="h-[485rpx]  w-[100%]" :class="image === '-1' ? '' : image == '' ? 'info_bg' : ''"
				:style="image && image !== '-1' ? { backgroundImage: `url(${imgSrc(image)})`, backgroundSize: '100% auto' } : {}" />
			<view class="!mt-[var(--umy-bar-top)]">
				<view class="h-[var(--layout-head-h)]  px-[26rpx] top-[0] mt-[-485rpx] f-row f-a-c j-s-e">
					<nut-button custom-class="!w-[72rpx] !h-[100%] " custom-color="#0000" type="primary" @tap="goBack()"
						v-if="showClose">
						<nut-icon name="left" custom-color="#000"></nut-icon>
					</nut-button>
					<UmyImg class="h-[57rpx] !max-w-[300rpx]" :src="imgSrc(mConfig.getSys('LOGO_CONFIG'))" />

					<div class="text-[#121b34] text-me-page-title font-[600] p-a w-[100%] text-center"
						style="font-family:SourceHanSansSC">{{ $t(mConfig.ElectricNavName) }}</div>
					<div class="fz-13 z-[10]">
						<umy-img class="h-[48rpx] w-[106rpx]" src="@/static/electric_purple/down.png"
							@tap="mConfig.goDownload()"></umy-img>
					</div>
				</view>
			</view>
			<div class="pb-[60rpx] ">
				<div class="info-wrap ">
					<div class="top-part">
						<div class="user-wrap" v-if="isLogin">
							<div class="head" @tap="() => goRoute('/pages/me/menu?name=userInfo&title=' + t('个人资料'))">

								<div class="f-col f-a-c f-cc">
									<umy-img :src="imgSrc(userStore.user.Head)"
										class="w-[120rpx] h-[120rpx] rounded-full"
										:defaultImg="`@/static/lottery/me/head/0.png`" />
								</div>
							</div>
							<div class="user-info">
								<div class="name f-a-c f-row"
									:class="image != '' ? '!text-[#000] bg-[#ffffff50]  rounded-[10rpx] px-[10rpx]  py-[6rpx]' : ''">
									<view class="mr-[10rpx]"> {{ displayAccount }}</view>
									<uni-icons type="eye" size="15" v-if="!showAccount"
										@tap="() => { showAccount = !showAccount }" />
									<nut-icon name="marshalling" size="10" v-else
										@tap="() => { showAccount = !showAccount }" />
									<umy-img class="ml-[10rpx] w-[86rpx]"
										:src="getVipImageUrl(userStore.user?.Level.Level)" />
								</div>
								<div class="rank-wrap"
									:class="image != '' ? '!text-[#000] bg-[#ffffff50] rounded-[10rpx]  px-[10rpx] py-[6rpx]' : ''">
									{{ 'UID:' }}{{ userStore.user?.Id || '--' }}
								</div>
							</div>
						</div>
						<div class="noLogin" v-else>
							<div class="f-col fz-12">
								<div>
									{{ $t('您好，请登录、注册。') }}
								</div>
								<div class="f-row f-a-c mt-[20rpx]">
									<nut-button size="mini" custom-class="!h-[56rpx]" @tap="userStore.popupSign('in')"
										type="primary">{{ $t('登录') }}</nut-button>
									<div class="w-[10rpx]"></div>
									<nut-button size="mini" custom-class="!h-[56rpx]" @tap="userStore.popupSign('up')"
										type="primary" plain v-if="mConfig.isHaveRegister">
										{{ $t('注册') }}</nut-button>
								</div>
							</div>
						</div>
						<!--            <div class="bonus-wrap f-col f-a-c pt-[20rpx]"  :class="image!=''?'!text-[white]':''" @tap="goPage('/pages/me/menu?name=Bonus&title=' + $t('红利兑换'))">-->
						<!--              <umy-img :src="getImageUrl('bonus')" class="theme-filter" alt="" />-->
						<!--              <span>{{ $t('红利兑换') }}</span>-->
						<!--            </div>-->
					</div>
				</div>
				<div class="w-[100%]  f-col f-a-c p-r">
					<umy-img src="src\static\electric_purple\meBg.png" class="p-a z-0 w-[100%]"></umy-img>
					<div class="w-[100%] px-[20rpx] p-r z-2">
						<div
							class="w-[100%] rounded-[10rpx_10rpx_0_0] h-[110rpx] text-[#fff] f-row f-a-c j-s-e pb-[10rpx] px-[30rpx]">
							<div class="f-row f-a-c fz-15">
								<umy-img src="src\static\electric_purple\qb.png" class="w-[68rpx] h-[60rpx]" />
								{{ $t('可用余额') }}
							</div>
							<umy-currency v-slot="{ balance, unit, refresh, showTap }"
								offsetBottom="var(--layout-nav-h)">
								<view class="f-row f-a-c fz-18">
									<view class="f-col f-a-e" @tap="showTap()">
										<b class="leading-[1] fz-21">
											{{ unit + balance }}
										</b>
									</view>
									<nut-icon name="refresh2" custom-color="#fff" custom-class="ml-[10rpx]" size="32rpx"
										@tap.stop="refresh"></nut-icon>
								</view>
							</umy-currency>
						</div>
					</div>
					<div class="f-row j-s-e f-a-c z-0 mt-[10rpx]">
						<umy-img src="src\static\electric_purple\btn_vip.png"
							@tap="goRoute('/pages/me/menu?name=vip&title=' + t('VIP特权'))" class="h-[110rpx]"></umy-img>
						<div class="w-[80rpx]"></div>
						<umy-img src="src/static/electric_purple/yqhy_but.png"
							@tap="goRoute('/pages/me/menu?name=share&title=' + t('分享赚钱'))" class="h-[110rpx]"></umy-img>
					</div>
				</div>
				<div class="f-row f-a-c j-s-e px-[50rpx] py-[20rpx_42rpx] bg-[#F5F6FA]">
					<div class="f-col f-cc" v-for="card in otherCard" :key="card.icon" @tap="() => goRoute(card.path)">
						<umy-img :src="card.icon" class="h-[90rpx]"></umy-img>
						<span class="mt-[10rpx] fz-11 itemText">{{ $t(card.title) }}</span>
					</div>
				</div>
				<div class="w-[100%] h-[17rpx] bg-[#e5eaf3]"></div>
				<nut-cell v-for="(item, index) in items" :key="index" is-link style="
    padding: 26rpx;
    background-color: #F5F7FA !important;
    border-bottom: 4rpx solid #e5eaf3;
    margin: 0 !important;
  " @tap.stop="goPage(item.path)">
					<!-- ===== title ===== -->
					<template #title>
						<view class="f-row f-a-c w-[100%]">
							<!-- 左侧：icon + title（永远不被压） -->
							<view class="flex-1 f-row f-a-c min-w-0">
								<umy-img :src="getImageUrl(item.icon)" class="w-[40rpx] h-[40rpx]" />
								<view class="ml-[21rpx] fz-14 text-[#5a5d6c]  truncate">
									{{ $t(item.title) }}
								</view>
							</view>

							<!-- 右侧：固定宽度占位（关键） -->
							<view
								v-if="item.path === 'supportUser' || item.path === 'supportAgent' || item.path === '/pages/signIn/index' || item.path === 'venture'"
								class="f-row f-a-c h-[42rpx] w-[420rpx] justify-end">
								<!-- ===== supportUser 邀请好友 ===== -->
								<template v-if="item.path === 'supportUser'">
									<!-- 图片类型 -->
									<template v-if="InviteType === 2">
										<umy-img v-if="InviteContent" :src="imgSrc(InviteContent)" class=" h-[42rpx]"
											model="aspectFit" />
										<!-- 占位骨架，防止加载前塌陷 -->
										<view v-else
											class="w-[200rpx] h-[42rpx] bg-[#eaeaea] rounded-[6rpx] mr-[30rpx]" />
									</template>

									<!-- 文本类型 -->
									<template v-else>
										<view v-if="InviteContent"
											class="nut-cell__value fz-12 w-[400rpx] truncate text-right">
											{{ InviteContent }}
										</view>
									</template>
								</template>

								<!-- ===== venture 合营中心（高度固定宽度自适应） ===== -->
								<template v-else-if="item.path === 'venture'">
									<template v-if="CoopType === 2">
										<umy-img v-if="CoopContent" :src="imgSrc(CoopContent)" class="h-[42rpx]" />
										<view v-else
											class="w-[200rpx] h-[42rpx] bg-[#eaeaea] rounded-[6rpx] mr-[30rpx]" />
									</template>

									<template v-else>
										<view v-if="CoopContent"
											class="nut-cell__value fz-12 w-[400rpx] truncate text-right">
											{{ CoopContent }}
										</view>
									</template>
								</template>

								<!-- ===== 签到（ShowMethod: 1文本 / 2图片，高度固定宽度自适应） ===== -->
								<template v-else-if="item.path === '/pages/signIn/index'">
									<template v-if="Number(ShowMethod) === 2">
										<umy-img v-if="item.right || ShowContent"
											:src="imgSrc(item.right || ShowContent)" class="h-[42rpx]" />
										<view v-else
											class="w-[200rpx] h-[42rpx] bg-[#eaeaea] rounded-[6rpx] mr-[30rpx]" />
									</template>

									<template v-else>
										<view v-if="item.right || ShowContent"
											class="nut-cell__value fz-12 w-[400rpx] truncate text-right">
											{{ item.right || ShowContent }}
										</view>
									</template>
								</template>

								<!-- ===== supportAgent 合营专属扶持 ===== -->
								<template v-else>
									<view v-if="item.right"
										class="nut-cell__value fz-12 w-[400rpx] truncate text-right">
										{{ item.right }}
									</view>
								</template>
							</view>
						</view>
					</template>

					<!-- ===== desc（非 support） ===== -->
					<template #desc
						v-if="item.path !== 'supportUser' && item.path !== 'supportAgent' && item.path !== '/pages/signIn/index' && item.path !== 'venture'">
						<view class="flex">
							<view class="ml-auto mr-[8rpx]">
								{{ item.right }}
							</view>
						</view>
					</template>

					<!-- ===== right arrow ===== -->
					<template #link>
						<umy-item-right />
					</template>
				</nut-cell>

			</div>
		</scroll-view>
	</div>
</template>

<style scoped lang="scss">
.read-the-docs {
	color: #888;
}

.card {
	padding: 30rpx 0 !important;
	border-radius: 40rpx !important;
}

.mine-wrap {
	// background-color: rgb(238, 238, 238);
	--nut-cell-group-title-font-size: 32rpx;
	--nut-cell-group-title-color: #000;
}

.info_bg {
	background-image: linear-gradient(to top, #762cde, #dbe1f0);
}

.orange .info_bg {
	background-image: linear-gradient(to top, #f28c10, #fdefc4);
}

.info-wrap {
	height: 198rpx;

	margin-bottom: 20rpx;
	padding: 44rpx 56rpx 32rpx;

	.top-part {
		display: flex;
		justify-content: space-between;
		// align-items: center;
		margin-bottom: 30rpx;

		.user-wrap {
			display: flex;
			align-items: center;

			.head {
				margin-right: 24rpx;
			}

			.name {
				color: white;
				font-size: 34rpx;
				display: flex;
				align-items: center;
				height: 40rpx;

				.copy-btn {
					background-color: var(--theme-color, #0c186c);
					height: 40rpx;
					margin-left: 10rpx;
				}
			}

			.rank-wrap {
				color: white;
				font-size: 24rpx;
				display: flex;
				align-items: center;
				margin-top: 12rpx;

				.vip-rank {
					color: var(--theme-color, #0c186c);
					border-radius: 20rpx;
					border: 2rpx solid var(--theme-color, #0c186c);
					padding: 0 12rpx;
					margin-left: 8rpx;
				}
			}
		}

		.bonus-wrap {
			color: rgb(51, 51, 51);
			font-size: 24rpx;

			image {
				margin: 0 auto;
			}
		}
	}

	.balanceLine {
		justify-content: space-between;
		align-items: center;

		.balanceTitle {
			color: var(--theme-color, #0c186c);
			line-height: 44rpx;
			border: 2rpx solid var(--theme-color, #0c186c);
			min-width: 146rpx;
			padding: 0 10rpx;
			border-radius: 200rpx;
			text-align: center;
			font-size: 28rpx;
		}
	}

	.items-group {
		display: flex;
		justify-content: space-between;
		padding-top: 30rpx;

		.item {
			min-width: 100rpx;
			display: flex;
			flex-direction: column;
			align-items: center;
			color: rgba(51, 51, 51);
			font-size: 24rpx;

		}
	}
}

.bigTitle {
	font-size: 36rpx;
	margin-bottom: 29rpx;
	color: rgb(51, 51, 51);
	margin-left: 30rpx;
}

.commonCard {
	margin-bottom: 19rpx;

	:deep() {
		.van-cell__title {
			flex: 3;
		}
	}
}

.noLogin {
	padding-bottom: 72rpx;

	.login-btn {
		height: 60rpx;
		line-height: 60rpx;
		min-width: 144rpx;
		text-align: center;
		font-size: 24rpx;
		color: var(--theme-color, #0c186c);
		border: 2rpx solid var(--theme-color, #0c186c);
		font-weight: bold;
		border-radius: 20rpx;
		margin-right: 16rpx;
	}

	.register-btn {
		background-color: var(--theme-color, #0c186c);
		height: 60rpx;
		line-height: 60rpx;
		min-width: 144rpx;
		text-align: center;
		color: #fff;
		font-weight: bold;
		border-radius: 20rpx;
	}

	.desc {
		font-size: 26rpx;
		color: rgb(153, 153, 153);
		margin-top: 20rpx;
	}
}

.dark {

	.head .user-info .name,
	.bonus-wrap span,
	.text {
		color: #fffc;
	}

	.balanceTitle {
		color: #d9c090 !important;
		border: 2rpx solid #d9c090 !important;
	}

	// .van-nav-bar {
	//   --van-nav-bar-background: #242e42 !important;
	//   --van-nav-bar-title-text-color: #fff;
	//   .van-icon {
	//     color: #fff !important;
	//   }
	// }
	.noLogin {
		$themeCor: #d9c090;

		.login-btn {
			color: $themeCor;
			border: 2rpx solid $themeCor;
		}

		.register-btn {
			background-color: $themeCor;
		}
	}

	.user-info .name {
		color: #fff !important;
	}

	.rank-wrap {
		color: #fffc !important;

		.vip-rank {
			color: #b9a37a !important;
			border-color: #b9a37a !important;
		}
	}

	.goout {
		color: #b9a37a;
	}

	.mine-wrap {
		background-color: #2e3442;

		image {
			filter: invert(80%) sepia(51%) saturate(237%) hue-rotate(358deg) brightness(93%) contrast(81%);
			// filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
		}

		.info-wrap {
			background: #1a202c;
		}

		.card {
			.bigTitle {
				color: #fff;
			}

			background-color: #1a202c;
			--van-cell-background: #1a202c;
			--van-cell-text-color: #fffc;

			// img {
			//   filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
			// }
		}
	}
}

.dark_green {

	.head .user-info .name,
	.bonus-wrap span,
	.text {
		color: #fffc;
	}

	// .van-nav-bar {
	//   --van-nav-bar-background: #242e42 !important;
	//   --van-nav-bar-title-text-color: #fff;
	//   .van-icon {
	//     color: #fff !important;
	//   }
	// }
	.balanceTitle {
		color: #c9fc01 !important;
		border: 2rpx solid #c9fc01 !important;
	}

	.noLogin {
		$themeCor: #c9fc01;

		.login-btn {
			color: $themeCor;
			border: 2rpx solid $themeCor;
		}

		.register-btn {
			background-color: $themeCor;
			color: #000;
		}
	}

	.user-info .name {
		color: #fff !important;
	}

	.rank-wrap {
		color: #fffc !important;

		.vip-rank {
			color: #c9fc01 !important;
			border-color: #c9fc01 !important;
		}
	}

	.goout {
		color: #c9fc01;
	}

	.mine-wrap {
		background-color: #2e3442;

		image {
			filter: invert(83%) sepia(6%) saturate(1287%) hue-rotate(16deg) brightness(104%) contrast(108%);
		}

		.info-wrap {
			background: #1a202c;
		}

		.card {
			.bigTitle {
				color: #fff;
			}

			background-color: #1a202c;
			--van-cell-background: #1a202c;
			--van-cell-text-color: #fffc;

			// img {
			//   filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
			// }
		}
	}
}

:deep(.van-image__error) {
	background: transparent !important; // 或具体颜色值如 #333
}

:deep(.nut-cell-group__wrap) {
	margin-top: 0 !important;
}

:deep(.nut-cell__value) {
	font-family: SourceHanSansSC;
	color: #98a0bf;
	display: flex;
	justify-content: flex-end;
	align-items: center;
	font-size: 28rpx;
}

:deep(.nut-cell) {
	font-family: SourceHanSansSC;
	color: #404565;
}

.itemText {
	font-family: SourceHanSansSC;
	color: #404565;
}

.orange .itemText {
	color: #62646c !important;
}

.orange .text-\[\#5a5d6c\] {
	color: #0b1028 !important;
}

.orange .text-\[\#fff\] {
	color: #f4f6fa !important;
}

.orange .text-\[\#121b34\] {
	color: #FFFFFF !important;
}

.truncate {
	overflow: unset;

}
</style>

<style lang="scss">
// nut-cell__value 是 nut-cell 组件内部渲染的节点，不在本 SFC 模板里，
// scoped 的 :deep() 需要 .orange 祖先带上本组件的 data-v 属性才能命中，
// 但 .orange 是外层主题包裹节点，不带本组件 data-v，:deep() 恒不生效，
// 因此用非 scoped 样式块 + .mine-wrap 限定范围来覆盖。
// 「合营中心」等走 #desc 插槽的行，文字被套了一层没有 class 的裸 view，
// 该裸 view 会命中全局无 class 的 view 颜色重置规则，直接声明会盖过继承值，
// 必须显式再覆盖一层子级 view，才能让「合营中心」右侧文案也变色。
.orange .mine-wrap .nut-cell__value,
.orange .mine-wrap .nut-cell__value view {
	color: #fc5800 !important;
}
</style>
