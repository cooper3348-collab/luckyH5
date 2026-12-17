<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { t } from '@/i18n';
import {

  getRepairPage,
  getRepairOrderPage,


} from '@/api/cash';
import { goRoute } from "@/utils/route";
import { imgSrc } from '@/api/axios';
import { onShow } from '@dcloudio/uni-app';
const index = ref(0);
const show = ref(false)
const dataList = ref<any[]>([]);
const dataOrderList = ref<any[]>([]);
const imageUrl = ref('')
const getData = () => {
  let params: any = {
    Size: 100,
    Idx: 1,
  };
  dataList.value = [];
  getRepairPage(params)
    .then((res: any) => {
      if (res.status?.Code === 'ES_1000') {
        dataList.value = res.data?.Rows || [];
      }
    })
  getRepairOrderPage(params)
    .then((res: any) => {
      if (res.status?.Code === 'ES_1000') {
        dataOrderList.value = res.data?.Rows || [];
      }
    })
};
onShow(() => {
  getData();
});

const listData = computed(() => {
  if (index.value === 0) {
    return dataList.value;
  } else {
    return dataOrderList.value;
  }
});
const goAdd = (item: any) => {
  uni.setStorageSync('replenishmentData', item);
  goRoute({
    url: '/pages/me/menu?name=OrderReplenishmentAdd&title=' + t("申请补单")
  })

};
</script>
<template>
  <div class="over j-s-e f-col bg-[#F4F5FC] h-[100%] pb-[80rpx]">
    <view class="bg-[#fff] f-row f-cc relative f-s fz-14 border-b-1 border-[#dfdddd]">
      <div
        :class="['relative px-[4rpx] w-[300rpx] f-row f-cc cursor-pointer h-[80rpx] content-center', index === 0 ? 'theme_box_back text-[#9f4cf5]' : 'text-[#656566]2']"
        @tap="index = 0">
        {{ $t('自助补单') }}
      </div>

      <div
        :class="['relative px-[4rpx] cursor-pointer w-[300rpx] f-row f-cc h-[80rpx] content-center', index === 1 ? 'theme_box_back text-[#9f4cf5]' : 'text-[#656566]']"
        @tap="index = 1">
        {{ $t('补单列表') }}
      </div>

    </view>
    <div class="h-[100%] ">
      <scroll-view scroll-y class="h-[100%]">
        <div class="f-col flex-1 pt-[20rpx]">
          <view class="f-col flex-1" v-if="listData.length > 0">
            <view v-for="(item, tIndex) in listData" :key="tIndex"
              class="f-row mb-[30rpx] bg-[white] mx-[20rpx] rounded-[20rpx] fz-12 p-[20rpx] text-[#000]">
              <view class="f-col">
                <view class="h-[32rpx]">{{ t("订单编号:") }}</view>
                <view class="h-[32rpx] mt-[20rpx]">{{ t("充值时间:") }}</view>
                <view class="h-[32rpx] mt-[20rpx]">{{ t("充值通道:") }}</view>
                <view class="h-[32rpx] mt-[20rpx] ">{{ t("充值金额:") }}</view>
                <view class="h-[32rpx] mt-[20rpx]">{{ t("状态:") }}</view>
                <view class="h-[32rpx] mt-[20rpx]" v-if="index == 1 && item.Status == 1">{{ t("备注:") }}</view>
              </view>
              <view class="flex-1 f-col ml-[20rpx] ">
                <view class="h-[32rpx] f-row f-a-c">{{ item.DepositOrderNo }}</view>
                <view class="h-[32rpx] mt-[20rpx] f-row f-a-c">{{ item.RchgAt }}</view>
                <view class="h-[32rpx] mt-[20rpx] f-row f-a-c">{{ item.ChannelName }}</view>
                <view class="h-[32rpx] mt-[20rpx] f-row f-a-c text-[#c94747]">{{ item.RchgAmount }}</view>
                <view class="h-[32rpx] mt-[20rpx] f-row f-a-c f-row j-s-e">
                  <span v-if="index !== 0">{{ item.StatusName }}</span>
                  <span v-else>{{ t("待申请") }}</span>

                  <view class="bg-[#A122FF] text-[white] py-[10rpx] px-[30rpx] rounded-[20rpx]" v-if="index == 0"
                    @tap="goAdd(item)">{{
                      t('申请补单') }}</view>
                  <view class="bg-[#A122FF] text-[white] py-[10rpx] px-[30rpx] rounded-[20rpx]" v-else
                    @tap="imageUrl = item.Image; show = true;">{{ t('查看充值凭证') }}
                  </view>
                </view>
                <view class="h-[32rpx] mt-[20rpx] f-row " v-if="index == 1 && item.Status == 1">{{ item.Remark }}
                </view>
              </view>
            </view>
          </view>
          <nut-empty v-else />
        </div>
      </scroll-view>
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
.orange .text-\[\#9f4cf5\] {
  color: #ff4e00 !important;
}
.orange .theme_box_back::before {
  background-color: #ff4e00;
}
</style>
