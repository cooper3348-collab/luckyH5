<template>
    <umy-theme class="sub-page">
        <electricHead :title="$t('全民筑梦基金')" bar-class="!bg-[white]" />
        <scroll-view scroll-y class="sub-scroll">
            <view v-if="loading" class="center"><umy-loading /></view>
            <view v-else class="content">
                <image :src="img('rule_bg')" mode="widthFix" class="page-bg" />
                <FundHero :title="$t('活动规则')" icon="" line plain />
                <view v-if="!src" class="panel empty">{{ $t('暂无规则内容') }}</view>
                <view v-else class="panel">
                    <view class="block-title">
                        <image :src="img('rule_time')" mode="aspectFit" class="block-icon" />{{ $t('活动时间') }}
                    </view>
                    <text class="line">{{ periodText }}</text>

                    <view class="block-title">
                        <image :src="img('rule_condition')" mode="aspectFit" class="block-icon" />{{ $t('参与条件') }}
                    </view>
                    <text class="line">{{ conditionText }}</text>

                    <view class="block-title">
                        <image :src="img('rule_member')" mode="aspectFit" class="block-icon" />{{ $t('有效会员说明') }}
                    </view>
                    <text v-for="(item, index) in memberLines" :key="index" class="line">·{{ item }}</text>

                    <view class="block-title">
                        <image :src="img('rule_reward')" mode="aspectFit" class="block-icon" />{{ $t('奖励规则') }}
                    </view>
                    <text class="line">{{ $t('根据新增有效会员人数，分阶段领取对应的基金奖励：') }}</text>
                    <view class="table">
                        <view class="tr th">
                            <text class="td">{{ $t('阶段') }}</text>
                            <text class="td">{{ $t('新增有效人数') }}</text>
                            <text class="td">{{ hasStages ? $t('奖励基金（元）') : $t('奖励比例') }}</text>
                        </view>
                        <view v-for="row in tableRows" :key="row.no" class="tr">
                            <text class="td">{{ $t('阶段') }}{{ row.no }}</text>
                            <text class="td">{{ row.people }}</text>
                            <text class="td reward">{{ row.reward }}</text>
                        </view>
                    </view>

                    <view class="block-title">
                        <image :src="img('rule_other')" mode="aspectFit" class="block-icon" />{{ $t('其他说明') }}
                    </view>
                    <rich-text v-if="ruleHtml" :nodes="ruleHtml" class="line main_box" />

                </view>
                <view class="bottom-space" />
            </view>
        </scroll-view>
    </umy-theme>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { electricHead } from '@/pages/view/heads';
import { imgSrc, imgSrcUrl } from '@/api/axios';
import { onShow } from '@dcloudio/uni-app';
import { dreamFundRequest } from '@/api/dreamFund';
import { bpsText, fmtTime, money } from '@/utils/dreamFund';
import { t } from '@/i18n';
import { getImgUrl } from '@/utils/staticimg';
import FundHero from './FundHero.vue';


const img = (name: string) => getImgUrl(`/static/venture/dream_fund/${name}.png`);

const data = ref<any>({}),
    loading = ref(true);
// 已有任务时使用报名时的冻结规则，否则使用当前可报名方案
const src = computed(() => data.value.Rules || (data.value.Configs || [])[0]);
const task = computed(() => data.value.Task);
const ruleHtml = computed(() => formatDetail((data.value.Configs || [])[0]?.RuleContent || ''));
const positive = (v?: string | null) => Number(v) > 0;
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
const periodText = computed(() => {
    if (task.value?.ApprovedAt) return `${fmtTime(task.value.ApprovedAt)}-${fmtTime(task.value.StatEnd)}`;
    const cfg = (data.value.Configs || [])[0];
    if (!cfg || cfg.TimeType === 2) return t('长期有效');
    return `${fmtTime(cfg.StartAt)}-${fmtTime(cfg.EndAt)}`;
});
const conditionText = computed(() => {
    const s = src.value;
    const limited = s?.LevelIds?.length || s?.GroupIds?.length || s?.UserLevelIdStr || s?.UserGroupIdStr;
    return limited ? t('指定等级／分组的会员可参与') : t('满足条件的会员在活动开放时间内报名参与即可。');
});
const memberLines = computed(() => {
    const s = src.value || {};
    const recharge = s.RechargeTarget ?? s.RewardRcghTarget;
    const bet = s.BetTarget ?? s.RewardBetTarget;
    const days = s.Days ?? s.StatDays;
    const lines: string[] = [];
    if (days) lines.push(`${t('报名审核通过后')} ${days} ${t('天内发展的新注册直属会员')}`);
    if (positive(recharge)) lines.push(`${t('累计成功充值')} ≥ ${money(recharge)}`);
    if (positive(bet)) lines.push(`${t('累计有效投注')} ≥ ${money(bet)}`);
    if (positive(recharge) && positive(bet)) lines.push(s.MatchAll ? t('须同时满足以上门槛') : t('满足以上任一门槛即可'));
    lines.push(t('具体以平台认定结果为准。'));
    return lines;
});
const hasStages = computed(() => (data.value.Stages || []).length > 0);
const CN_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const cnNo = (n: number) => CN_NUM[n - 1] || String(n);
const tableRows = computed(() => {
    if (hasStages.value) {
        return data.value.Stages.map((s: any) => ({ no: cnNo(s.Number), people: `≥${s.TargetCount}${t('人')}`, reward: money(s.Amount) }));
    }
    return (src.value?.Stages || []).map((s: any, i: number) => ({
        no: cnNo(i + 1),
        people: `${t('累计达')} ${bpsText(s.TargetBPS)}%`,
        reward: `${bpsText(s.RewardBPS)}%`
    }));
});

async function load() {
    try {
        const res = await dreamFundRequest('info');
        if (res?.status?.Code === 'ES_1000') data.value = res.data || {};
    } finally {
        loading.value = false;
    }
}
onShow(load);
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

.center {
    display: flex;
    justify-content: center;
    padding: 60rpx;
}

.content {
    position: relative;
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

.panel {
    margin: 0 14rpx;
    padding: 28rpx 36rpx 40rpx;
    position: relative;
    background: linear-gradient(180deg, #fffaf5, #fdf1e8);
    border-radius: 24rpx;
    border: 2rpx solid #fff;
    box-shadow: 0 0 10rpx rgba(155, 93, 63, 0.2);
    display: flex;
    flex-direction: column;
    gap: 14rpx;
}

.empty {
    text-align: center;
    color: #999;
    padding: 60rpx 0;
}

.block-title {
    margin-top: 10rpx;
    height: 68rpx;
    display: flex;
    align-items: center;
    gap: 12rpx;
    padding: 0 16rpx;
    background: #fde7d2;
    border-radius: 10rpx;
    font-size: 32rpx;
    font-weight: 500;
    color: #ca4e03;
}

.block-icon {
    width: 40rpx;
    height: 40rpx;
    flex-shrink: 0;
}

.line {
    padding-left: 76rpx;
    font-size: 24rpx;
    line-height: 1.9;
    overflow-wrap: anywhere;
}

.main_box {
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

.table {
    margin: 6rpx 0 0;
    border-radius: 14rpx;
    overflow: hidden;
    background: linear-gradient(180deg, #fdebd9, #fdf4e8);
    box-shadow: 0 4rpx 12rpx rgba(180, 100, 40, 0.25);
}

.tr {
    display: flex;
    border-bottom: 1rpx solid #f3d3b2;
}

.tr:last-child {
    border-bottom: 0;
}

.td {
    flex: 1;
    text-align: center;
    padding: 20rpx 6rpx;
    font-size: 24rpx;
    border-right: 1rpx solid #f3d3b2;
}

.td:last-child {
    border-right: 0;
}

.th {
    background: #efca98;
}

.th .td {
    font-weight: 600;
    color: #a54b17;
    font-size: 28rpx;
    border-right-color: #efca98;
}

.reward {
    color: #f26b1d;
}

.detail-image {
    width: 100%;
    display: block;
    margin-top: 16rpx;
}

.bottom-space {
    height: calc(60rpx + env(safe-area-inset-bottom));
}
</style>
