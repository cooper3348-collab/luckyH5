<template>
  <umy-theme class="home text-[#000]]">
    <electric-head :title="detailData.ShowName" />
    <scroll-view :scroll-y="true" :show-scrollbar="false"
      class="text-[#000] viewContent text-[#000] bg-[#eee] h-[var(--layout-nonav-view-h)]">
      <view class="mainBody">
        <template v-if="detailData.IsShowName">
          <view class="title mx-[20rpx]">{{ detailData.ShowName }}</view>
        </template>
        <template v-if="detailData.IsShowTime">
          <view class="date mx-[20rpx]" v-if="detailData.StartAt && detailData.StartAt">{{ detailData.StartAt }} - {{
            detailData.EndAt || $t('长期') }}</view>
        </template>
        <template v-if="detailData.IsShowName">
          <view class="secTitle mx-[20rpx]">{{ $t('活动描述') }}：</view>
        </template>
        <umy-img :src="imgSrc(detailData.ActivityDesc)" class="!w-[750rpx]" mode="widthFix"
          v-if="detailData.ActivityDescIsImg"></umy-img>
        <rich-text :nodes="formatDetail(detailData.ActivityDesc)" class="w-[100%] text-[#000] main_box break-normal"
          v-else></rich-text>
      </view>
    </scroll-view>

    <view
      class="p-a bottom-[100rpx] left-[120rpx] right-[120rpx] rounded-[158rpx] h-[80rpx] content-center text-c px-[23rpx] f-row f-a-c f-cc text-[white]"
      :class="detailData.ApplyButton ? 'can' : 'bg-[#eef0f8] !text-[#8b38ef] '" @tap.stop="handleSubmit(detailData)"
      v-if="!detailData.IsHideButton">
      {{ detailData.AppliedButton ? $t('已申请') : detailData.DrawButtonName }}</view>
  </umy-theme>
</template>

<script lang="ts">
import { imgSrc, imgSrcUrl } from '@/api/axios';
import { receiveActivityCoupons, ApplyAvfAwardV2 } from '@/api/user';
import { t } from '@/i18n';
import { defineComponent, ref } from 'vue';
import backPage from '../back-page.vue';
import viewHead from '../head.vue';
import { onShow } from '@dcloudio/uni-app';
import { useTheme } from '@/store';
import { electricHead } from '../heads';

export default defineComponent({
  components: { backPage, viewHead, electricHead },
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
      console.log(detailData.value)
    });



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
    const handleSubmit = (item: any) => {
      if (item.AppliedButton) {
        uni.showToast({
          title: t('请勿重复提交'),
          icon: "none"
        })
        return
      }
      if (!item.ApplyButton) {
        uni.showToast({
          title: t('当前未满足活动领取条件'),
          icon: "none"
        })
        return
      }
      uni.showLoading()
      ApplyAvfAwardV2({ RefId: item.RefId, Typ: item.Typ }).then((res) => {
        if (res?.status?.Code === 'ES_1000') {
          uni.showToast({ title: t('申请成功'), icon: 'none' });
          item.ApplyButton = false
        } else {
          uni.showToast({ title: res?.status?.Msg, icon: 'none' });

        }
      });
    }
    const theme = useTheme();

    return { detailData, imgSrc, theme, objName, loading, formatDetail, handleSubmit };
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

    border-radius: 16rpx;
    background-color: #fff;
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
      margin: 20rpx;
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

.can {
  background-image: linear-gradient(to top, #8b38ef, #cf81ff);
}

.orange .bg-\[\#eef0f8\] {
  background: #ff6215 !important;
  color: #fff !important;
}
</style>
