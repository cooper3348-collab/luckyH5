<template>
	<view class="container">
		<view class="w-[100%] h-[300rpx] flex f-j-c f-a-e" @tap="onConfirmClickgb">
			<image :src="getImgUrl('@/static/electric_purple/signal-2025-10-22-134443.png')" style="width: 510rpx; height: 123rpx;">
			</image>
		</view>
		<view class="content">
			<scroll-view class="scroll-view" scroll-y @scrolltolower="onScroll">

				<!-- 商品列表 -->
				<view class="borders ding">
					<view class="borderst ding_x">
						<view class="goods-grid">
							<view v-for="(item, index) in goodsList" :key="index" class="goods-item"
								:class="{ 'active': item.selected }" @tap.stop="toggleSelect(index)">
								<view style="padding: 20rpx; width: 100%; text-align: center;">
									<image :src=" imgSrc(item.Image)" class="goods-img"
										style="width: 100%; height: 120rpx;">
									</image>
									<view>
										<text class="goods-name">{{ item.GiftName }}</text>
									</view>
									<view>
										<text class="goods-price">{{ item.Amount }}</text>
									</view>
									<!-- 选中状态指示器 -->
									<!-- <view class="selected-indicator" v-if="item.selected">
							  <text class="selected-text">已选</text>
							</view> -->
								</view>
							</view>
						</view>
					</view>
				</view>
			</scroll-view>
			<!-- 打赏按钮 -->
			<view class="h-[150rpx] flex f-cc">
				<button class="reward-btn" @tap.stop="handleReward">{{$t('打赏')}}</button>
			</view>
		</view>
    <UmyPayPassWord v-if="showPasswordInput" :visible="showPasswordInput" :rechargeAmount="mUser.user.Unit + selectAmount" :is-pop="true"
                    :rechargeDesc="t('打赏')" :rechargeTitle="t('请输入提现密码')" :password-length="6" @confirm="handlePasswordComplete"
                    @close="showPasswordInput = false"  />
	</view>
</template>

<script setup lang="ts">
	import { getImgUrl } from '@/utils/staticimg';
	import { onMounted, ref, reactive, computed, nextTick, onUnmounted } from 'vue';
	import { useUser, useConfig } from '@/store';
	import { imgSrc } from '@/api/axios';
	import { daogtailieb, getCurrencyDetail, guanfdongtdianzan, guanfdongpnglum, guanfdongtiajiapl, guanfdongtiajiapl_huifu, dashangliwu, dongtaidashang } from '@/api/dawutai';
	import { hasWithdrawPassword } from '@/api/user'
	import { getLangApi, t } from '@/i18n';
  import UmyPayPassWord from "@/components/umy-payPassWord.vue";
	const isLoading = ref(false); // 是否正在加载
	const noMore = ref(false); // 是否没有更多数据
	const showPasswordInput = ref(false); // 是否没有更多数据
	const page = ref(1); // 当前页码
  const mUser=useUser()
	const loading = ref(false);
	const hasMore = ref(true); // 是否还有更多数据
	const Idx = ref(1);
	const Size = ref(40);
	const selectId = ref('');
	const selectAmount = ref('');
	const emit = defineEmits(['submit', 'guanbi']);
	const props = defineProps<{ query : any }>();

	function decimal(str : string, dec = 2) {
		const decIndex = str.indexOf('.');
		if (decIndex > -1) {
			return +str.slice(0, decIndex + 1 + dec);
		} else {
			return +str;
		}
	}

	// 确认点击事件
	const handlePasswordComplete = (password: any) => {
    const data = {
      id: selectId.value,
      mima: password,
    }
    emit('submit', data);
	};


	// 商品数据结构
	interface Goods {
		image : string;
		name : string;
		price : number;
		selected : boolean;
	}

	// 模拟商品列表数据
	const goodsList = ref<Goods[]>([]);
	onMounted(() => {
		loadData();
		getHasPsw();
	});

	const hasPwd = ref(true)
	function getHasPsw() {
		hasWithdrawPassword().then((res) => {
			if (res.data) {
				hasPwd.value = res.data.HasWithdrawPass;
			}
		});
	}

	// 切换商品选中状态（单选）
	const toggleSelect = (index : number) => {
		console.log(`选择商品 ${index}`);

		// 获取当前选中状态
		const currentSelected = goodsList.value[index].selected;

		// 如果已经选中，则取消选择（可选）
		if (currentSelected) {
			goodsList.value[index].selected = false;
			console.log(`取消选择商品 ${index}`);
			return;
		}

		// 先取消所有商品的选中状态
		goodsList.value.forEach((item, i) => {
			if (i !== index) {
				item.selected = false;
			}
		});

		// 再选中当前点击的商品
		goodsList.value[index].selected = true;
		console.log(`选中商品 ${index}`);
	};

	const onConfirmClickgb = () => {
		showPasswordInput.value = false;
		emit('guanbi',);
	};
	// 打赏按钮点击事件
	const handleReward = () => {
		if (!hasPwd.value) {
			return uni.showToast({ title: '请先设置提现密码', icon: 'none' });
		}

		// 获取选中的商品
		const selectedGoods = goodsList.value.find(item => item.selected);
    console.log(selectedGoods);
		if (selectedGoods==undefined) {
			uni.showToast({ title: '请先选择商品', icon: 'none' });
			return;
		}
    showPasswordInput.value=true
		// 计算总金额
		selectId.value = selectedGoods.Id;
    selectAmount.value = selectedGoods.Amount;
		console.log('选中的商品：', selectId.value);
	};

	// 监听滚动事件
	const onScroll = (e : any) => {
		hasMore.value && loadData(Idx.value++, true);
	};
	const totalCount = ref(0); // 总条数
	// 加载数据
	const loadData = async (page = 1, isLoadMore = false) => {
		if (loading.value) return;

		loading.value = true;
		// 模拟API请求延迟
		// setTimeout(() => {
		try {
			// 使用模拟数据
			// const res = {
			// 	data: generateMockData(page, Size.value)
			// };

			dashangliwu({
				Idx: Idx.value,
				Size: Size.value,
			}).then((res) => {
				console.log(res.data, 'res.data99')
				// if (res.data && res.data.Rows) {
				// 数据转换：统一前后端数据结构
				console.log(res.data.Rows, 'res.data99')
				if (res.data.Rows?.length) {
					const transformedData = res.data.Rows


					if (isLoadMore) {
						// 加载更多，追加数据
						goodsList.value = [...goodsList.value, ...transformedData];
					} else {
						// 首次加载，替换数据
						goodsList.value = transformedData;
					}

					// 更新总条数
					totalCount.value = res.data.Total || 0;
					console.log(totalCount.value, 'totalCount.value')

					// 判断是否还有更多数据
					hasMore.value = goodsList.value.length < totalCount.value;
				}

				// }
			}).catch(error => {
				console.error('加载数据失败:', error);
			});


		} catch (error) {
			console.error('加载数据失败:', error);
			loadMoreStatus.value = '加载失败，点击重试';
		} finally {
			loading.value = false;
		}
		// }, 1000); // 模拟1秒的网络延迟
	};
</script>

<style scoped lang="scss">
	.borders {
		border-radius: 15rpx 15rpx 0rpx 0rpx;
	}

	.borderst {
		border-radius: 15rpx 15rpx 15rpx 15rpx;
	}


	.container {
		position: fixed;
		top: 0;
		bottom: 0;
    left: 50%  !important;;
    transform: translate(-50%, 0) !important;
    max-width: var(--app-max-width);
		z-index: 99;
		background-color: #696969;

		.content {
			width: 100%;
			height: calc(100% - 300rpx);
			background-color: #fff;
			padding: 20rpx;
			border-radius: 20rpx 20rpx 0 0;

			.scroll-view {
				width: 100%;
				height: calc(100% - 130rpx);
				background-color: #f6f6f6;
				padding: 20rpx;
				border-radius: 30rpx;
			}
		}

	}

	.goods-grid {
		display: flex;
		flex-wrap: wrap;
	}

	.goods-item {
		width: 23%;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin: 0 1% 20rpx;
		/* padding: 10rpx; */
		border-radius: 12rpx;
		background-color: #fff;
		overflow: hidden;
		color: #000;
		position: relative;
		transition: all 0.3s ease;
	}

	.goods-item.active {
		/* background-image: ; */
		background-image: url("@/static/electric_purple/active-bgids-.png");
		/* background-size: cover; */
		background-size: 100% 100%;

		/* height: 100%; */
		/* border: 2rpx solid #ff4d4f;
  background-color: #fff1f0; */
	}
	.orange .goods-item.active {
		background-image: url("@/static/orange/active-bgids-.png");
	}

	.uni-image {
		width: 100%;
		height: 100%;
	}

	.good-img {
		width: 120rpx;
		height: 120rpx;
		margin-bottom: 10rpx;
	}

	.goods-name {
		font-size: 24rpx;
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		width: 100%;
		margin-bottom: 10rpx;
	}

	.goods-price {
		font-size: 28rpx;
		/* color: #ff4d4f; */
		font-weight: bold;
	}

	.selected-indicator {
		position: absolute;
		top: 10rpx;
		right: 10rpx;
		background-color: #ff4d4f;
		color: white;
		padding: 5rpx 10rpx;
		border-radius: 20rpx;
		font-size: 20rpx;
	}

	.reward-btn {
		color: white;
		font-size: 30rpx;
		width: 400rpx;
		height: 90rpx;
		border-radius: 11rpx;
		background-color: #03d164;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.orange .reward-btn {
		background-color: #fc5800;
	}




	.containerf {
		background-color: #fff;
		/* display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: flex-start;
	min-height: 100vh;

	padding-top: 80rpx; */
	}

	.title {
		font-size: 36rpx;
		font-weight: 500;
		color: #333;
		margin-bottom: 20rpx;
		padding-top: 20rpx;
		text-align: center;
	}

	.pin-input-container {
		display: flex;
		justify-content: center;
		margin-bottom: 60rpx;
	}

	.pin-input-item {
		width: 80rpx;
		height: 80rpx;
		border: 2rpx solid #ccc;
		border-radius: 12rpx;
		margin: 0 10rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.pin-dot {
		width: 24rpx;
		height: 24rpx;
		border-radius: 50%;
		background-color: #333;
	}

	.forgot-password {
		font-size: 28rpx;
		color: #007aff;
		margin-bottom: 20rpx;
		text-decoration: underline;
		text-align: center;
	}

	.number-keyboard {
		width: 100%;
		padding: 20rpx;
		display: flex;
		flex-wrap: wrap;
	}

	.number-keys {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		width: 67%;
	}

	.number-key {
		width: 150rpx;
		height: 120rpx;
		background-color: #fff;
		/* border-radius: 50%; */
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 48rpx;
		font-weight: 500;
		margin: 2rpx;
		/* border: 1rpx solid #000; */
		/* box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1); */
	}

	.function-keys {
		/* display: flex;
	  justify-content: center; */
		/* margin-top: 20rpx; */
		width: 30%;
	}

	.key {
		/* width: 120rpx; */
		height: 100rpx;
		/* border-radius: 50%; */
		display: flex;
		align-items: center;
		justify-content: center;
		/* margin: 0 15rpx; */
		font-size: 36rpx;
		font-weight: 500;
		/* box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1); */
	}

	.backspace {
		background-color: #fff;
		color: #666;
	}

	.confirm {
		background-color: #CC6BF3;
		border-radius: 10rpx;
		width: 90%;
		margin: 0 auto;
		color: #fff;
	}

	.iconfont {
		font-family: "iconfont" !important;
		font-size: 40rpx;
		font-style: normal;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}

	.icon-backspace:before {
		content: "\e601";
	}
</style>
