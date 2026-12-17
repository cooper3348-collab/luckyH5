<template>
    <umy-theme class="fund-page">
        <electricHead :title="$t('全民筑梦基金')" bar-class="!bg-[white]" />
        <scroll-view scroll-y class="fund-scroll">
            <view v-if="loading" class="fund-loading"><umy-loading /></view>
            <view v-else class="fund-content">
                <image :src="bannerSrc" mode="widthFix" class="banner" />

                <!-- 报名前 -->
                <view v-if="showApply" class="rule-card">
                    <view class="card-title">
                        <image :src="img('title_line')" mode="scaleToFill" class="title-line" />
                        <view class="title-center">
                            <image :src="img('title_laurels')" mode="scaleToFill" class="title-laurels" />
                            <text class="card-title-text">{{ $t('活动规则') }}</text>
                        </view>
                        <image :src="img('title_line')" mode="scaleToFill" class="title-line title-line-flip" />
                    </view>
                    <rich-text v-if="current.RuleContent" :nodes="current.RuleContent" class="intro" />
                    <text v-else class="intro">{{ $t('满足条件的小伙伴可在活动开放时间内参与全民筑梦基金，自主申报基金金额，完成下级发展任务，分阶段领取专属基金奖励！')
                        }}</text>
                    <view class="info-list">
                        <view class="info-item">
                            <image :src="img('info_time')" mode="aspectFit" class="info-icon" />
                            <view class="info-body">
                                <text class="info-label">{{ $t('活动时间') }}</text>
                                <text class="info-value">{{ applyTimeText }}</text>
                            </view>
                        </view>
                        <view class="info-item">
                            <image :src="img('info_condition')" mode="aspectFit" class="info-icon" />
                            <view class="info-body">
                                <text class="info-label">{{ $t('参与条件') }}</text>
                                <text class="info-value">{{ conditionText }}</text>
                            </view>
                        </view>
                        <view class="info-item">
                            <image :src="img('info_fund')" mode="aspectFit" class="info-icon" />
                            <view class="info-body">
                                <text class="info-label">{{ $t('可申报基金') }}</text>
                                <text class="info-value">{{ money(current.MinAmount, 0) }}{{ $t('元') }}—{{
                                    money(current.MaxAmount, 0) }}{{ $t('元') }}</text>
                            </view>
                        </view>
                        <view class="info-item info-item-row">
                            <image :src="img('info_amount')" mode="aspectFit" class="info-icon" />
                            <text class="info-label grow">{{ $t('提报金额') }}</text>
                            <view class="amount-box">
                                <input v-model="amount" class="amount-input" type="digit"
                                    :placeholder="$t('请输入提报金额')" />
                                <text class="amount-unit">{{ $t('元') }}</text>
                            </view>
                        </view>
                        <view class="info-item">
                            <image :src="img('info_reward')" mode="aspectFit" class="info-icon" />
                            <view class="info-body">
                                <text class="info-label">{{ $t('奖励方式') }}</text>
                                <text class="info-value">{{ $t('根据发展有效下级人数，分阶段领取：') }}</text>
                                <text class="info-value">{{ rewardText }}</text>
                            </view>
                        </view>
                    </view>
                    <button class="main-btn" :disabled="busy || !amount" :loading="busy" @tap="apply">
                        <text class="btn-star">✦</text>{{ $t('立即报名') }}<text class="btn-star">✦</text>
                    </button>
                </view>

                <!-- 报名后：不展示报名按钮 -->
                <template v-else-if="showTask">
                    <view class="amount-card">
                        <image :src="getImgUrl('/static/venture/dream_fund/amount_card_bg.png')" mode="widthFix"
                            class="amount-card-bg" />
                        <view class="amount-card-body">
                            <view class="amount-cell">
                                <text class="amount-label">{{ $t('我的基金总金额（元）') }}</text>
                                <text class="amount-num">{{ money(task.Amount) }}</text>
                            </view>
                            <view class="amount-divider" />
                            <view class="amount-cell">
                                <text class="amount-label">{{ $t('已领取金额（元）') }}</text>
                                <text class="amount-num">{{ money(task.PaidAmount) }}</text>
                            </view>
                        </view>
                    </view>

                    <view class="card stat-card">
                        <view class="stat-cell">
                            <view class="stat-head">
                                <image :src="img('stat_target')" mode="aspectFit" class="stat-icon" /><text
                                    class="stat-label">{{
                                        $t('目标有效人数') }}</text>
                            </view>
                            <text class="stat-num">{{ targetCount }}<text class="stat-unit">{{ $t('人') }}</text></text>
                        </view>
                        <view class="stat-cell">
                            <view class="stat-head">
                                <image :src="img('stat_current')" mode="aspectFit" class="stat-icon" /><text
                                    class="stat-label">{{
                                        $t('当前有效人数') }}</text>
                            </view>
                            <text class="stat-num">{{ task.QualifiedCount }}<text class="stat-unit">{{ $t('人')
                                    }}</text></text>
                        </view>
                        <view class="stat-cell">
                            <view class="stat-head">
                                <image :src="img('stat_time')" mode="aspectFit" class="stat-icon" /><text
                                    class="stat-label">{{
                                        inClaimPhase ? $t('领取剩余') : $t('剩余时间') }}</text>
                            </view>
                            <text class="stat-time">{{ remainText }}</text>
                        </view>
                    </view>

                    <text v-if="task.Status === 1" class="notice">{{ $t('报名审核中，审核通过后开始统计') }}</text>
                    <text v-if="task.IntegrityWarning" class="notice">{{ $t('部分资格数据发生变化，请联系客服核查') }}</text>

                    <view class="card">
                        <view class="progress-head">
                            <text class="section-title">{{ $t('任务进度') }}</text>
                            <text class="progress-text">{{ rules?.ProgressMode === 'count' ? $t('达成人数') : $t('达成进度')
                                }}：<text class="progress-num">{{
                                    rules?.ProgressMode === 'count' ? `${task.QualifiedCount}/${targetCount}` :
                                        `${progressText}%`
                                }}</text></text>
                        </view>
                        <view class="progress-bar">
                            <view class="progress-fill" :style="{ width: progressText + '%' }" />
                            <text class="progress-bar-text">{{ task.QualifiedCount }}/{{ targetCount }}{{ $t('人')
                                }}</text>
                        </view>
                    </view>

                    <view class="card stage-card">
                        <text class="section-title">{{ $t('阶段奖励') }}</text>
                        <view class="stage-row">
                            <view v-for="stage in stages" :key="stage.Id" class="stage-col">
                                <image :src="img(stage.Status === 0 ? 'chest_off' : 'chest_on')" mode="aspectFit"
                                    class="chest" />
                            </view>
                        </view>
                        <view class="axis">
                            <view v-for="stage in stages" :key="stage.Id" class="axis-dot" />
                        </view>
                        <view class="stage-row">
                            <view v-for="stage in stages" :key="stage.Id" class="stage-col">
                                <text class="stage-pill" :class="{ 'pill-on': stage.Status > 0 }">{{
                                    bpsText(stage.TargetBPS) }}%</text>
                                <text class="stage-amount">¥{{ money(stage.Amount) }}</text>
                                <text class="stage-tag" :class="{ 'tag-on': stage.Status === 1 }">{{
                                    stageLabel(stage.Status) }}</text>
                            </view>
                        </view>
                        <button class="main-btn" :disabled="!claimable || busy" @tap="claim(claimable)">
                            <text class="btn-star">✦</text>{{ $t('立即领取') }}<text class="btn-star">✦</text>
                        </button>
                    </view>

                    <view class="entry-grid">
                        <view v-for="item in entries" :key="item.path" class="entry"
                            @tap="go(item.path, item.withTask)">
                            <image :src="img('entry_bg')" mode="widthFix" class="entry-bg" />
                            <view class="entry-body">
                                <image :src="img(item.icon)" mode="aspectFit" class="entry-icon" />
                                <text class="entry-name">{{ item.name }}</text>
                                <text class="entry-arrow">></text>
                            </view>
                        </view>
                    </view>
                </template>

                <!-- 无可参与活动 -->
                <template v-else>
                    <view class="card empty">{{ $t('暂无可参与活动') }}</view>
                    <view class="entry-grid">
                        <view class="entry" @tap="go('history', false)">
                            <image :src="img('entry_bg')" mode="widthFix" class="entry-bg" />
                            <view class="entry-body">
                                <image :src="img('entry_history')" mode="aspectFit" class="entry-icon" />
                                <text class="entry-name">{{ $t('历史参与记录') }}</text>
                                <text class="entry-arrow">›</text>
                            </view>
                        </view>
                    </view>
                </template>
                <view class="bottom-space" />
            </view>
        </scroll-view>
    </umy-theme>
</template>
<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { electricHead } from '@/pages/view/heads';
import { getImgUrl } from '@/utils/staticimg';
import { imgSrc } from '@/api/axios';
import { onHide, onShow } from '@dcloudio/uni-app';
import { dreamFundRequest } from '@/api/dreamFund';
import { goRoute } from '@/utils/route';
import { bpsText, countdownText, fmtTime, money, parseTime } from '@/utils/dreamFund';
import { t } from '@/i18n';

const img = (name: string) => getImgUrl(`/static/venture/dream_fund/${name}.png`);

const data = ref<any>({}),
    loading = ref(true),
    busy = ref(false),
    amount = ref(''),
    now = ref(Date.now());
const task = computed(() => data.value.Task),
    rules = computed(() => data.value.Rules),
    current = computed(() => (data.value.Configs || [])[0]),
    stages = computed<any[]>(() => data.value.Stages || []);
const showTask = computed(() => !!task.value && [1, 2].includes(task.value.Status));
const showApply = computed(() => !showTask.value && !!current.value);
const targetCount = computed(() => (stages.value.length ? stages.value[stages.value.length - 1].TargetCount : 0));
const progressText = computed(() => {
    if (!targetCount.value) return '0.00';
    return Math.min(100, ((task.value?.QualifiedCount || 0) * 100) / targetCount.value).toFixed(2);
});
const canClaim = computed(() => {
    const end = parseTime(task.value?.ClaimEnd);
    return task.value?.Status === 2 && !!end && end.getTime() > now.value;
});
const claimable = computed(() => (canClaim.value ? stages.value.find(s => s.Status === 1) : undefined));
const inClaimPhase = computed(() => {
    const end = parseTime(task.value?.StatEnd);
    return !!end && end.getTime() <= now.value;
});
const remainText = computed(() => countdownText(parseTime(inClaimPhase.value ? task.value?.ClaimEnd : task.value?.StatEnd), now.value));
const bannerSrc = computed(() => {
    const image = showTask.value ? data.value.AdImage || current.value?.AdImage : current.value?.AdImage || data.value.AdImage;
    console.log(imgSrc(image))
    return image ? imgSrc(image) : getImgUrl('/static/electric_purple/agent_rule_banner.png');
});
const applyTimeText = computed(() => {
    if (current.value?.TimeType === 2) return t('长期有效');
    return `${t('报名时间')}：${fmtTime(current.value?.StartAt)}-${fmtTime(current.value?.EndAt)}`;
});
const conditionText = computed(() =>
    current.value?.UserLevelIdStr || current.value?.UserGroupIdStr ? t('指定等级／分组的会员可参与') : t('无限制（符合合营模式即可参与）')
);
const rewardText = computed(() => {
    const list = (current.value?.Stages || []).map((s: any) => `${bpsText(s.TargetBPS)}%`);
    return list.length ? `${list.join('/')}，${t('累计可获得100%基金奖励')}` : '';
});
const entries = computed(() => [
    { name: t('活动规则'), path: 'rule', icon: 'entry_rule', withTask: false },
    { name: t('有效会员明细'), path: 'members', icon: 'entry_members', withTask: true },
    { name: t('奖励领取记录'), path: 'claims', icon: 'entry_claims', withTask: true },
    { name: t('历史参与记录'), path: 'history', icon: 'entry_history', withTask: false }
]);

function stageLabel(status: number) {
    const labels: Record<number, string> = { 0: t('未达标'), 1: t('可领取'), 2: t('发放中'), 3: t('已领取') };
    return labels[status] || '';
}
function go(path: string, withTask: boolean) {
    goRoute(`/pages/venture/dreamFund/${path}`, withTask && task.value ? { taskId: task.value.Id } : {});
}

let timer: ReturnType<typeof setInterval> | undefined;
function stopTimer() {
    if (timer) clearInterval(timer);
    timer = undefined;
}
function startTimer() {
    stopTimer();
    timer = setInterval(() => (now.value = Date.now()), 1000);
}
onUnmounted(stopTimer);
onHide(stopTimer);

/** 查询服务端进度，不在页面自行累计奖励金额。 */
async function load() {
    startTimer();
    try {
        const res = await dreamFundRequest('info');
        if (res?.status?.Code === 'ES_1000') data.value = res.data || {};
    } finally {
        loading.value = false;
    }
}
/** 操作前展示确认框，不在页面加载时自动报名或发奖。 */
function confirm(content: string): Promise<boolean> {
    return new Promise(resolve =>
        uni.showModal({ title: t('请确认'), content, success: result => resolve(result.confirm), fail: () => resolve(false) })
    );
}
/** 串行提交操作，成功后重新读取权威数据。 */
async function mutate(action: string, payload: Record<string, unknown>, tip: string) {
    if (busy.value) return;
    busy.value = true;
    try {
        const res = await dreamFundRequest(action, payload);
        if (res?.status?.Code === 'ES_1000') {
            uni.showToast({ title: tip, icon: 'none' });
            await load();
        }
    } finally {
        busy.value = false;
    }
}
async function apply() {
    if (!current.value || !amount.value) return;
    await mutate('apply', { ConfigId: current.value.Id, Amount: amount.value }, t('报名已提交'));
}
/** 服务端 Stage 参数是阶段序号 Number，不是 Stage.Id。 */
async function claim(stage: any) {
    if (!stage || !claimable.value) return;
    if (await confirm(`${t('确认申领')} ${money(stage.Amount)} ${task.value.Currency}？`)) {
        await mutate('claim', { Id: task.value.Id, Stage: stage.Number }, t('已提交申领'));
    }
}
onShow(load);
</script>
<style scoped lang="scss">
.fund-page {
    --fund-main: #ff8441;
    --fund-main-light: #f5a24c;
    --fund-title: #8a3a0e;
    --fund-text: #481e05;
    background: #fff4f0;
    color: var(--fund-text);
}

.fund-scroll {
    width: 100%;
    height: var(--layout-nonav-view-h);
}

.fund-loading {
    display: flex;
    justify-content: center;
    padding: 60rpx;
}

.fund-content {
    width: 750rpx;
    max-width: 100%;
    margin: 0 auto;
    padding: 0 15rpx;
    box-sizing: border-box;
}

.banner {
    width: 100%;
    border-radius: 24rpx;
}

.card,
.rule-card {
    margin-top: 24rpx;
    padding: 28rpx 24rpx;
    border-radius: 22rpx;
    border: 2rpx solid #fff;
    box-shadow: 0 0 10rpx rgba(155, 93, 63, 0.2);
    background-image: linear-gradient(to bottom, #fffaf4, #fdf1e7);
    display: flex;
    flex-direction: column;
}

.rule-card {
    margin-top: 28rpx;
    background: #fdf3ef;
}

.card-title {
    display: flex;
    align-items: center;
    justify-content: center;
    padding-bottom: 20rpx;
}

.title-line {
    flex: 1;
    min-width: 0;
    height: 2rpx;
}

.title-line-flip {
    transform: scaleX(-1);
}

.title-center {
    position: relative;
    width: 244rpx;
    height: 72rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.title-laurels {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

.card-title-text {
    position: relative;
    font-size: 36rpx;
    font-weight: 700;
    color: #d9691f;
}

.intro {
    font-size: 26rpx;
    line-height: 1.7;
    font-weight: 600;
    color: var(--fund-title);
    padding-bottom: 20rpx;
}

.info-list {
    background: #fdfbf8;
    border-radius: 18rpx;
    padding: 0 20rpx;
}

.info-item {
    display: flex;
    align-items: flex-start;
    gap: 20rpx;
    padding: 28rpx 0;
    border-bottom: 1rpx solid #f5ebe1;
}

.info-item:last-child {
    border-bottom: 0;
}

.info-item-row {
    align-items: center;
}

.info-icon {
    width: 64rpx;
    height: 64rpx;
    flex-shrink: 0;
}

.info-body {
    display: flex;
    flex-direction: column;
    gap: 4rpx;
    min-width: 0;
}

.info-label {
    font-size: 26rpx;
    font-weight: 600;
    color: #bd4409;
}

.info-value {
    font-size: 24rpx;
    line-height: 1.6;
    color: var(--fund-text);
    overflow-wrap: anywhere;
}

.grow {
    flex: 1;
}

.amount-box {
    display: flex;
    align-items: center;
    border: 2rpx solid var(--fund-main);
    border-radius: 10rpx;
    overflow: hidden;
    height: 60rpx;
}

.amount-input {
    width: 230rpx;
    padding: 0 14rpx;
    font-size: 24rpx;
    height: 60rpx;
}

.amount-unit {
    width: 64rpx;
    height: 60rpx;
    line-height: 60rpx;
    text-align: center;
    background: #fde7dc;
    font-size: 26rpx;
    font-weight: 600;
}

.main-btn {
    width: 420rpx;
    height: 88rpx;
    line-height: 88rpx;
    margin: 36rpx auto 8rpx;
    padding: 0;
    border-radius: 44rpx;
    font-size: 32rpx;
    font-weight: 600;
    color: #fff;
    background: linear-gradient(180deg, var(--fund-main-light), var(--fund-main));
    box-shadow: 0 6rpx 14rpx rgba(255, 132, 65, 0.4);
}

.main-btn[disabled] {
    background: #ccc;
    box-shadow: none;
    color: #fff;
}

.btn-star {
    margin: 0 14rpx;
    font-size: 26rpx;
}

.amount-card {
    position: relative;
    // 切图为 750 宽画布，已含圆角与投影，抵消父级左右 15rpx 内边距
    margin: 8rpx -15rpx 0;
}

.amount-card-bg {
    width: 100%;
    display: block;
}

.amount-card-body {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: row;
    align-items: center;
    left: 15rpx;
    right: 15rpx;
}

.amount-cell {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10rpx;
}

.amount-divider {
    width: 2rpx;
    height: 80rpx;
    background: #f1d9c8;
}

.amount-label {
    font-size: 32rpx;
    font-weight: 500;
    color: #481e05;

}

.amount-num {
    font-size: 48rpx;
    font-weight: 700;
    color: #f26b1d;
}

.stat-card {
    flex-direction: row;
    padding: 20rpx 0;
}

.stat-cell {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10rpx;
    border-right: 1rpx solid #f3dfd0;
}

.stat-cell:last-child {
    border-right: 0;
}

.stat-head {
    display: flex;
    align-items: center;
    gap: 10rpx;
}

.stat-icon {
    width: 52rpx;
    height: 52rpx;
    flex-shrink: 0;
}

.stat-label {
    font-size: 24rpx;
    font-weight: 500;
    color: #481e05;
}

.stat-num {
    font-size: 32rpx;
    font-weight: 700;
    color: #481e05;
}

.stat-unit {
    font-size: 24rpx;
    font-weight: 400;
}

.stat-time {
    font-size: 24rpx;
    font-weight: 600;
    margin-top: 10rpx;
}

.notice {
    margin-top: 14rpx;
    padding: 0 8rpx;
    font-size: 24rpx;
    color: #b47b39;
}

.section-title {
    font-size: 32rpx;
    font-weight: 700;
    padding-left: 14rpx;
    border-left: 8rpx solid var(--fund-main);
    line-height: 1.2;
}

.progress-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.progress-text {
    font-size: 32rpx;
}

.progress-num {
    font-size: 32rpx;
    font-weight: 700;
    color: #e26204;
}

.progress-bar {
    position: relative;
    height: 36rpx;
    margin: 22rpx 0 12rpx;
    background: #f0dccf;
    border-radius: 16rpx;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: var(--fund-main);
    border-radius: inherit;
}

.progress-bar-text {
    position: absolute;
    inset: 0;
    text-align: center;
    line-height: 36rpx;
    font-size: 22rpx;
}

.stage-card .main-btn {
    width: 100%;
    height: 92rpx;
    line-height: 92rpx;
    border-radius: 46rpx;
    margin-top: 40rpx;
}

.stage-row {
    display: flex;
    justify-content: space-between;
    margin-top: 24rpx;
}

.stage-col {
    width: 136rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14rpx;
}

.chest {
    width: 117rpx;
    height: 119rpx;
}

.axis {
    height: 14rpx;
    margin: 14rpx 20rpx 0;
    padding: 0 37rpx;
    background: #f0dccf;
    border-radius: 7rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.axis-dot {
    width: 22rpx;
    height: 22rpx;
    border-radius: 50%;
    background: #fff;
    border: 4rpx solid #e8c9b3;
}

.stage-pill {
    padding: 2rpx 20rpx;
    font-size: 22rpx;
    border-radius: 20rpx;
    background: #f0dccf;
}

.pill-on {
    background: #ffd9c0;
    color: #f26b1d;
}

.stage-amount {
    font-size: 24rpx;
    font-weight: 700;
}

.stage-tag {
    width: 136rpx;
    padding: 8rpx 0;
    text-align: center;
    font-size: 22rpx;
    border-radius: 28rpx;
    background: #f0e4dc;
}

.tag-on {
    background: var(--fund-main);
    color: #fff;
}

.entry-grid {
    display: flex;
    flex-wrap: wrap;
    // 切图四周自带 12rpx 投影边距，向外抵消使可见卡片与其他卡片对齐
    margin: 8rpx -12rpx 0;
}

.entry {
    position: relative;
    width: 50%;
}

.entry-bg {
    width: 100%;
    display: block;
}

.entry-body {
    position: absolute;
    inset: 0;
    padding: 0 32rpx;
    display: flex;
    align-items: center;
    gap: 12rpx;
}

.entry-icon {
    width: 44rpx;
    height: 44rpx;
    flex-shrink: 0;
}

.entry-name {
    flex: 1;
    font-size: 29rpx;
    font-weight: 600;
    margin-left: 29rpx;
}

.entry-arrow {
    font-size: 36rpx;
}

.empty {
    text-align: center;
    color: #999;
    font-size: 26rpx;
}

.bottom-space {
    height: calc(60rpx + env(safe-area-inset-bottom));
}
</style>
