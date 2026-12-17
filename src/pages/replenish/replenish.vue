<template>
  <div class="cash-out-container min-h-[var(--view-def-h)] bg-[#eee]">
    <div class="main">
      <div class="item-list" v-if="list.length > 0">
        <div class="item-card p-r bg-[#fff]" v-for="item in list" :key="item.Id" @tap="itemClick(item)">
          <div class="sub-title">{{ item.ShowName || item.Name }}</div>
          <img :src="imgSrc(item.Image)" alt="" />
          <div
            class="p-a imageBg f-row f-a-c pl-[8rpx] pr-[8rpx] fz-12"
            style="color: #fff"
            v-if="item?.Reward && item?.Reward?.find((x) => x.Typ == 2)"
          >
            {{ $t('赠') }} {{ item?.Reward?.find((x) => x.Typ == 2)?.Min + '~' + item?.Reward?.find((x) => x.Typ == 2)?.Max }}
          </div>
        </div>
      </div>
      <span v-else class="min-h-[200rpx] f-row f-cc">
        {{ $t('暂无数据') }}
      </span>
    </div>
    <uni-popup ref="popupRef" safe-area :mask-click="false" :is-mask-click="false" type="bottom">
      <recharge-list
        :sel-item="selItem"
        @close="
          () => {
            console.log(selItem);
            selItem = undefined;
            popupRef.close();
          }
        "
      />
    </uni-popup>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue';
import { getPayChannelList, type IPayChannelData } from '@/api/cash';
import { useConfig, useUser } from '@/store';
import { onShow } from '@dcloudio/uni-app';
import { imgSrc } from '@/api/axios';
import { t } from '@/i18n';
import rechargeList from './popup.vue';
const popupRef = ref();
const mConfig = useConfig();
const userData = useUser();
const selItem = ref();
uni.setNavigationBarTitle({ title: t('充值') });
const list = ref([] as IPayChannelData[]);
const getData = () => {
  let moni = '3' as '1' | '2' | '3';
  // #ifdef H5||APP
  moni = '1';
  // #endif
  getPayChannelList(userData.user?.Currency, moni).then((res: any) => {
    if (res.status?.Code == 'ES_1000') {
      list.value = res.data?.Rows || [];
      // getRechargeChannelList({
      //   ChannelType: obj.ChannelCode,
      //   CurrencyCode: userStore.defaultCurrency,
      //   Device: 'mobi'
      // })
    }
  });
};

onShow(async () => {
  getData();
});

// function service() {
//   uni.navigateTo({
//     url: '/pages/service/index'
//   });
// }
function itemClick(item: any) {
  //弹出
  selItem.value = item;
  popupRef.value.open('bottom');
}
</script>

<style lang="scss" scoped>
/* 基础样式 */

.main {
  padding: 0 48rpx 24rpx;
  .item-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;

    .item-card {
      width: 317rpx;
      height: 176rpx;
      border-radius: 20rpx;
      box-shadow: 0 4rpx 12rpx rgba(106, 106, 106, 0.25);
      margin-top: 24rpx;
      padding: 32rpx 24rpx;
      position: relative;

      .sub-title {
        color: rgba(51, 51, 51, 0.8);
        font-size: 32rpx;
        font-weight: bold;
      }

      img {
        width: 62rpx;
        height: 62rpx;
        position: absolute;
        right: 24rpx;
        bottom: 32rpx;
      }
      .imageBg {
        min-width: 40rpx;
        height: 48rpx;
        position: absolute;
        border-radius: 12rpx 12rpx 0 12rpx;
        background-image: linear-gradient(90deg, rgb(214 81 74), rgb(238 171 94));
        right: -15rpx;
        top: 6rpx;
        &::before {
          bottom: -14rpx;
          right: 0;
          content: '';
          position: absolute;
          width: 14rpx;
          height: 14rpx;
          background-image: linear-gradient(135deg, rgb(214 81 74) 0, rgb(214 81 74) 50%, #fff0 50%);
        }
      }
    }
  }
}
</style>
