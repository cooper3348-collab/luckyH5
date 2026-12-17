<template>
    <umy-theme class="sub-page">
        <electricHead :title="$t('全民筑梦基金')" bar-class="!bg-[white]" />
        <view class="sub-scroll">
            <view class="content">
                <image :src="img('rule_bg')" mode="widthFix" class="page-bg" />
                <FundHero :title="$t('有效会员明细')" icon="hero_members" plain />
                <view class="stat-card">
                    <view class="stat-cell">
                        <text class="stat-label">{{ $t('目标有效人数') }}</text>
                        <text class="stat-num">{{ info.TargetCount ?? 0 }}<text class="unit">{{ $t('人') }}</text></text>
                    </view>
                    <view class="stat-cell">
                        <text class="stat-label">{{ $t('当前有效人数') }}</text>
                        <text class="stat-num">{{ info.QualifiedCount ?? 0 }}<text class="unit">{{ $t('人')
                        }}</text></text>
                    </view>
                    <view class="stat-cell">
                        <text class="stat-label">{{ $t('达成进度') }}</text>
                        <text class="stat-num hot">{{ info.Progress ?? '0.00' }}%</text>
                    </view>
                </view>

                <view class="panel">
                    <view class="search">
                        <image :src="img('search_left')" mode="aspectFit" class="search-left" />
                        <input v-model="keyword" class="search-input" :placeholder="$t('请输入会员账号/UID')"
                            placeholder-class="search-ph" confirm-type="search" @confirm="search" />
                        <view class="search-btn" @tap="search">
                            <image :src="img('search_btn')" mode="aspectFit" class="search-btn-icon" />
                        </view>
                    </view>
                    <view class="data-table">
                        <view class="tr th">
                            <view class="td sortable" @tap="toggleSort">{{ $t('会员UID') }}
                                <image :src="img('sort_icon')" mode="aspectFit" class="sort"
                                    :class="{ 'sort-up': sort === 'asc' }" />
                            </view>
                            <text class="td">{{ $t('会员账号') }}</text>
                            <text class="td">{{ $t('成为有效时间') }}</text>
                        </view>
                        <scroll-view scroll-y class="rows-scroll">
                            <view v-if="loading" class="center"><umy-loading /></view>
                            <template v-else>
                                <view v-for="row in rows" :key="row.Uid" class="tr">
                                    <text class="td">{{ row.Uid }}</text>
                                    <text class="td">{{ row.Account }}</text>
                                    <text class="td time">{{ fmtTime(row.EvidenceAt) }}</text>
                                </view>
                                <view v-if="!rows.length" class="nodata">{{ $t('暂无记录') }}</view>
                            </template>
                        </scroll-view>
                    </view>
                    <view v-if="total > 0" class="pager">
                        <view class="pager-top">
                            <text class="total">{{ $t('共') }}{{ total }}{{ $t('条') }}</text>
                            <picker :range="sizes" :value="sizes.indexOf(size)" @change="changeSize">
                                <view class="size-box">{{ size }}{{ $t('条/页') }} ›</view>
                            </picker>
                        </view>
                        <nut-pagination v-model="page" :total-items="total" :items-per-page="size" :show-page-size="3"
                            force-ellipses @change="fetchList">
                            <template #prevText>‹</template>
                            <template #nextText>›</template>
                        </nut-pagination>
                    </view>
                </view>
            </view>
        </view>
    </umy-theme>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { electricHead } from '@/pages/view/heads';
import { onLoad } from '@dcloudio/uni-app';
import { dreamFundRequest } from '@/api/dreamFund';
import { fmtTime, resolveTaskId } from '@/utils/dreamFund';
import { getImgUrl } from '@/utils/staticimg';
import FundHero from './FundHero.vue';

const img = (name: string) => getImgUrl(`/static/venture/dream_fund/${name}.png`);

const sizes = [10, 20, 50];
const info = ref<any>({}),
    rows = ref<any[]>([]),
    total = ref(0),
    page = ref(1),
    size = ref(10),
    keyword = ref(''),
    sort = ref<'asc' | 'desc'>('desc'),
    loading = ref(true);
let taskId = 0;
// 避免快速切换条件时旧响应覆盖新结果
let seq = 0;

async function fetchList() {
    if (!taskId) {
        loading.value = false;
        return;
    }
    const current = ++seq;
    loading.value = true;
    try {
        const res = await dreamFundRequest('members', { TaskId: taskId, Page: page.value, Size: size.value, Keyword: keyword.value.trim(), Sort: sort.value });
        if (current !== seq) return;
        if (res?.status?.Code === 'ES_1000') {
            info.value = res.data || {};
            rows.value = res.data?.Rows || [];
            total.value = res.data?.Total || 0;
        }
    } finally {
        if (current === seq) loading.value = false;
    }
}
function search() {
    page.value = 1;
    fetchList();
}
function toggleSort() {
    sort.value = sort.value === 'asc' ? 'desc' : 'asc';
    search();
}
function changeSize(event: any) {
    size.value = sizes[Number(event.detail.value)];
    search();
}
onLoad(async query => {
    taskId = await resolveTaskId(query);
    fetchList();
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
    overflow: hidden;
}

.content {
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    height: 100%;
    box-sizing: border-box;
    padding-bottom: env(safe-area-inset-bottom);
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

.stat-card {
    position: relative;
    flex-shrink: 0;
    margin: 0 14rpx;
    padding: 28rpx 0;
    display: flex;
    background: linear-gradient(180deg, #fffaf5, #fdf1e8);
    border: 2rpx solid #fff;
    border-radius: 22rpx;
    box-shadow: 0 0 10rpx rgba(155, 93, 63, 0.2);
}

.stat-cell {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
    border-right: 1rpx solid #f3dfd0;
}

.stat-cell:last-child {
    border-right: 0;
}

.stat-label {
    font-size: 24rpx;
    font-weight: 500;
}

.stat-num {
    font-size: 36rpx;
    font-weight: 700;
}

.unit {
    font-size: 22rpx;
    font-weight: 400;
}

.hot {
    color: #f26b1d;
}

.panel {
    position: relative;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    margin: 28rpx 14rpx 20rpx;
    padding: 36rpx 20rpx 28rpx;
    background: linear-gradient(180deg, #fffaf5, #fdf1e8);
    border-radius: 24rpx;
    border: 2rpx solid #fff;
    box-shadow: 0 0 10rpx rgba(155, 93, 63, 0.2);
}

.search {
    display: flex;
    align-items: center;
    height: 72rpx;
    border: 2rpx solid #f5c58f;
    border-radius: 14rpx;
    overflow: hidden;
    background: #fffaf3;
}

.search-left {
    width: 40rpx;
    height: 40rpx;
    margin-left: 20rpx;
    flex-shrink: 0;
}

.search-input {
    flex: 1;
    padding: 0 16rpx;
    height: 72rpx;
    font-size: 24rpx;
}

.search-ph {
    color: #d9b99a;
}

.search-btn {
    width: 100rpx;
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ff8441;
}

.search-btn-icon {
    width: 40rpx;
    height: 40rpx;
}

.data-table {
    width: 100%;
    margin-top: 28rpx;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
}

.rows-scroll {
    flex: 1;
    min-height: 0;
}

.tr {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    margin: 0 20rpx;
    width: calc(100% - 40rpx);
    border-bottom: 1rpx solid #f3dcbc;
}

.td {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 26rpx 4rpx;
    font-size: 25rpx;
}

.time {
    font-size: 22rpx;
}

.th {
    width: 100%;
    margin: 0;
    background: linear-gradient(90deg, #fde5c8, #fcd9b6);
    border-radius: 14rpx;
    border-bottom: 0;
}

.th .td {
    font-weight: 600;
    font-size: 27rpx;
    padding: 30rpx 4rpx;
}

.sort {
    width: 28rpx;
    height: 28rpx;
    margin-left: 10rpx;
}

.sort-up {
    transform: rotate(180deg);
}

.center {
    display: flex;
    justify-content: center;
    padding: 40rpx;
}

.nodata {
    text-align: center;
    padding: 50rpx 0;
    color: #999;
    font-size: 24rpx;
}

.pager {
    flex-shrink: 0;
    margin-top: 20rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10rpx;
}

.pager-top {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 10rpx;
    font-size: 22rpx;
}

.size-box {
    padding: 6rpx 12rpx;
    white-space: nowrap;
    background: #fff;
    border: 1rpx solid #f5c8a8;
    border-radius: 10rpx;
}

.pager :deep(.nut-pagination) {
    flex-shrink: 0;
    justify-content: flex-end;
}

.pager :deep(.nut-pagination-prev),
.pager :deep(.nut-pagination-next),
.pager :deep(.nut-pagination-item) {
    flex: none;
    min-width: 50rpx;
    height: 50rpx;
    margin-left: 8rpx;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 10rpx;
    background: #fdeedd;
    color: #5a3a28;
    font-size: 26rpx;
    box-shadow: 0 0 6rpx rgba(155, 93, 63, 0.2);
}

.pager :deep(.nut-pagination-prev),
.pager :deep(.nut-pagination-next) {
    background: #fcdcb8;
    font-size: 34rpx;
}

.pager :deep(.nut-pagination-prev.disabled),
.pager :deep(.nut-pagination-next.disabled) {
    opacity: 0.5;
}

.pager :deep(.nut-pagination-item.active) {
    background: #ff8441;
    color: #fff;
}
</style>
