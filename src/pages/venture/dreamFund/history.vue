<template>
    <umy-theme class="sub-page">
        <electricHead :title="$t('全民筑梦基金')" bar-class="!bg-[white]" />
        <scroll-view scroll-y class="sub-scroll" @scrolltolower="loadMore">
            <view class="content">
                <image :src="img('rule_bg')" mode="widthFix" class="page-bg" />
                <FundHero :title="$t('历史参与记录')" icon="hero_history" plain />
                <view class="list">
                    <view v-for="row in rows" :key="row.TaskId" class="item">
                        <view class="item-head">
                            <image :src="img('history_time')" mode="aspectFit" class="doc" />
                            <text class="period">{{ periodText(row) }}</text>
                            <text class="tag" :class="{ 'tag-on': row.Status === 2 }">{{ statusText(row.Status)
                                }}</text>
                        </view>
                        <view class="item-body">
                            <view class="cell">
                                <text class="label">{{ $t('目标有效人数') }}</text>
                                <text class="num">{{ row.TargetCount }}<text class="unit">{{ $t('人') }}</text></text>
                            </view>
                            <view class="cell">
                                <text class="label">{{ $t('当前有效人数') }}</text>
                                <text class="num">{{ row.QualifiedCount }}<text class="unit">{{ $t('人') }}</text></text>
                            </view>
                            <view class="cell">
                                <text class="label">{{ $t('达成进度') }}</text>
                                <text class="num hot">{{ row.Progress }}%</text>
                            </view>
                        </view>
                    </view>
                    <view v-if="loading" class="center"><umy-loading /></view>
                    <view v-else-if="!rows.length" class="nodata">{{ $t('暂无记录') }}</view>
                </view>
                <view class="bottom-space" />
            </view>
        </scroll-view>
    </umy-theme>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { electricHead } from '@/pages/view/heads';
import { onShow } from '@dcloudio/uni-app';
import { dreamFundRequest } from '@/api/dreamFund';
import { fmtDate } from '@/utils/dreamFund';
import { t } from '@/i18n';
import { getImgUrl } from '@/utils/staticimg';
import FundHero from './FundHero.vue';

const img = (name: string) => getImgUrl(`/static/venture/dream_fund/${name}.png`);

const SIZE = 10;
const rows = ref<any[]>([]),
    loading = ref(false);
let page = 1,
    total = 0;

function statusText(status: number) {
    const labels: Record<number, string> = { 1: t('待审核'), 2: t('进行中'), 3: t('已拒绝'), 4: t('已结束') };
    return labels[status] || '';
}
/** 审核通过前尚无个人周期，起止时间显示为空占位。 */
function periodText(row: any) {
    return `${fmtDate(row.ApprovedAt)}-${fmtDate(row.StatEnd)}`;
}
async function fetchPage(target: number) {
    if (loading.value) return;
    loading.value = true;
    try {
        const res = await dreamFundRequest('history', { Page: target, Size: SIZE });
        if (res?.status?.Code === 'ES_1000') {
            page = target;
            total = res.data?.Total || 0;
            rows.value = target === 1 ? res.data?.Rows || [] : rows.value.concat(res.data?.Rows || []);
        }
    } finally {
        loading.value = false;
    }
}
function loadMore() {
    if (rows.value.length < total) fetchPage(page + 1);
}
onShow(() => fetchPage(1));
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

.list {
    padding: 0 24rpx;
    margin-top: 0;
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 18rpx;
}

.item {
    padding: 20rpx 24rpx 24rpx;
    background: linear-gradient(180deg, #fffaf5, #fdeee3);
    border: 1rpx solid #fbe3d2;
    border-radius: 20rpx;
    box-shadow: 0 6rpx 18rpx rgba(255, 132, 65, 0.1);
}

.item-head {
    display: flex;
    align-items: center;
    gap: 12rpx;
    padding-bottom: 16rpx;
    border-bottom: 1rpx solid #f3dfd0;
}

.doc {
    width: 32rpx;
    height: 32rpx;
    flex-shrink: 0;
}

.period {
    flex: 1;
    font-size: 24rpx;
}

.tag {
    padding: 6rpx 26rpx;
    font-size: 22rpx;
    border-radius: 26rpx;
    background: #e5d3c8;
}

.tag-on {
    background: #ff8441;
    color: #fff;
}

.item-body {
    display: flex;
    margin-top: 18rpx;
}

.cell {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
}

.label {
    font-size: 22rpx;
}

.num {
    font-size: 38rpx;
    font-weight: 700;
}

.unit {
    font-size: 22rpx;
    font-weight: 400;
}

.hot {
    color: #f26b1d;
}

.center {
    display: flex;
    justify-content: center;
    padding: 30rpx;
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
