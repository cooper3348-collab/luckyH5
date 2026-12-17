<script setup lang="ts">
	import { onMounted, ref, reactive, computed, nextTick } from 'vue';
	import { useUser, useConfig } from '@/store';
	import { goReplace, goRoute } from '@/utils/route';
	import { imgSrc } from '@/api/axios';
	import { getImgUrl } from '@/utils/staticimg';
	import { daogtailieb, getCurrencyDetail, guanfdongtdianzan, guanfdongpnglum, guanfdongtiajiapl } from '@/api/dongtai';
	import { getLangApi, t } from '@/i18n';
	import ActionMenu from './components/ActionMenu.vue'
	import CommentInput from './components/CommentInput.vue'

	const isChecked = ref(true);

onMounted(() => {
   isChecked.value = true; // 回显本地存储的状态
console.log(isChecked)
  // 示例2：从接口获取
  // api.getSwitchState().then(res => {
  //   isChecked.value = res.data.isOpen; // 回显接口返回的状态
  // });
});
	function goBack() {
		const mConfig = useConfig();
		const pages = getCurrentPages();
		const last = pages[pages.length - 2] as any;
		if (last) {
			goReplace({ url: decodeURIComponent(last.$page.fullPath) });
		} else {
			const last = uni.getStorageSync('last-home-page');
			mConfig.setNavName(last != 'TAB1' ? last || 'CUSTOMHOME' : 'CUSTOMHOME');
			
		}
		
	};
	function switch1Change(e) {
		console.log('switch1 发生 change 事件，携带值为', e.detail.value)
	}
</script>

<template>
	<umy-theme class="lottery text-[#000]" :show="false">
		<nut-notify class-name="BInfoNotify" />
		<!-- 顶部栏 -->
		<view class="h-[115rpx] p-r w-[100%] bg-[#f1f1f1]">
			<view class="f-row f-cc h-[100%] fz-16 font-[600]">
				<!-- {{ $t('大舞台') }}-->
			</view>
			<view class="p-a inset-[0_0_0_0] px-[20rpx] f-row f-a-c j-s-e h-[100%] z-1 w-[100%]">
				<view>
					<uni-icons type="arrow-left" @tap="goBack" size="46rpx" />
				</view>

				<!-- <view @tap="datur">
		       <uni-icons type="camera" size="46rpx" />
		     </view> -->

			</view>
		</view>
		<view class="bg-[#f1f1f1]" style="height: 100vh; overflow-y: auto;padding-bottom: 100rpx;">
			<view style="background-color: #fff; margin-bottom: 20rpx;">

				<view style="width: 100%; height: 400rpx;">
					<image class="tupdax" :src="getImgUrl('@/static/electric_purple/wechat.jpeg')" mode="scaleToFill" />
				</view>

				<view style=" margin: 20rpx; margin-top: -120rpx; padding-bottom: 50rpx;">
					<view style="display: flex;">
						<view class="tupms" style="">
							<image class="tupdax" style="border-radius: 20rpx;"
								:src="getImgUrl('@/static/electric_purple/wechat.jpeg')" mode="scaleToFill" />
						</view>
						<view class="qianm" style="">
							<view class="name_mz">12313</view>
							<view style="display: flex;align-items: center;">
								<view><uni-icons type="compose" size="46rpx" /></view>
								<view class="qianmingzi">暂为设置个性签名...</view>
							</view>
						</view>
					</view>
				</view>
				<view style="border-bottom: 1rpx solid #6d7fb3;"></view>


				<view
					style="display: flex; align-items: center; justify-content: space-between; margin: 20rpx;  height: 100rpx;">
					<view class="dognti">近期动态</view>
					<view><uni-icons type="forward" size="46rpx" /></view>
				</view>


			</view>

			<view style="background-color: #fff; margin-bottom: 20rpx; padding-bottom: 40rpx; ">
				<view class="quansf" style=" margin: 20rpx;  height: 100rpx;">
					<view class="dognti_j">对所有人可见</view>
					<view>
						<view>
							<switch  :checked="isChecked" color="#9E29F2" @change="switch1Change" />
						</view>
					</view>
				</view>
				<view class="quansf" style="margin: 20rpx; padding: 20rpx; background-color: #F3F4FA; height: 100rpx; border-radius: 20rpx;">
					<view class="touzhu"><text >近7天投注额：</text><text class="yansjg">0.00</text></view>
					<view class="touzhu"><text >盈利：</text><text class="yansjg_f">0.00</text></view>
				</view>
			</view>
			
			
			<view style="background-color: #fff; margin-bottom: 20rpx; padding-bottom: 50rpx; ">
				<view class="quansf" style=" margin: 20rpx;  height: 100rpx;">
					<view class="dognti_j_f">最近在玩</view>
					<!-- <view>
						<view>
							<switch  :checked="isChecked" color="#9E29F2" @change="switch1Change" />
						</view>
					</view> -->
				</view>
				<view class="quansf" style="margin: 20rpx; padding: 20rpx; background-color: #F3F4FA; height: 100rpx; border-radius: 20rpx;">
					<view class="touzhu"><text >近7天投注额：</text><text class="yansjg">0.00</text></view>
					<view class="touzhu"><text >盈利：</text><text class="yansjg_f">0.00</text></view>
				</view>
			</view>





		</view>
	</umy-theme>
</template>

<style lang="scss" scoped>
	.touzhu{
		 font-family: MicrosoftYaHei;
		  font-size: 29.5rpx;
		  font-weight: normal;
		  font-stretch: normal;
		  font-style: normal;
		  line-height: normal;
		  letter-spacing: 0.59rpx;
		  text-align: left;
		  color: #868eb2;
	}
	.yansjg{
		color:#316cf2
	}
	.yansjg_f{
		color:#11a926
	}
	.tupdax {
		width: 100%;
		height: 100%;
	}
	.quansf{
		display: flex; align-items: center; justify-content: space-between;
	}
	.dognti_j_f{
		font-family: SourceHanSansSC;
		  font-size: 34.5rpx;
		  font-weight: normal;
		  font-stretch: normal;
		  font-style: normal;
		  line-height: normal;
		  letter-spacing: 0.69rpx;
		  text-align: left;
		  color: #4a4a4a;
	}
.dognti_j{
	  font-family: SourceHanSansSC;
	  font-size: 24.5rpx;
	  font-weight: normal;
	  font-stretch: normal;
	  font-style: normal;
	  line-height: normal;
	  letter-spacing: 0.49px;
	  text-align: left;
	  color: #aeb3d0;
}
	.dognti {
		font-size: 29rpx;
		font-weight: normal;
		font-stretch: normal;
		font-style: normal;
		line-height: normal;
		letter-spacing: 0.58px;
		text-align: left;
		color: #4a4a4a;
	}

	.tupms {
		width: 30%;
		height: 180rpx;
		margin-top: 20rpx;
		margin-right: 20rpx;
	}

	.qianm {
		margin-left: 10rpx;
		margin-top: 50rpx;
		z-index: 999;
	}

	.qianmingzi {
		opacity: 0.53;
		font-family: SourceHanSansSC;
		font-size: 22rpx;
		font-weight: normal;
		font-stretch: normal;
		font-style: normal;
		line-height: normal;
		letter-spacing: 0.44rpx;
		text-align: left;
		color: rgba(109, 127, 179, 0.53);
	}

	.orange .qianmingzi {
		opacity: 1;
		color: #ACB3CA !important;
	}

	.name_mz {
		font-size: 61rpx;
		font-weight: bold;
		font-stretch: normal;
		font-style: normal;
		line-height: normal;
		letter-spacing: 0.62px;
		text-align: left;
		color: #fff;
	}
</style>