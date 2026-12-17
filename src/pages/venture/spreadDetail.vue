<template>
  <umy-theme class="home text-[#000]]">
    <electricHead :title="detailData.ShowName" bar-class="!bg-[white]">
    </electricHead>
    <scroll-view :scroll-y="true" :show-scrollbar="false"
      class="text-[#000] viewContent text-[#000] bg-[#eee] h-[var(--layout-nonav-view-h)]">
      <view class="mainBody">
        <rich-text :nodes="formatDetail(detailData.Desc)"
          class="w-[100%] text-[#000] main_box break-normal"></rich-text>
      </view>
    </scroll-view>

  </umy-theme>
</template>

<script lang="ts">
import { imgSrc, imgSrcUrl } from '@/api/axios';
import { receiveActivityCoupons, ApplyAvfAwardV2 } from '@/api/user';
import { t } from '@/i18n';
import { defineComponent, ref } from 'vue';

import { onShow } from '@dcloudio/uni-app';
import { useTheme } from '@/store';
import type { ISpreadMaterial } from '@/api/ranking.js';
import { electricHead } from '@/pages/view/heads';
export default defineComponent({
  components: { electricHead },
  setup(props, context) {

    const loading = ref(false);
    const detailData = ref<ISpreadMaterial>(uni.getStorageSync('spread_details') || {});
    onShow(() => {
      detailData.value = uni.getStorageSync<ISpreadMaterial>('spread_details') || {};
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

    const theme = useTheme();

    return { detailData, imgSrc, theme, loading, formatDetail };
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
</style>
