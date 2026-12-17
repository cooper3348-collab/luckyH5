<template>
  <umy-theme class="text-[#000] bg-[#F6F5FA] main_box">
    <view class="rank-page-container w-[100%] h-[var(--layout-page-h)] f-col">
      <!-- 固定顶部区：banner + 表头，不随列表滚动 -->
      <view class="rank-page-fixed-top">
        <!-- 顶部推广banner：背景/标题图随Tab切换 -->
        <view class="rank-banner">
          <image
            :src="activeTab === 'rank' ? getImgUrl('/static/ranking/activity-rank-banner.png') : getImgUrl('/static/ranking/activity-rchg-banner.png')"
            mode="widthFix" class="rank-banner-bg" />
          <!-- 浮层标题栏：标题居中 + 右侧活动规则，banner图直接顶到最上方 -->
          <view class="rank-banner-header flex f-a-c">
            <view class="rank-banner-header-side flex f-a-c" @tap="goBack()">
              <uni-icons type="left" size="20" color="#0e032c !important" />
            </view>
            <text class="rank-banner-header-title flex-1 text-center truncate">{{ pageTitle }}</text>
            <text class="rank-banner-header-rule" @tap="openRule">{{ $t('活动规则') }}</text>
          </view>
          <view class="rank-banner-content mt-[80rpx]">
            <image
              :src="activeTab === 'rank' ? getImgUrl('/static/ranking/activity-rank-title-1.png') : getImgUrl('/static/ranking/activity-rchg-title-1.png')"
              mode="widthFix" class="rank-banner-title1" />
            <image
              :src="activeTab === 'rank' ? getImgUrl('/static/ranking/activity-rank-title-2.png') : getImgUrl('/static/ranking/activity-rchg-title-2.png')"
              mode="widthFix" class="rank-banner-title2" />
            <view class="rank-banner-btn flex f-a-c" :class="activeTab === 'rank' ? '' : 'rank-banner-btn1'">
              <text>{{ $t('点击推广') }}</text>
              <image :src="getImgUrl('/static/ranking/activity-rank-arrow.png')" mode="aspectFit"
                class="rank-banner-btn-arrow" />
            </view>
          </view>
        </view>

        <!-- Tab 栏：排行榜 / 充值返利，只有两个入口都存在时才显示 -->
        <view class="rank-tab-bar flex f-a-c" v-if="showTabBar">
          <view class="rank-tab-item" :class="{ 'is-active': activeTab === 'rank' }" @tap="switchTab('rank')">
            {{ $t('排行榜') }}
          </view>
          <view class="rank-tab-item" :class="{ 'is-active': activeTab === 'rchg' }" @tap="switchTab('rchg')">
            {{ $t('充值返利') }}
          </view>
        </view>
        <view class="mx-[26rpx] mb-[20rpx]" v-if="activeTab != 'rank'">
          <view class="rank-rchg-summary f-col px-[30rpx]">
            <text class="rank-rchg-summary-title mt-[10rpx]">{{ $t('充值返利') }}</text>
            <view class=" f-a-c f-cc  rank-rchg-summary-row f-row mt-[30rpx]">
              <view class="flex f-col  f-a-c f-cc  flex-1">
                <text class="rank-rchg-summary-label">{{ $t('累计充值金额') }}</text>
                <text class="rank-rchg-summary-value">{{ rchgSummary.RchgAmount || 0 }}</text>
              </view>
              <view class="flex f-col f-a-c  f-cc flex-1">
                <text class="rank-rchg-summary-label">{{ $t('预计返利金额') }}</text>
                <text class="rank-rchg-summary-value">{{ rchgSummary.RebateAmount || 0 }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 表头：排行榜 -->
        <view class="px-[26rpx]" v-if="activeTab === 'rank'">
          <view class="ranking-list-header list-item text-[#46043f] text-[24rpx]">
            <view class="flex f-cc">{{ $t('名次') }}</view>
            <view class="flex f-cc">{{ $t('用户名') }}</view>
            <view class="flex f-cc">{{ $t('推广人数') }}</view>
            <view class="flex f-cc">{{ $t('奖金') }}</view>
          </view>
        </view>
        <!-- 表头：充值返利 -->
        <view class="px-[26rpx]" v-else>
          <view class="ranking-list-header list-item cols-3 text-[#767577] text-[24rpx]">
            <view class="flex f-cc">{{ $t('用户名') }}</view>
            <view class="flex f-cc">{{ $t('注册时间') }}</view>
            <view class="flex f-cc">{{ $t('充值金额') }}</view>
          </view>
        </view>
      </view>

      <!-- 中间可滚动区：仅数据行滚动 -->
      <scroll-view :scroll-y="true" class="w-[100%]" :class="scrollBodyClass" @scrolltolower="scrolltolower"
        :show-scrollbar="false">
        <!-- 排行榜 Tab 内容 -->
        <view v-if="activeTab === 'rank'" class="mx-[26rpx]  pb-[20rpx] rounded-[0_0_16rpx_16rpx] bg-[white]">
          <view class="ranking-list-body pointer-events-none px-[5rpx]">
            <view class="list-item" :class="rankFrameClass(index)" v-for="(item, index) in dataList" :key="index">
              <!-- 名次 -->
              <view class="flex f-cc sort-col">
                <image v-if="index === 0" :src="getImgUrl('/static/ranking/rank-1.png')" mode="widthFix"
                  class="w-[88rpx]" />
                <image v-else-if="index === 1" :src="getImgUrl('/static/ranking/rank-2.png')" mode="widthFix"
                  class="w-[88rpx]" />
                <image v-else-if="index === 2" :src="getImgUrl('/static/ranking/rank-3.png')" mode="widthFix"
                  class="w-[88rpx]" />
                <text class="text-[28rpx] text-[#0e032c]" v-else>{{ index + 1 }}</text>
              </view>
              <!-- 昵称 -->
              <view class="flex f-cc text-[#0e032c] text-[24rpx]">{{ item.NickName || item.UserAccount }}</view>
              <!-- 拉新人数 -->
              <view class="flex f-cc text-[#0e032c] text-[24rpx]">{{ item.ValidCnt }}</view>
              <!-- 预估奖励 -->
              <view class="flex f-cc text-[#6A53BB] text-[24rpx]">{{ item.RewardAmount }}</view>
            </view>

            <nut-empty v-if="!dataList.length && !loading" :description="$t('没有数据~')" />
            <uni-load-more v-if="dataList.length > 10 || (dataList.length === 0 && loadMoreStatus === 'loading')"
              :status="loadMoreStatus" iconType="circle" :iconSize="14"
              :contentText="{ contentrefresh: `${$t('加载中')}...`, contentnomore: $t('没有更多了') }" />
          </view>
        </view>

        <!-- 充值返利 Tab 内容 -->
        <view v-else class="mx-[26rpx]">
          <view class=" pb-[20rpx] rounded-[0_0_16rpx_16rpx] bg-[white]">
            <view class="ranking-list-body pointer-events-none px-[5rpx]">
              <view class="list-item cols-3" v-for="(item, index) in rchgList" :key="index">
                <view class="flex f-cc text-[#0c051c] text-[24rpx]">{{ item.NickName || item.UserAccount }}</view>
                <view class="flex f-cc text-[#0c051c] text-[24rpx]">{{ item.CreatedAt }}</view>
                <view class="flex f-cc text-[#6235fd] text-[24rpx]">{{ item.RchgAmount }}</view>
              </view>

              <nut-empty v-if="!rchgList.length && !rchgLoading" :description="$t('没有数据~')" />
              <uni-load-more v-if="rchgList.length > 10 || (rchgList.length === 0 && rchgLoadMoreStatus === 'loading')"
                :status="rchgLoadMoreStatus" iconType="circle" :iconSize="14"
                :contentText="{ contentrefresh: `${$t('加载中')}...`, contentnomore: $t('没有更多了') }" />
            </view>
          </view>
        </view>
      </scroll-view>

      <!-- 固定悬浮底部区：查看我的排名，只在排行榜Tab显示，不随列表滚动 -->
      <view v-if="activeTab === 'rank'" class="rank-self-fixed-bottom px-[26rpx]">
        <view class="rank-self-toggle flex f-a-c f-cc">
          <view class="flex f-a-c">
            <image :src="getImgUrl('/static/ranking/activity-rank-me.png')" mode="aspectFit" class="rank-self-avatar" />
            <text class="text-[#0e032c] text-[28rpx] mx-[5rpx]">{{ $t('查看我的排名') }}</text>
          </view>
        </view>
        <view class="rank-self-panel f-row f-a-c">
          <view class="flex f-col f-cc flex-1">
            <text class="rank-self-status">{{ selfRank.Ranking ? `${$t('第')}${selfRank.Ranking}${$t('名')}` : $t('未上榜')
              }}</text>
          </view>
          <text class="rank-self-tag">{{ $t('我') }}</text>
          <view class="flex f-col f-cc flex-1">
            <text class="rank-self-label">{{ $t('推广人数') }}</text>
            <text class="rank-self-value">{{ selfRank.ValidCnt || 0 }}</text>
          </view>
          <view class="flex f-col f-cc flex-1">
            <text class="rank-self-label">{{ $t('奖金') }}</text>
            <text class="rank-self-value-count">{{ selfRank.RewardAmount || 0 }}</text>
          </view>
        </view>
        <view v-if="showApply" class="rank-apply-btn mx-[120rpx] rounded-[20rpx] flex f-a-c f-cc" @tap="handleApply">
          {{ $t('一键申领') }}
        </view>
      </view>

      <!-- 固定悬浮底部区：充值返利立即领取，只在充值返利Tab显示，无可领取订单时置灰不可点 -->
      <view v-if="activeTab === 'rchg'" class="rank-self-fixed-bottom px-[26rpx]">
        <view class="rank-apply-btn mx-[120rpx] rounded-[20rpx] flex f-a-c f-cc"
          :class="{ 'is-disabled': !canRchgApply }" @tap="handleRchgApply">
          {{ $t('立即领取') }}
        </view>
      </view>
    </view>

    <!-- 活动规则弹窗 -->
    <nut-popup v-model:visible="popupRule" safe-area-inset-bottom @close="popupRule = false" position="bottom"
      pop-class="!p-[0] !bg-transparent" round>
      <view class="rule-popup min-h-[1000rpx] f-col f-a-c w-[100%]">
        <image :src="getImgUrl('/static/ranking/activity-rank-rule-close.png')" mode="widthFix" class="rule-popup-close"
          @tap.stop="popupRule = false" />
        <view class="rule-popup-title flex f-a-c f-cc">
          <image :src="getImgUrl('/static/ranking/activity-rank-rule-star.png')" mode="widthFix"
            class="rule-popup-star" />
          <image :src="getImgUrl('/static/ranking/activity-rank-rule-title.png')" mode="heightFix"
            class="rule-popup-title-img" />
          <image :src="getImgUrl('/static/ranking/activity-rank-rule-star.png')" mode="widthFix"
            class="rule-popup-star rule-popup-star-r" />
        </view>
        <scroll-view scroll-y class="w-[100%] mt-[10rpx] !max-h-[60vh]" :show-scrollbar="false">
          <view v-if="ruleContent" class="whitespace-pre-wrap rule-popup-content" v-html="ruleContent" />
          <nut-empty v-else :description="$t('暂未添加活动规则')" />
        </scroll-view>

      </view>
    </nut-popup>
  </umy-theme>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { imgSrcUrl } from '@/api/axios';
import { getImgUrl } from '@/utils/staticimg';
import { t } from '@/i18n';
import { goBack } from '@/utils/route';
import {
  getActivityRankEntryApi,
  getActivityRankRuleApi,
  getActivityRankPageApi,
  getActivityRchgEntryApi,
  getActivityRchgRuleApi,
  getActivityRchgPageApi,
  getActivityRchgRebateCntApi,
  applyActivityRchgRebateApi
} from '@/api/ranking';
import { ApplyAvfAwardV2 } from '@/api/user';

const PAGE_SIZE = 20;

// 排行榜 / 充值返利 Tab 切换
const activeTab = ref<'rank' | 'rchg'>('rank');
const rankLoaded = ref(false);
const rchgLoaded = ref(false);

const rankTitle = ref(t('拉新活动'));
const rchgTitle = ref(t('拉新活动'));
const pageTitle = computed(() => (activeTab.value === 'rank' ? rankTitle.value : rchgTitle.value));

const loading = ref(false);
const loadMoreStatus = ref<'more' | 'loading' | 'noMore'>('loading');
const dataList = ref<any[]>([]);
const rankRuleContent = ref('');
const popupRule = ref(false);
const page = ref({ Idx: 1, Size: PAGE_SIZE });
const total = ref(0);

// 充值返利 Tab 独立状态
const rchgLoading = ref(false);
const rchgLoadMoreStatus = ref<'more' | 'loading' | 'noMore'>('loading');
const rchgList = ref<any[]>([]);
const rchgRuleContent = ref('');
const rchgPage = ref({ Idx: 1, Size: PAGE_SIZE });
const rchgTotal = ref(0);
const rchgSummary = ref<any>({});
const rchgRebateCnt = ref(0);
const rchgApplying = ref(false);
const canRchgApply = computed(() => rchgRebateCnt.value > 0);

const ruleContent = computed(() => (activeTab.value === 'rank' ? rankRuleContent.value : rchgRuleContent.value));

// 查看我的排名
const selfRank = ref<any>({});

// 两个入口是否开启（同时开启才显示Tab栏，只有一个开启则隐藏Tab栏，直接展示那个）
const rankEntryShow = ref(false);
const rchgEntryShow = ref(false);
const showTabBar = computed(() => rankEntryShow.value && rchgEntryShow.value);

// 一键申领
const entryData = ref<{ RefId: number; Typ: number }>({ RefId: 0, Typ: 0 });
const applying = ref(false);
const showApply = computed(() => entryData.value.RefId !== 0);

// 滚动区高度：按 showTabBar / activeTab / showApply 三个维度选一个固定class（不用flex-1），维度较多改用computed而不是模板内联三元
const scrollBodyClass = computed(() => {
  if (activeTab.value === 'rchg') {
    return showTabBar.value ? 'rank-scroll-body-rchg-apply' : 'rank-scroll-body-rchg-notab-apply';
  }
  if (showTabBar.value) {
    return showApply.value ? 'rank-scroll-body-apply' : 'rank-scroll-body';
  }
  return showApply.value ? 'rank-scroll-body-notab-apply' : 'rank-scroll-body-notab';
});

// 前3名行使用高亮框背景
const rankFrameClass = (index: number) => {
  if (index === 0) return 'rank-frame-1 mt-[10rpx]';
  if (index === 1) return 'rank-frame-2 mt-[10rpx]';
  if (index === 2) return 'rank-frame-3 my-[10rpx]';
  return '';
};

const formatHtml = (html: string) => {
  if (!html) return '';
  return html.replace(/<img\b[^>]*\bsrc=['"]([^'"]+)['"][^>]*>/gi, (match, src) => {
    if (!/^https?:\/\//i.test(src)) {
      return match.replace(src, imgSrcUrl(src.replace(/^\/+/, '')));
    }
    return match;
  });
};

const applyRankEntry = (data: any) => {
  rankEntryShow.value = !!data?.Status;
  if (data?.Name) rankTitle.value = data.Name;
  entryData.value.RefId = data?.RefId || 0;
  entryData.value.Typ = data?.Typ || 0;
};

const applyRchgEntry = (data: any) => {
  rchgEntryShow.value = !!data?.Status;
  if (data?.Name) rchgTitle.value = data.Name;
};

// 优先读外层活动列表页（dynamic/index.vue）已写入的本地缓存，不走本页自己的网络请求；
// 只有缓存为空（比如深链没经过列表页直接进来）时才典退成真实请求，并顺手写回缓存
const fetchEntry = async () => {
  const cached = uni.getStorageSync('activityRankEntry');
  if (cached) {
    applyRankEntry(cached);
    return;
  }
  try {
    const res = await getActivityRankEntryApi();
    if (res?.data) {
      applyRankEntry(res.data);
      uni.setStorageSync('activityRankEntry', res.data);
    }
  } catch { /* ignore */ }
};

const fetchRchgEntry = async () => {
  const cached = uni.getStorageSync('activityRchgEntry');
  if (cached) {
    applyRchgEntry(cached);
    return;
  }
  try {
    const res = await getActivityRchgEntryApi();
    if (res?.data) {
      applyRchgEntry(res.data);
      uni.setStorageSync('activityRchgEntry', res.data);
    }
  } catch { /* ignore */ }
};

const handleApply = () => {
  if (applying.value) return;
  applying.value = true;
  uni.showLoading();
  ApplyAvfAwardV2({ RefId: entryData.value.RefId, Typ: entryData.value.Typ }).then((res) => {
    if (res?.status?.Code === 'ES_1000') {
      uni.showToast({ title: t('申请成功'), icon: 'none' });
      entryData.value.RefId = 0;
    } else {
      uni.showToast({ title: res?.status?.Msg, icon: 'none' });
    }
  }).finally(() => {
    uni.hideLoading();
    applying.value = false;
  });
};

const fetchRchgRebateCnt = async () => {
  try {
    const res = await getActivityRchgRebateCntApi();
    rchgRebateCnt.value = Number(res?.data?.Cnt) || 0;
  } catch { /* ignore */ }
};

const handleRchgApply = () => {
  if (!canRchgApply.value || rchgApplying.value) return;
  rchgApplying.value = true;
  uni.showLoading();
  applyActivityRchgRebateApi().then((res) => {
    if (res?.status?.Code === 'ES_1000') {
      uni.showToast({ title: t('领取成功'), icon: 'none' });
      fetchRchgRebateCnt();
      rchgPage.value.Idx = 1;
      fetchRchgList();
    } else {
      uni.showToast({ title: res?.status?.Msg, icon: 'none' });
    }
  }).finally(() => {
    uni.hideLoading();
    rchgApplying.value = false;
  });
};

const fetchRule = async () => {
  try {
    const res = await getActivityRankRuleApi();
    rankRuleContent.value = formatHtml(res?.data?.Desc || '');
  } catch { /* ignore */ }
};

const fetchRchgRule = async () => {
  try {
    const res = await getActivityRchgRuleApi();
    rchgRuleContent.value = formatHtml(res?.data?.Desc || '');
  } catch { /* ignore */ }
};

const openRule = () => {
  if (activeTab.value === 'rank') {
    if (!rankRuleContent.value) fetchRule();
  } else if (!rchgRuleContent.value) {
    fetchRchgRule();
  }
  popupRule.value = true;
};

const fetchList = async () => {
  loading.value = true;
  if (page.value.Idx === 1) dataList.value = [];
  loadMoreStatus.value = 'loading';
  try {
    const res = await getActivityRankPageApi({ Idx: page.value.Idx, Size: PAGE_SIZE });
    total.value = res.data?.Total || 0;
    const rows: any[] = res.data?.Rows || [];
    dataList.value = [...dataList.value, ...rows];
    selfRank.value = res.data?.Self || {};
    loadMoreStatus.value = dataList.value.length >= total.value ? 'noMore' : 'more';
  } catch {
    loadMoreStatus.value = 'more';
  } finally {
    loading.value = false;
  }
};

const fetchRchgList = async () => {
  rchgLoading.value = true;
  if (rchgPage.value.Idx === 1) rchgList.value = [];
  rchgLoadMoreStatus.value = 'loading';
  try {
    const res = await getActivityRchgPageApi({ Idx: rchgPage.value.Idx, Size: PAGE_SIZE });
    rchgTotal.value = res.data?.Total || 0;
    const rows: any[] = res.data?.Rows || [];
    rchgList.value = [...rchgList.value, ...rows];
    rchgSummary.value = {
      RchgAmount: res.data?.RchgAmount,
      RebateAmount: res.data?.RebateAmount
    };
    rchgLoadMoreStatus.value = rchgList.value.length >= rchgTotal.value ? 'noMore' : 'more';
  } catch {
    rchgLoadMoreStatus.value = 'more';
  } finally {
    rchgLoading.value = false;
  }
};

const switchTab = (tab: 'rank' | 'rchg') => {
  if (activeTab.value === tab) return;
  activeTab.value = tab;
  if (tab === 'rank') {
    ensureRankListLoaded();
  } else {
    ensureRchgListLoaded();
  }
};

const ensureRankListLoaded = () => {
  if (rankLoaded.value) return;
  rankLoaded.value = true;
  fetchList();
};

const ensureRchgListLoaded = () => {
  if (rchgLoaded.value) return;
  rchgLoaded.value = true;
  fetchRchgList();
  fetchRchgRebateCnt();
};

const scrolltolower = () => {
  if (activeTab.value === 'rank') {
    if (loadMoreStatus.value === 'noMore' || loading.value) return;
    page.value.Idx++;
    fetchList();
  } else {
    if (rchgLoadMoreStatus.value === 'noMore' || rchgLoading.value) return;
    rchgPage.value.Idx++;
    fetchRchgList();
  }
};

onLoad((options: any) => {
  Promise.all([fetchEntry(), fetchRchgEntry()]).then(() => {
    const requestedTab = options?.tab === 'rchg' ? 'rchg' : options?.tab === 'rank' ? 'rank' : undefined;
    if (requestedTab === 'rchg' && rchgEntryShow.value) {
      activeTab.value = 'rchg';
    } else if (requestedTab === 'rank' && rankEntryShow.value) {
      activeTab.value = 'rank';
    } else if (!rankEntryShow.value && rchgEntryShow.value) {
      activeTab.value = 'rchg';
    } else {
      activeTab.value = 'rank';
    }
    if (activeTab.value === 'rchg') {
      ensureRchgListLoaded();
    } else {
      ensureRankListLoaded();
    }
  });
});
</script>

<style lang="scss" scoped>
.rank-page-container {
  position: relative;
  overflow: hidden;
}

.rank-page-fixed-top {
  flex-shrink: 0;
}

// 新增Tab栏（padding 20+item高72+padding 16 = 108rpx）后，顶部固定区整体多出108rpx，两个class的偏移量都要统一加上这段
// 排行榜Tab、未显示"一键申领"按钮
.rank-scroll-body {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 900rpx);
}

// 排行榜Tab、显示"一键申领"按钮时（再多出按钮高度88rpx + margin-top 20rpx = 108rpx）
.rank-scroll-body-apply {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 988rpx);
}

// 充值返利Tab：没有底部悬浮的"查看我的排名"区域，滚动区可以多占用约260rpx
.rank-scroll-body-rchg {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 868rpx);

}

// 充值返利Tab、底部显示"立即领取"按钮时（按钮88rpx + margin-top 20rpx = 108rpx，估算值）
.rank-scroll-body-rchg-apply {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 976rpx);
}

.rank-scroll-body-rchg-notab-apply {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 868rpx);
}

// 以下3个是"Tab栏隐藏"（只有一个入口时）版本，在上面已实测微调过的基准值上减去Tab栏本身占用的108rpx，
// 同样是估算值，需要在真机/H5预览下再次核对微调
.rank-scroll-body-notab {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 792rpx);
}

.rank-scroll-body-notab-apply {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 880rpx);
}

.rank-scroll-body-rchg-notab {
  height: calc(var(--layout-page-h) - var(--umy-nav-bottom) - 760rpx);
}

// 以上偏移量均为估算值，具体像素以实现后真机/H5预览微调为准

.rank-tab-bar {
  padding: 20rpx 26rpx 16rpx;
  gap: 20rpx;

  .rank-tab-item {
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    border-radius: 36rpx;
    background: #fff;
    font-size: 28rpx;
    font-weight: 500;
    color: #767577;

    &.is-active {
      background: linear-gradient(90deg, #c16ffc, #7b34de);
      color: #fff;
      font-weight: 600;
    }
  }
}

.list-item.cols-3 {
  grid-template-columns: 1fr 1.2fr 1fr;
}

.rank-rchg-summary {
  position: relative;
  height: 200rpx;
  border-radius: 16rpx;
  background: url('@/static/ranking/activity-rchg-card-bg.png') no-repeat;
  background-size: 100% 100%;

  .rank-rchg-summary-title {

    font-size: 30rpx;
    font-weight: 600;
    color: #ffffff;
  }



  .rank-rchg-summary-label {
    font-size: 24rpx;
    color: #090324;
  }

  .rank-rchg-summary-value {
    margin-top: 6rpx;
    font-size: 30rpx;
    font-weight: 700;
    color: #390fc5;
  }

  .rank-rchg-summary-value2 {
    margin-top: 6rpx;
    font-size: 24rpx;
    font-weight: 500;
    color: #090324;
  }
}

.rank-banner {
  position: relative;
  width: 100%;
  height: 400rpx;
  overflow: hidden;

  .rank-banner-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .rank-banner-header {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    z-index: 2;
    height: 88rpx;
    padding: 0 24rpx;

    .rank-banner-header-side {
      width: 96rpx;
      justify-content: flex-start;
    }

    .rank-banner-header-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #0e032c;
    }

    .rank-banner-header-rule {
      width: 96rpx;
      text-align: right;
      font-size: 24rpx;
      font-weight: 500;
      color: #9b4af5;
      white-space: nowrap;
    }
  }

  .rank-banner-content {
    position: relative;
    z-index: 1;
    padding: 40rpx 0 0 26rpx;
  }

  .rank-banner-title1,
  .rank-banner-title2 {
    display: block;
    width: 320rpx;
  }

  .rank-banner-title2 {
    margin-top: 6rpx;
  }

  .rank-banner-btn {
    display: inline-flex;
    margin-top: 30rpx;
    padding: 14rpx 34rpx;
    border-radius: 40rpx;
    background: url('@/static/ranking/activity-rank-btn-bg.png') no-repeat;
    background-size: 100% 100%;
    color: #ede8fd;
    font-size: 32rpx;
    font-weight: 500;

    .rank-banner-btn-arrow {
      width: 28rpx;
      height: 28rpx;
      margin-left: 10rpx;
    }
  }

  .rank-banner-btn1 {
    background: url('@/static/ranking/activity-rank-btn-bg1.png') no-repeat;
    background-size: 100% 100%;
  }
}

.ranking-list-header {
  background: white;
  color: #16043f;
  border-radius: 16rpx 16rpx 0 0;
}

.list-item {
  display: grid;
  grid-template-columns: 1.2fr 2fr 1.5fr 1.5fr;
  height: 88rpx;
  align-items: center;
  font-size: 24rpx;



  &:last-child {
    border-bottom: none;
  }

  >view {
    padding: 0 8rpx;
    text-align: center;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &.rank-frame-1 {
    background: url('@/static/ranking/activity-rank-frame-1.png') no-repeat;
    color: #16043f;

  }

  &.rank-frame-2 {
    background: url('@/static/ranking/activity-rank-frame-2.png') no-repeat;
  }

  &.rank-frame-3 {
    background: url('@/static/ranking/activity-rank-frame-3.png') no-repeat;
  }
}

.ranking-list-body {
  background: #fff;

  overflow: hidden;

  .list-item {
    background-color: #fff;

    &:nth-child(even) {
      background-color: #f9f9f9;
    }
  }
}

.sort-col {
  font-size: 28rpx;
  font-weight: 700;
  color: #0e032c;
}

.rank-self-fixed-bottom {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(var(--umy-nav-bottom) + 40rpx);
  z-index: 10;


}

.rank-self-toggle {
  margin-top: 20rpx;
  padding: 24rpx 30rpx;
  background: #fff;
  border-radius: 16rpx 16rpx 0 0;
  font-size: 28rpx;
  font-weight: 600;
  color: #0e032c;


  .rank-self-avatar {
    width: 40rpx;
    height: 40rpx;
    margin-right: 10rpx;
    border-radius: 50%;
  }

  .rank-self-arrow {
    width: 24rpx;
    height: 24rpx;
    transition: transform 0.2s;

    &.is-expand {
      transform: rotate(180deg);
    }
  }
}

.rank-self-panel {
  padding: 24rpx 0;
  background: #fff;
  border-radius: 0 0 16rpx 16rpx;

  .rank-self-status {
    font-size: 28rpx;
    font-weight: 500;
    color: #9e9ba5;
  }

  .rank-self-tag {

    font-size: 28rpx;
    font-weight: 600;
    color: #5518e5;
  }

  .rank-self-label {
    font-size: 24rpx;
    font-weight: 500;
    color: #9e9ba5;
  }

  .rank-self-value {
    margin-top: 6rpx;
    font-size: 28rpx;
    font-weight: 600;
    color: #383838;
  }

  .rank-self-value-count {
    margin-top: 6rpx;
    font-size: 28rpx;
    font-weight: 600;
    color: #5518e5;
  }
}

.rank-apply-btn {
  height: 88rpx;
  margin-top: 20rpx;
  background: #9313F7;

  color: #fff;
  font-size: 30rpx;
  font-weight: 600;

  &.is-disabled {
    background: #bfbfcc !important;
  }
}

.rule-popup {
  position: relative;
  background: url('@/static/ranking/activity-rank-rule-bg.png') no-repeat;
  background-size: 100% 100%;
  border-radius: 32rpx 32rpx 0 0;
  padding-top: 40rpx;

  .rule-popup-close {
    position: absolute;
    top: 0rpx;
    right: 0rpx;
    width: 88rpx;
    height: 88rpx;
    z-index: 2;
  }

  .rule-popup-title {
    width: 100%;

    .rule-popup-star {
      width: 36rpx;
      height: 36rpx;
    }

    .rule-popup-title-img {
      height: 52rpx;
      margin: 0 16rpx;
    }
  }

  .rule-popup-content {
    padding: 20rpx 37rpx;
    font-size: 26rpx;
    color: #130636;
  }
}

.orange {
  .rank-rchg-summary {
    background: url('@/static/ranking/orange/activity-rchg-card-bg.png') no-repeat;
    background-size: 100% 100%;
  }

  .rank-banner-btn {
    background: url('@/static/ranking/orange/activity-rank-btn-bg.png') no-repeat;
    background-size: 100% 100%;
    color: #fcedd7 !important;
  }

  .rank-banner-btn1 {
    background: url('@/static/ranking/orange/activity-rank-btn-bg1.png') no-repeat;
    background-size: 100% 100%;
  }

  .list-item {
    &.rank-frame-1 {
      background: url('@/static/ranking/orange/activity-rank-frame-1.png') no-repeat;
    }

    &.rank-frame-2 {
      background: url('@/static/ranking/orange/activity-rank-frame-2.png') no-repeat;
    }

    &.rank-frame-3 {
      background: url('@/static/ranking/orange/activity-rank-frame-3.png') no-repeat;
    }
  }

  .rule-popup {
    background: url('@/static/ranking/orange/activity-rank-rule-bg.png') no-repeat;
    background-size: 100% 100%;
  }

  .rank-tab-item.is-active {
    background: linear-gradient(to top, #fe5502, #fe9613) !important;
    color: #bc4604 !important;
  }

  .rank-apply-btn {
    background: linear-gradient(to top, #fe5502, #fe9613) !important;
    color: #fff !important;
  }

  .rank-apply-btn.is-disabled {
    background: #bfbfcc !important;
  }

  .rank-banner-header-rule {
    color: #f0500e !important;
  }

  .rank-rchg-summary-value {
    color: #f0500e !important;
  }

  .rank-self-tag {
    color: #f0500e !important;
  }

  .rank-self-value-count {
    color: #f0500e !important;
  }

  .text-\[\#6A53BB\] {
    color: #f36315 !important;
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
