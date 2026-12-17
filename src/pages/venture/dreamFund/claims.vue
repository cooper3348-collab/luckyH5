<template>
    <umy-theme class="sub-page">
        <electricHead :title="$t('全民筑梦基金')" bar-class="!bg-[white]" />
        <scroll-view scroll-y class="sub-scroll">
            <view class="content">
                <image :src="img('rule_bg')" mode="widthFix" class="page-bg" />
                <FundHero :title="$t('奖励领取记录')" icon="hero_claims" plain />
                <view v-if="loading" class="center"><umy-loading /></view>
                <view v-else class="list">
                    <view v-for="row in rows" :key="row.StageId" class="item">
                        <image :src="img(row.Status === 0 ? 'chest_off' : 'chest_on')" mode="aspectFit" class="chest" />
                        <view class="mid">
                            <text class="name">{{ $t('阶段') }}{{ row.Number }}{{ $t('奖励') }}</text>
                            <text class="sub">{{ $t('新增有效人数') }}≥{{ row.TargetCount }}{{ $t('人') }}</text>
                            <text v-if="paidAt(row)" class="sub">{{ $t('领取时间') }}：{{ paidAt(row) }}</text>
                        </view>
                        <view class="right">
                            <text class="amount">¥{{ money(row.Amount) }}</text>
                            <text class="tag" :class="{ 'tag-on': row.Status === 3 || row.Status === 1 }">{{
                                tagText(row) }}</text>
                        </view>
                    </view>
                    <view v-if="!rows.length" class="nodata">{{ $t('暂无记录') }}</view>
                </view>
                <view class="bottom-space" />
            </view>
        </scroll-view>
    </umy-theme>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { electricHead } from '@/pages/view/heads';
import { onLoad } from '@dcloudio/uni-app';
import { dreamFundRequest } from '@/api/dreamFund';
import { fmtTime, money, resolveTaskId } from '@/utils/dreamFund';
import { t } from '@/i18n';
import { getImgUrl } from '@/utils/staticimg';
import FundHero from './FundHero.vue';

const img = (name: string) => getImgUrl(`/static/venture/dream_fund/${name}.png`);

const rows = ref<any[]>([]),
    loading = ref(true);

/** 仅展示真实到账时间，不用申请时间代替。 */
function paidAt(row: any) {
    const paid = (row.Claims || []).find((c: any) => c.PaidAt);
    return paid ? fmtTime(paid.PaidAt) : '';
}
function tagText(row: any) {
    // Claims 按申请 ID 倒序，第一条为最新申请
    const latest = (row.Claims || [])[0];
    if (row.Status === 3) return t('已领取');
    if (row.Status === 2) return latest?.Status === 2 ? t('待发放') : t('审核中');
    if (row.Status === 1) return t('可领取');
    return t('未达标');
}
onLoad(async query => {
    try {
        const taskId = await resolveTaskId(query);
        if (!taskId) return;
        const res = await dreamFundRequest('rewards', { TaskId: taskId });
        if (res?.status?.Code === 'ES_1000') rows.value = res.data?.Rows || [];
    } finally {
        loading.value = false;
    }
});
</script>
<style scoped lang="scss">
.sub-page {
    background: #fff4f0;
    color: #5a3a28;
}

.sub-scroll {
    width: 100%;
    height: var(--layout-nonav-view-h);
}

.content {
    position: relative;
    overflow: hidden;
    min-height: var(--layout-nonav-view-h);
    width: 750rpx;
    max-width: 100%;
    margin: 0 auto;
}

.page-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    pointer-events: none;
}

.center {
    display: flex;
    justify-content: center;
    padding: 60rpx;
}

.list {
    padding: 0 14rpx;
    margin-top: 0;
    display: flex;
    flex-direction: column;
    gap: 18rpx;
    position: relative;
}

.item {
    display: flex;
    align-items: center;
    gap: 20rpx;
    padding: 24rpx 22rpx 24rpx 16rpx;
    background: linear-gradient(180deg, #fffaf5, #fdf1e8);
    border: 2rpx solid #fff;
    border-radius: 22rpx;
    box-shadow: 0 0 10rpx rgba(155, 93, 63, 0.2);
}

.chest {
    flex-shrink: 0;
    width: 92rpx;
    height: 92rpx;
}

.mid {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    min-width: 0;
}

.name {
    font-size: 32rpx;
    font-weight: 600;
    white-space: nowrap;
}

.sub {
    font-size: 24rpx;
    color: #8c6a55;
    white-space: nowrap;
}

.right {
    flex-shrink: 0;
    align-self: flex-start;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 12rpx;
}

.amount {
    font-size: 30rpx;
    font-weight: 500;
    white-space: nowrap;
}

.tag {
    min-width: 120rpx;
    box-sizing: border-box;
    padding: 6rpx 24rpx;
    text-align: center;
    white-space: nowrap;
    font-size: 24rpx;
    border-radius: 30rpx;
    background: #f0e4dc;
}

.tag-on {
    background: #ff8441;
    color: #fff;
}

.nodata {
    text-align: center;
    padding: 80rpx 0;
    color: #999;
    font-size: 26rpx;
}

.bottom-space {
    height: calc(60rpx + env(safe-area-inset-bottom));
}
</style>
