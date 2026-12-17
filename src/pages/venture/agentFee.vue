<template>
  <umy-theme class="text-[#000] main_box">
    <electricHead :title="$t('代言费')" bar-class="!bg-[white]">
      <template #right>
        <text class="fz-14 text-[#9b4af5] font-[500]" @tap="showRecordPopup = true; fetchRecords()">{{ $t('奖励记录')
        }}</text>
      </template>
    </electricHead>
    <scroll-view scroll-y class="w-[100%] h-[var(--layout-nonav-view-h)]">
      <!-- 加载中 -->
      <view v-if="loading" class="f-row f-cc p-[60rpx]">
        <umy-loading />
      </view>

      <view v-else class="f-col f-a-c p-r">
        <!-- 背景图 -->
        <image :src="getImgUrl('/static/electric_purple/agent_fee_bg.png')"
          class="w-[750rpx] hero-bg-img p-a t0 l0 z-[0] h-[100%]" />
        <view id="agentHeroWrap" class="hero-wrap w-[750rpx]  p-r z-[1]">
          <view class="hero-content-view  f-col f-a-c">
            <!-- 标题文字图 -->
            <image :src="getImgUrl('/static/electric_purple/agent_fee_title.png')" mode="widthFix"
              class="hero-title-img mx-auto" />
            <!-- 角色 banner -->
            <image :src="getImgUrl('/static/electric_purple/agent_fee_banner.png')" mode="widthFix"
              class="hero-banner-img" />


            <view class="my-fee-pill f-row f-a-c f-cc z-[3]">
              <text class="text-[#fff] fz-12 mr-[8rpx]">✦</text>
              <text class="text-[#fff] fz-14 font-[600]">{{ $t('我的代言费') }}</text>
              <text class="text-[#fff] fz-12 ml-[8rpx]">✦</text>
            </view>

            <!-- 进度卡片 -->
            <view v-if="infoData && infoData.PageTyp === 1"
              class="w-[690rpx] bg-[#fff] rounded-[20rpx] mt-[-56rpx] px-[30rpx] pt-[28rpx] pb-[28rpx]"
              style="z-index:2; position:relative;">
              <!-- 待解锁 + 进度数字 -->
              <view class="f-row j-s-e f-a-c mb-[20rpx] mt-[60rpx]">
                <view class="f-row f-a-c" v-if="infoData.Status != 5">
                  <text class="fz-12 text-[#2e2e2e]">{{ $t('待解锁代言费') }}</text>
                  <text class="fz-14 font-[700] text-[#6222f4] mx-[6rpx]">{{ infoData.LockedAmount }}</text>
                  <text class="fz-12 text-[#2e2e2e]">{{ $t('元') }}</text>
                </view>
                <view class="f-row f-a-c" v-else>
                  <text class="fz-12 text-[#2e2e2e]">{{ $t('该笔代言奖励已经领取完毕') }}</text>
                </view>
                <view class="f-row f-a-c">
                  <text class="fz-15 font-[600] text-[#2e2e2e]">{{ infoData.ClaimedAmount }}</text>
                  <text class="fz-13 text-[#626161]">/{{ infoData.TotalAmount }}</text>
                </view>
              </view>
              <!-- 进度条 + 宝箱图标 -->
              <view class="f-row f-a-c" style="gap:16rpx;">
                <view class="f-g h-[16rpx] bg-[#f0e8ff] rounded-[8rpx] overflow-hidden progress-track">
                  <view class="h-[100%] rounded-[8rpx] fee-progress-bar" :style="{ width: progressWidth }" />
                </view>
                <image :src="getImgUrl('/static/electric_purple/agent_fee_icon.png')" mode="widthFix"
                  class="w-[87rpx]" />
              </view>

              <!-- 领取按钮 -->
              <view v-if="infoData && infoData.PageTyp === 1" class=" mt-[24rpx] f-col mb-[30rpx]" style="gap:16rpx;">
                <view class="h-[88rpx] rounded-[44rpx] f-row f-cc fz-16 font-[600] btn text-[white] mx-auto"
                  @tap="canClaim && handleClaim()" v-if="infoData.Status !== 5">
                  {{ $t('点击领取') }}{{ infoData.CanClaimAmount }}{{ $t('元') }}
                </view>
                <view class="h-[88rpx] rounded-[44rpx] f-row f-cc fz-16 font-[600] btn text-[white] mx-auto"
                  @tap="mUser.showService = true" v-else>
                  {{ $t('如需再次申请，请联系客服协助办理') }}
                </view>
              </view>
            </view>


            <!-- 活动规则卡片 -->
            <view class="w-[690rpx] bg-[#fff] rounded-[20rpx] mt-[30rpx] pb-[40rpx]"
              style="z-index:2; position:relative;">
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
              <view class="mx-[30rpx] h-[1rpx] bg-[#f0e8ff] mb-[30rpx]" />
              <view class="px-[30rpx]">
                <rich-text v-if="infoData?.RuleContent" :nodes="infoData.RuleContent" class="fz-14 text-[#333]" />
                <view v-else class="fz-14 text-[#999] text-center py-[40rpx]">{{ $t('暂无规则内容') }}</view>
              </view>
            </view>

            <view class="h-[60rpx]" />
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 奖励记录弹窗 -->
    <nut-popup :visible="showRecordPopup" @update:visible="(v) => showRecordPopup = v" overlay
      :close-on-click-overlay="true" position="bottom" pop-class="record-popup-sheet">
      <view class="record-popup-wrap">
        <!-- 标题行 -->
        <view class="f-row f-cc f-a-c py-[32rpx] p-r">
          <text class="fz-15 font-[600] text-[#130636]">{{ $t('奖励记录') }}</text>

        </view>
        <!-- 表头 -->
        <view class="f-row j-s-e px-[40rpx] pb-[16rpx]">
          <text class="fz-13 text-[#4e4c55] flex-1 text-c">{{ $t('已领代言费') }}</text>
          <text class="fz-13 text-[#4e4c55] flex-1 text-c ml-[140rpx]">{{ $t('时间') }}</text>
        </view>
        <view class="mx-[30rpx] h-[1rpx] bg-[#f0f0f0]" />
        <!-- 记录列表 -->
        <scroll-view scroll-y class="record-list-scroll">
          <view v-if="recordLoading" class="f-row f-cc p-[60rpx]">
            <umy-loading />
          </view>
          <view v-else-if="records.length === 0" class="fz-13 text-[#999] text-center py-[80rpx]">
            {{ $t('暂无记录') }}
          </view>
          <view v-else>
            <view v-for="(item, index) in records" :key="index"
              class="f-row j-s-e f-a-c px-[40rpx] py-[24rpx] border-b-[1rpx] border-[#f5f5f5]">
              <text class="fz-15 font-[600] text-[#4e4c55] flex-1 text-c">{{ item.Amount }}</text>
              <text class="fz-13 text-[#4e4c55] flex-1 text-c ml-[140rpx]">{{ item.Time }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </nut-popup>
  </umy-theme>
</template>

<script lang="ts">
import {
  endorsementInfoApi,
  endorsementRewardClaimApi,
  endorsementRewardRecordApi,
} from '@/api/venture';
import type { IEndorsementInfo, IEndorsementRewardRecordItem } from '@/api/venture';
import { defineComponent, ref, computed, getCurrentInstance, nextTick } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { electricHead } from '@/pages/view/heads';
import { useUser } from "@/store";
import { getImgUrl } from '@/utils/staticimg';
export default defineComponent({
  components: { electricHead },
  setup() {
    const loading = ref(true);
    const recordLoading = ref(false);
    const infoData = ref<IEndorsementInfo | null>(null);
    const records = ref<IEndorsementRewardRecordItem[]>([]);
    const showRecordPopup = ref(false);
    const mUser = useUser()
    const canClaim = computed(() => {
      if (!infoData.value) return false;
      return parseFloat(infoData.value.CanClaimAmount) > 0 || infoData.value.IsEnded;
    });
    const bgHeight = ref(0);
    const instance = getCurrentInstance();

    // 测量 hero-wrap 实际渲染高度，手动设置给背景图做拉伸；显式加上底部安全区，
    // 确保报名按钮外层 pb-[var(--umy-nav-bottom)] 这段安全区高度也被计入
    const updateBgHeight = () => {
      uni.createSelectorQuery().in(instance).select('#agentHeroWrap').boundingClientRect((rect: any) => {
        console.log(rect)
        if (rect?.height) {
          const safeBottom = uni.getSystemInfoSync().safeAreaInsets?.bottom || 30;
          bgHeight.value = rect.height + safeBottom;
        }
      }).exec();
    };

    const progressWidth = computed(() => {
      if (!infoData.value) return '0%';
      const total = parseFloat(infoData.value.TotalAmount);
      if (!total) return '0%';
      const claimed = parseFloat(infoData.value.ClaimedAmount);
      return `${Math.min((claimed / total) * 100, 100)}%`;
    });

    const fetchRecords = () => {
      recordLoading.value = true;
      endorsementRewardRecordApi().then((res) => {
        records.value = res.data?.Records || [];
      }).finally(() => {
        recordLoading.value = false;
      });
    };

    const fetchData = () => {
      loading.value = true;
      endorsementInfoApi().then((infoRes) => {
        infoData.value = infoRes.data || null;
      }).finally(() => {
        loading.value = false;
        nextTick(() => {
          updateBgHeight();
          // rich-text 内图片异步加载可能改变高度，兜底再测一次
          setTimeout(updateBgHeight, 600);
        });
      });
    };

    const handleClaim = () => {
      if (infoData.value?.IsEnded) {
        uni.showToast({ title: '本次活动已经结束', icon: 'none' });
        return;
      }
      uni.showLoading({ title: '' });
      endorsementRewardClaimApi().then((res) => {
        uni.hideLoading();
        const tip = res.data?.Tip || '领取成功';
        uni.showToast({ title: tip, icon: 'none' });
        fetchData();
      }).catch((err) => {
        uni.hideLoading();
        uni.showToast({ title: err?.message || '领取失败', icon: 'none' });
      });
    };

    onShow(() => {
      fetchData();
    });

    return {
      mUser,
      loading,
      recordLoading,
      infoData,
      records,
      showRecordPopup,
      canClaim,
      progressWidth,
      bgHeight,
      handleClaim,
      fetchRecords,
      getImgUrl,
    };
  }
});
</script>

<style lang="scss" scoped>
.hero-bg-img {
  display: block;
}

.hero-content-view {
  width: 750rpx;
  top: 60rpx;
}

.hero-title-img {
  width: 450rpx;
}

.hero-banner-img {
  width: 698rpx;
}

.my-fee-pill {
  width: 352rpx;
  height: 67rpx;
  background-image: url('/static/electric_purple/my_fee_title_bg.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;

}

.fee-progress-bar {
  background: linear-gradient(90deg, #9b4af5 0%, #c17aff 100%);
}

.claim-btn {
  background: linear-gradient(135deg, #9b4af5 0%, #c17aff 100%);
  box-shadow: 0 8rpx 24rpx rgba(155, 74, 245, 0.45);
}

.record-popup-wrap {
  width: 750rpx;
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
}

.record-list-scroll {
  height: 640rpx;
}

.btn {
  width: 613rpx;
  padding: 24rpx 0 24rpx 0;
  object-fit: contain;
  border-radius: 41rpx;
  box-shadow: -1px 3.9rpx 10rpx 0 rgba(92, 52, 211, 0.66);
  background-image: linear-gradient(to top, #6d3ef8, #ab87fa);
}

.orange .btn {
  box-shadow: -1px 3.9rpx 10rpx 0 rgba(211, 127, 52, 0.66);
  background-image: linear-gradient(to top, #ff8441, #f38e22);
}

.orange .my-fee-pill {
  background-image: url('@/static/orange/my_fee_title_bg.png') !important;
}

.orange .mt-\[30rpx\] {
  margin-top: -20rpx !important;
  padding-top: 20rpx !important;
}

.orange .text-\[\#9b4af5\] {
  color: #211149 !important;
}

.orange .text-\[\#6222f4\] {
  color: #F0641e !important;
}


.orange .fee-progress-bar {
  background: linear-gradient(to top, #fe5502, #fe9613) !important;
}

.orange .bg-\[\#f0e8ff\] {
  background-color: #F7DAC8 !important;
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
