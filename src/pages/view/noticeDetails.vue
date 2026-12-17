<template>
  <umy-theme class="home text-[#000]]">
    <electric-head :title="detailData.Name" @close="close" :closeEmit="true"/>
    <scroll-view
        v-if="detailData.LinkTyp==3"
        :scroll-y="true"
        :show-scrollbar="false"
        class="text-[#000] viewContent text-[#000] bg-[#eee] h-[var(--layout-nonav-view-h)]"
    >
      <view class="mainBody">
        <umy-img :src="imgSrc(detailData.DetailImage)" class="!w-[750rpx]" mode="widthFix" v-if="detailData.DetailImage"></umy-img>
      </view>
    </scroll-view>
    <umy-noticewebview :data="detailData.Url" v-else-if="showService" />
  </umy-theme>
</template>

<script lang="ts">
import { imgSrc, imgSrcUrl } from '@/api/axios';
import {defineComponent, nextTick, ref} from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { electricHead } from './heads';

export default defineComponent({
  components: {  electricHead },
  setup(props, context) {
    const showService = ref(true);
    const detailData = ref<IBannerData>(uni.getStorageSync('banner_details') || {});
    onShow(() => {
      detailData.value = uni.getStorageSync<IBannerData>('banner_details') || {};
    });

    function close(){
      detailData.value.Url=""
      nextTick(()=>{
        setTimeout(()=>{
          showService.value=false
          uni.navigateBack()
        },200)
      })
    }


    return { detailData, imgSrc, showService,close };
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

</style>
