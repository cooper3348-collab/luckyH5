<template>
  <umy-theme class="home text-[#000]">
    <view-head />
    <back-page :title="$t('活动详情')" class="text-[#000]" classMain="viewContent text-[#000] bg-[#eee]">
      <!-- <view class=""> -->
      <img :src="imgSrc(detailData.Image)" width="100%" class="bigImg" />
      <view class="mainBody">
        <view class="title">{{ detailData.Name }}</view>
        <view class="date" v-if="detailData.Start && detailData.End">{{ detailData.Start }} - {{ detailData.End }}</view>
        <view class="secTitle">{{ $t('活动描述') }}：</view>
        <rich-text :nodes="formatDetail(detailData.Description)" class="w-[100%] text-[#000] main_box"></rich-text>
        <view class="secTitle" v-if="detailData.Coupons?.length > 0">{{ $t('赠送卡券') }}：</view>
        <view class="couponCard" v-if="detailData.Coupons?.length > 0" v-for="item in detailData.Coupons" :key="item.Id">
          <view class="left">
            <view>{{ Number(item.Amount).toFixed(2) }}</view>
            <view style="font-size: 12px">{{ item.Name }}</view>
          </view>
          <view class="right">
            <view class="title">{{ $t(objName[item.Typ] || '') || '--' }}</view>
            <view>{{ $t('使用期限') }}：</view>
            <view class="time">{{ item.StartTime }} {{ $t('至') }} {{ item.EndTime }}</view>
          </view>
        </view>
        <nut-button type="primary" :disabled="loading" @tap="handleSubmit" style="width: 100%" v-if="detailData.Coupons?.length > 0">
          {{ $t('立即领取') }}
        </nut-button>
      </view>
      <!-- </view> -->
    </back-page>
  </umy-theme>
</template>

<script lang="ts">
import { imgSrc, imgSrcUrl } from '@/api/axios';
import { receiveActivityCoupons } from '@/api/user';
import { t } from '@/i18n';
import { defineComponent, ref } from 'vue';
import backPage from '../back-page.vue';
import viewHead from '../head.vue';
import { onShow } from '@dcloudio/uni-app';
import { useTheme } from '@/store';

export default defineComponent({
  components: { backPage, viewHead },
  setup(props, context) {
    const objName: any = {
      1: '<t=投注',
      2: '<t=充值',
      3: '<t=提现'
    };
    const loading = ref(false);
    const detailData = ref<IActivityListData>(uni.getStorageSync('activity_details') || {});
    onShow(() => {
      detailData.value = uni.getStorageSync<IActivityListData>('activity_details') || {};
    });

    const handleSubmit = () => {
      loading.value = true;
      receiveActivityCoupons({ Id: Number(detailData.value.Id) }).then((res) => {
        if (res?.status?.Code === 'ES_1000') {
          uni.showToast({ title: t('领取成功'), icon: 'none' });
        } else {
          uni.showToast({ title: res?.status?.Msg, icon: 'none' });
        }
        loading.value = false;
      });
    };

    const formatDetail = (html: string) => {
      if (!html) return '';

      html = html.replace(/<img\b[^>]*\bsrc=['"]([^'"]+)['"][^>]*>/gi, (match, src) => {
        if (!/^https?:\/\//i.test(src)) {
          const newSrc = imgSrcUrl(src.replace(/^\/+/, ''));

          return match.replace(src, newSrc);
        }
        return match;
      });

      return html;
    };

    const theme = useTheme();

    return { detailData, imgSrc, theme, objName, loading, handleSubmit, formatDetail };
  }
});
</script>

<style scoped lang="scss">
.viewContent {
  background-color: #eeeeee;
  position: relative;
  .bigImg {
    width: 100%;
    height: 294rpx;
  }

  .mainBody {
    // position: absolute;
    position: relative;
    height: 100%;
    margin: 0 20rpx;
    border-radius: 16rpx;
    background-color: #fff;
    padding: 20rpx;
    box-sizing: border-box;
    color: rgb(51, 51, 51);

    .title {
      font-size: 32rpx;
      font-weight: bold;
      color: #000;
    }

    .date {
      font-size: 24rpx;
      color: rgb(102, 102, 102);
      line-height: 40rpx;
      margin-top: 10rpx;
    }

    .secTitle {
      font-size: 26rpx;
      line-height: 44rpx;
      margin: 20rpx 0;
    }

    .couponCard {
      box-shadow: 0 4rpx 12rpx rgba(106, 106, 106, 0.25);
      padding: 40rpx;
      margin-bottom: 40rpx;
      display: flex;
      align-items: center;

      .left {
        color: rgb(12, 24, 108);
        margin-right: 40rpx;
        font-size: 44rpx;
      }

      .right {
        color: rgb(153, 153, 153);
        font-size: 24rpx;
        .title {
          color: rgb(51, 51, 51);
          font-size: 28rpx;
        }
      }
    }
  }
}

.main_box {
  :deep(img) {
    width: 100% !important;
  }
}
</style>
