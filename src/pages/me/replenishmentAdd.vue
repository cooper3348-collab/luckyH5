<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { t } from '@/i18n';
import { startUpload } from '@/utils/uploadFile';
import {
  user_deposit_cfg,
  addRepairOrder

} from '@/api/cash';
import { imgSrc } from '@/api/axios';
const dataList = ref<any[]>([]);
const imageUrl = ref('')
const show = ref(false);
const selectImage = ref('')
onMounted(async () => {
  const res = uni.getStorageSync('replenishmentData');
  console.log(res)
  if (res) {
    dataList.value = [res];
  }
  user_deposit_cfg().then((res) => {
    console.log(res);
    imageUrl.value = res.data?.Image
  })
});
const listData = computed(() => {
  return dataList.value;
});
const uploadRes = ref<any>(null);
const clickChoose = () => {
  uni.chooseImage({
    count: 1,
    success: async (res) => {
      uploadRes.value = res
      const file = res.tempFiles[0];
      const max = 10 * 1024 * 1024;
      if (file.size > max) {
        uni.showToast({ icon: 'none', title: t('图片文件大小不能超过 10Mb') });
        return;
      }
      console.log('选择图片', res.tempFilePaths[0]);
      selectImage.value = res.tempFilePaths[0];
    }
  });
}
const startUploadFile = (
  target: {
    tempFile?: File;
    tempFilePath: string;
    name: string;
    size: number;
  },
  paste?: (s?: string) => void
) => {
  console.log(target);
  return new Promise((resolve, reject) => {
    startUpload(target, {
      start: () => {
        uni.showLoading({
          mask: true,
          title: t('图片上传中')
        });
      },
      end: (e) => {
        if (e.data?.FilePath) {
          resolve(e.data.FilePath);
        } else {
          reject(e);
        }
      }
    });
  });
};
const clickAdd = async () => {
  if (selectImage.value == '') {
    uni.showToast({ icon: 'none', title: t('请上传凭证') });
    return;
  }
  const Image = await startUploadFile({
    tempFile: uploadRes.value.tempFiles[0],
    tempFilePath: uploadRes.value.tempFilePaths[0],
    name: uploadRes.value.tempFilePaths[0].split('/').pop() || Date.now().toString(),
    size: uploadRes.value.tempFiles[0].size
  });
  addRepairOrder({
    UserDepositId: dataList.value[0].UserDepositId,
    Image: Image
  }).then((res) => {
    console.log(res);
    if (res.status.Code == 'ES_1000') {
      uni.showToast({ icon: 'none', title: t('申请成功') });
      setTimeout(() => {
        uni.navigateBack();
      }, 1000);
    } else {
      uni.showToast({ icon: 'none', title: res.status.Msg });
    }
  });
}
</script>
<template>
  <div class="over j-s-e f-col bg-[#F4F5FC] h-[100%] pb-[80rpx]">
    <div class="h-[100%] ">
      <div class="f-col flex-1 pt-[20rpx]">
        <view class="f-col flex-1" v-if="listData.length > 0">
          <view v-for="(item, tIndex) in listData" :key="tIndex"
            class="f-row mb-[30rpx] bg-[white] mx-[20rpx] rounded-[20rpx] fz-12 p-[20rpx] text-[#000]">
            <view class="f-col">
              <view class="h-[32rpx]">{{ t("订单编号:") }}</view>
              <view class="h-[32rpx] mt-[20rpx]">{{ t("充值时间:") }}</view>
              <view class="h-[32rpx] mt-[20rpx]">{{ t("充值通道:") }}</view>
              <view class="h-[32rpx] mt-[20rpx] ">{{ t("充值金额:") }}</view>
            </view>
            <view class="flex-1 f-col ml-[20rpx] ">
              <view class="h-[32rpx] f-row f-a-c">{{ item.DepositOrderNo }}</view>
              <view class="h-[32rpx] mt-[20rpx] f-row f-a-c">{{ item.RchgAt }}</view>
              <view class="h-[32rpx] mt-[20rpx] f-row f-a-c">{{ item.ChannelName }}</view>
              <view class="h-[32rpx] mt-[20rpx] f-row f-a-c text-[#c94747]">{{ item.RchgAmount }}</view>
            </view>
          </view>
        </view>
        <nut-empty v-else />
      </div>
      <view class="ml-[40rpx] mr-[20rpx] f-col">
        <view class="f-row j-s-e fz-18">
          <text class="text-[#000]">{{ t('请上传凭证:') }}</text>
          <text class="text-[#A122FF]" @tap="show = true">{{ t('查看上传凭证教程>>') }}</text>
        </view>
        <view class="bg-[white]  mt-[20rpx] w-[200rpx] rounded-[40rpx] f-cc f-a-c f-row  h-[200rpx]" @tap="clickChoose">
          <text class="text-[#C6C5C5] fz-32" v-if="selectImage == ''">+</text>
          <image :src="selectImage" mode="aspectFill" class="w-[100%] h-[100%]" v-else>
          </image>
        </view>
      </view>
      <view class="bg-[#A122FF] text-[white] fz-18 mt-[40rpx] rounded-[10rpx] f-cc f-row mx-[40rpx] py-[20rpx]"
        @tap="clickAdd">{{
          t("申请补单(订单催单)") }}
      </view>
    </div>
    <nut-popup v-model:visible="show">
      <img :src="imgSrc(imageUrl || '')" class="w-[496rpx]" />
    </nut-popup>
  </div>
</template>

<style lang="scss" scoped>
.cash-out-container {
  background: #eeeeee;
}

:deep(.nut-nav-bar) {
  background-color: var(--theme-color-n6, #eeeeee);
  color: var(--theme-color-txt, #000);
}

:deep(.nut-popup) {
  --nut-white: var(--theme-color-n3, #ffffff);
}

.item-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0;
}

.item-content {
  width: 33%;
  /* 每行 4 个 */
  padding: 10rpx;
  /* 去掉内边距 */
  margin: 0;
  /* 去掉外边距 */
  position: relative;
}

.item-content1 {
  width: 25%;
  /* 每行 4 个 */
  padding: 10rpx;
  /* 去掉内边距 */
  margin: 0;
  /* 去掉外边距 */
  position: relative;
}

.item-card {
  border: #ddd 1px solid;
  border-radius: 8rpx;
  box-sizing: border-box;
  position: relative;
}

.tip_bg {
  z-index: 1;
  background-image: url("@/static/electric_purple/replenish_bg.png");
  background-size: 100% 100%;
}

.orange .tip_bg {
  background-image: url("@/static/orange/replenish_bg.png");
}

:deep(.nut-cell) {
  padding: unset !important;
  margin-bottom: unset !important;
  background: unset !important;
}

.copy-icon {
  width: 64rpx;
  height: 64rpx;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.theme_box_back {
  position: relative;

  &::before {
    content: '';
    position: absolute;
    width: 100rpx;
    height: 4rpx;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    background-color: #9f4cf5;
  }
}
</style>
