<script setup lang="ts">
	import { onMounted, ref, reactive, computed, nextTick } from 'vue';
	import { useUser ,useConfig} from '@/store';
	import { goReplace, goRoute } from '@/utils/route';
	import { imgSrc ,uploadFile} from '@/api/axios';
	import { getImgUrl } from '@/utils/staticimg';
	import { daogtailieb, getCurrencyDetail ,guanfdongtdianzan,guanfdongpnglum,guanfdongtiajiapl} from '@/api/dongtai';
	import { getLangApi, t } from '@/i18n';
	import ActionMenu from './components/ActionMenu.vue'
	import CommentInput from './components/CommentInput.vue'


	const imgUrlRef = ref();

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

	}

	// const onEditAvatar = () => {
	//   uni.showModal({
	//     title: t('上传提醒'),
	//     content: t('上传图片'),
	//     showCancel: true,
	//     // cancelText: t('系统头像'),
	//     confirmText: t('上传图片'),
	//     success({ confirm }) {
	//       if (confirm) {
	//         uni.chooseImage({
	//           count: 1,
	//           success: async (res: any) => {
	//             const tempFilePath = res.tempFilePaths[0];
	//             const data = await uploadFile('file', tempFilePath);
	//             if (data?.status?.Code == 'ES_1000') {
	//               await upUserInfo(data.data?.FilePath);
	//             }
	//           }
	//         });
	//       } else {
	//         imgUrlRef.value.open();
	//       }
	//     }
	//   });
	// };
	// // 存储图片路径（新图片会插入到数组开头）
	const imageList = ref<string[]>([]);
	// 选择图片并插入到最前面
	const chooseImage = () => {
	  uni.chooseImage({
	    count: 1, // 每次上传1张，确保新图单独前置
	    sizeType: ['original', 'compressed'],
	    sourceType: ['album', 'camera'],


	    success: async (res: any) => {
	            const tempFilePath = res.tempFilePaths[0];
	            const data = await uploadFile('file', tempFilePath);
	            if (data?.status?.Code == 'ES_1000') {

					// imageList.value.unshift(...res.tempFilePaths);
	              await upUserInfo(data.data?.FilePath);
	            }
	          }
		// (res) => {
	 //      // 关键：将新图片路径插入到数组开头（unshift）
		//   // const data = await uploadFile('file', ...res.tempFilePath);
	 //      imageList.value.unshift(...res.tempFilePaths);
	 //    }
	  });
	};
	async function upUserInfo(FilePath: string, close = false) {
	  console.log(FilePath,'FilePath')
	  imageList.value.unshift(FilePath);
	};
	// 删除指定图片
	const deleteImage = (index: number) => {
	  imageList.value.splice(index, 1);
	};
</script>

<template>
	<!-- <umy-theme class="lottery text-[#000]" :show="false"> -->
		 <nut-notify class-name="BInfoNotify" />
		 <!-- 顶部栏 -->
		 <view class="h-[115rpx] p-r w-[100%] bg-[#fffff] mt-[var(--umy-bar-top)]">
		   <view class="f-row f-cc h-[100%] fz-16 font-[600]">
		     <!--  {{ $t('大舞台') }} -->
		   </view>
		   <view class="p-a inset-[0_0_0_0] px-[20rpx] f-row f-a-c j-s-e h-[100%] z-1 w-[100%]">
		     <view>
				 <view @tap="goBack" style="color: #000;">
					 取消
				 </view>
		       <!-- <uni-icons type="arrow-left" @tap="goBack" size="46rpx" /> -->
		     </view>

		    <view @tap="datur" style="color: #000;">
		       <view>发布</view>
		     </view>

		   </view>
		 </view>
	<view class="" style="height: 100vh; overflow-y: auto; background-color: #fff;">
		<view style="margin: 20rpx;  border-bottom: 1px solid #9fa7c1;">
			<view style="padding: 20rpx;"><input class="uni-input"  v-model="changeValue" placeholder="这一刻的想法......" /></view>
		</view>

		<!-- <view @tap="onEditAvatar" style="color: #000;">123</view> -->

		<view class="upload-wrapper">
		  <!-- 图片上传区域（一行显示） -->
		  <view class="upload-line" style="margin: 20rpx; padding-left: 15rpx; display: flex; flex-wrap: wrap;">
		    <!-- 1. 自定义上传按钮（始终在最前面） -->
		    <view class="upload-btn" style="width: 150rpx; height: 150rpx; overflow: hidden; margin: 10rpx;" @click="chooseImage">
		      <!-- <uni-icons type="plus" size="36" color="#666"></uni-icons> -->
			  <image class="tupdax" :src="getImgUrl('@/static/electric_purple/invalid-name.png')" mode="scaleToFill" />
		    </view>

		    <!-- 2. 已上传图片列表（新图在前） -->
		    <view  style="width: 150rpx; height: 150rpx; overflow: hidden;position: relative;margin: 10rpx;"
		      class="image-item"
		      v-for="(img, index) in imageList"
		      :key="index"
		    >
		      <image :src="	imgSrc(img)" mode="aspectFill" style="width: 100%; height: 100%;"></image>
		      <!-- 删除按钮 -->
		      <view class="delete-btn" @click.stop="deleteImage(index)">
		        <uni-icons type="close" size="24" color="#fff"></uni-icons>
		      </view>
		    </view>
		  </view>
		</view>
		  <view class="upload-line" style="margin: 0rpx 20rpx; display: flex; flex-wrap: wrap;">
			<view class="upload-btn" style="width: 110rpx; height: 110rpx; overflow: hidden; margin: 10rpx;" @click="chooseImage">
			  <!-- <uni-icons type="plus" size="36" color="#666"></uni-icons> -->
			  <image class="tupdax" :src="getImgUrl('@/static/electric_purple/invalid-namee.png')" mode="scaleToFill" />
			</view>

			<view style="margin-top: 30rpx;">

				<view class="dasfsf">
					动态打赏
				</view>
				<view class="dasf">
					满足当日存款100或者最近三天存款5000元
				</view>
			</view>
		</view>





	</view>
	<!-- </umy-theme> -->
</template>

<style lang="scss" scoped>
	.dasfsf{
		 font-family: SourceHanSansSC;
		  font-size: 30rpx;
		  font-weight: 500;
		  font-stretch: normal;
		  font-style: normal;
		  line-height: normal;
		  letter-spacing: 0.52rpx;
		  text-align: left;
		  color: #3b3b3d;
	}
	.dasf{
		font-family: SourceHanSansSC;
		  font-size: 25rpx;
		  font-weight: 500;
		  font-stretch: normal;
		  font-style: normal;
		  line-height: normal;
		  letter-spacing: 0.47rpx;
		  text-align: left;
		  color: #ff373c;
	}
	.tupdax{
		width: 100%;
		height: 100%;
	}

	/* 删除按钮 */
	.delete-btn {
	  position: absolute;
	  top: 0;
	  right: 0;
	  width: 40rpx;
	  height: 40rpx;
	  background-color: rgba(255, 0, 0, 0.7);
	  display: flex;
	  align-items: center;
	  justify-content: center;
	}
</style>
