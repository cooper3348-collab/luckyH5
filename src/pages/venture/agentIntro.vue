<template>
  <umy-theme class="text-[#000] main_box">
    <electricHead :title="$t('全民代言')" bar-class="!bg-[white]">
    </electricHead>
    <scroll-view scroll-y class="w-[100%] h-[var(--layout-nonav-view-h)] test">
      <!-- 加载中 -->
      <view v-if="loading" class="f-row f-cc p-[60rpx] ">
        <umy-loading />
      </view>

      <view v-else class="f-col f-a-c p-r">
        <!-- 背景图：经 JS 测量 hero-wrap 实际内容高度后手动拉伸，避免内容过长时底部露白 -->
        <image :src="getImgUrl('/static/electric_purple/agent_rule_bg.png')"
          class="w-[750rpx] hero-bg-img p-a t0 l0 z-[0] h-[100%]" />
        <view id="agentHeroWrap" class="hero-wrap w-[750rpx] p-r z-[1]">
          <!-- "代言费"标题字图 -->
          <view class="hero-title-view f-col f-a-c">
            <image :src="getImgUrl('/static/electric_purple/agent_rule_title.png')" mode="widthFix"
              class="hero-title-img mx-auto" />

            <image :src="getImgUrl('/static/electric_purple/agent_rule_banner.png')" mode="widthFix"
              class="hero-banner-img" />
            <!-- ② 活动规则卡片 -->
            <view class="w-[690rpx] bg-[#fff] rounded-[20rpx] mt-[14rpx] pb-[40rpx]"
              style="z-index:2; position:relative;">
              <!-- 标题行 -->
              <view class="f-row f-cc f-a-c py-[32rpx]">
                <image :src="getImgUrl('/static/electric_purple/agent_rule_line.png')" mode="heightFix"
                  class="h-[2rpx]" />
                <view class="f-row f-a-c mx-[16rpx]">
                  <image :src="getImgUrl('/static/electric_purple/agent_rule_star.png')" mode="aspectFit"
                    class="w-[32rpx] h-[32rpx]" />
                  <text class="fz-16 font-[600] text-[#333] mx-[12rpx]">{{ $t('活动规则') }}</text>
                  <image :src="getImgUrl('/static/electric_purple/agent_rule_star.png')" mode="aspectFit"
                    class="w-[32rpx] h-[32rpx]" />
                </view>
                <image :src="getImgUrl('/static/electric_purple/agent_rule_line.png')" mode="heightFix" class="h-[2rpx]"
                  style="transform:scaleX(-1)" />
              </view>
              <!-- 分隔线 -->
              <view class="mx-[30rpx] h-[1rpx] bg-[#f0e8ff] mb-[30rpx]" />
              <!-- 规则内容 -->
              <view class="px-[30rpx]">
                <rich-text v-if="data?.RuleContent" :nodes="data.RuleContent" class="fz-14 text-[#333]" />
                <view v-else class="fz-14 text-[#999] text-center py-[40rpx]">{{ $t('暂无规则内容') }}</view>
              </view>

            </view>

            <!-- 给底部固定按钮留出滚动空间，避免内容被挡住 -->
            <view class="enroll-spacer" />
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- ③ 报名按钮：fixed 悬浮在视口底部，不随内容滚动 -->
    <view v-if="data" class="enroll-bar p-f left-[0] bottom-[15px] z-[20] w-[100%] f-row f-cc">
      <view v-if="data.Status === 3"
        class="h-[88rpx] rounded-[44rpx] bg-[#ccc] f-row f-cc fz-16 text-[#fff] font-[600] w-[389rpx] mx-auto">
        {{ $t('审核中') }}
      </view>
      <view v-else-if="data.Status === 2"
        class="h-[88rpx] rounded-[44rpx] f-row f-cc fz-16 text-[#fff] font-[600] enroll-btn" @tap="handleApply">
        <text class="mr-[12rpx] fz-14">✦</text>
        {{ $t('立即报名') }}
        <text class="ml-[12rpx] fz-14">✦</text>
      </view>
      <view v-else-if="data.Status === 1"
        class="h-[88rpx] rounded-[44rpx] bg-[#ccc] f-row f-cc fz-16 text-[#fff] font-[600] w-[389rpx] mx-auto">
        {{ $t('暂不可报名') }}
      </view>
    </view>
  </umy-theme>
</template>

<script lang="ts">
import { endorsementInfoApi, endorsementApplyApi } from '@/api/venture';
import type { IEndorsementInfo } from '@/api/venture';
import { defineComponent, getCurrentInstance, nextTick, ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { electricHead } from '@/pages/view/heads';
import { getImgUrl } from '@/utils/staticimg';
export default defineComponent({
  components: { electricHead },
  setup() {
    const loading = ref(true);
    const data = ref<IEndorsementInfo | null>(null);
    const bgHeight = ref(0);
    const instance = getCurrentInstance();

    // 测量 hero-wrap 实际渲染高度，手动设置给背景图做拉伸；显式加上底部安全区，
    // 确保报名按钮外层 pb-[var(--umy-nav-bottom)] 这段安全区高度也被计入
    const updateBgHeight = () => {
      uni.createSelectorQuery().in(instance).select('#agentHeroWrap').boundingClientRect((rect: any) => {
        if (rect?.height) {
          const safeBottom = uni.getSystemInfoSync().safeAreaInsets?.bottom || 30;
          bgHeight.value = rect.height + safeBottom;
        }
      }).exec();
    };

    const fetchData = () => {
      loading.value = true;
      endorsementInfoApi().then((res) => {
        data.value = res.data || null;
      }).finally(() => {
        loading.value = false;
        nextTick(() => {
          updateBgHeight();
          // rich-text 内图片异步加载可能改变高度，兜底再测一次
          setTimeout(updateBgHeight, 600);
        });
      });
    };

    const handleApply = () => {
      uni.showLoading({ title: '' });
      endorsementApplyApi().then(() => {
        uni.hideLoading();
        fetchData();
      }).catch((err) => {
        uni.hideLoading();
        uni.showToast({ title: err?.message || '申请失败', icon: 'none' });
      });
    };

    onShow(() => {
      fetchData();
    });

    return {
      loading,
      data,
      bgHeight,
      handleApply,
      getImgUrl,
    };
  }
});
</script>

<style lang="scss" scoped>
/* 页面背景 */
:deep(.agent-intro-bg) {
  background: linear-gradient(180deg, #c8a4f8 0%, #f0e8ff 30%, #f4f0fc 100%);
}

/* ① Hero 区 */
.hero-bg-img {
  display: block;
}

.hero-title-view {
  width: 750rpx;
  margin-top: 60rpx;
}

/* "代言费"标题字图：水平居中，距顶 60rpx */
.hero-title-img {
  width: 450rpx;

}

/* 运动员 Banner 图：水平居中，底部对齐，向下超出 40rpx 形成和规则卡片的叠压效果 */
.hero-banner-img {
  width: 698rpx;
}

/* ② 活动规则卡片标题装饰线 */

/* ③ 底部固定报名栏 */
.enroll-bar {
  pointer-events: none;

  >view {
    pointer-events: auto;
  }
}

.enroll-spacer {
  width: 100%;
  height: calc(140rpx + 15px);
}

.enroll-btn {
  width: 389rpx;
  height: 83rpx;
  padding: 24rpx 0;
  border-radius: 41rpx;
  box-shadow: -1px 3.9rpx 10rpx 0 rgba(92, 52, 211, 0.66);
  background-image: linear-gradient(to top, #6d3ef8, #ab87fa);
}

.orange .enroll-btn {
  box-shadow: -1px 3.9rpx 10rpx 0 rgba(211, 127, 52, 0.66);
  background-image: linear-gradient(to top, #ff8441, #f38e22);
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
