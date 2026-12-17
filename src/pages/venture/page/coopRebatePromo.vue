<template>
    <view class="f-col pt-[24rpx]  pb-[calc(160rpx+var(--umy-nav-bottom))]">
        <view class="px-[26rpx]">
            <view class="fz-14 text-[#404565] mb-[16rpx]">{{ $t('方案名称') }}</view>
            <uni-easyinput v-model="form.Name" type="text" :disabled="form.isDefault" :placeholder="t('请输入方案名称')" />

        </view>

        <view v-if="rebates.length" class="mt-[40rpx]">
            <view
                class="f-row f-a-c px-[26rpx] py-[11rpx]  border-1 border-[#772CE3] mx-[20rpx] my-[10rpx] rounded-[20rpx]">
                <view class="fz-11 w-[120rpx] text-[#1b1b1b]">{{ $t('批量编辑') }}</view>
                <view class="range-tip ml-[20rpx] flex-1  text-c fz-10 text-[#1b090961] mt-[6rpx] whitespace-nowrap">{{
                    $t('配置范围')
                    }}:{{ batchMin }}~{{
                        batchMax }}%
                </view>
                <view class="f-row f-a-c stepper">
                    <view class="stepper-btn" @tap="batchStepChange(-1)"></view>
                    <input class="stepper-val-input" type="digit" maxlength="6" :value="batchValue"
                        @input="onBatchInput" @blur="onBatchBlur" />
                    <view class="stepper-btn" @tap="batchStepChange(1)"></view>
                    <text class="fz-14 ml-[6rpx]">%</text>
                </view>
            </view>
        </view>

        <view v-for="group in rebates" :key="group.GroupName" class="mt-[40rpx]">
            <view class="f-row f-a-c px-[26rpx] mb-[10rpx]">
                <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
                <view class="fz-14 font-[600] text-[#18110d]">{{ group.GroupName }}</view>
            </view>
            <view v-for="r in group.Items" :key="r.Code"
                class="f-row f-a-c px-[26rpx] py-[18rpx]  border-1 border-[#772CE3] mx-[20rpx] my-[10rpx] rounded-[20rpx]">
                <view class="fz-11  w-[120rpx]">{{ r.Name }}</view>
                <view
                    class="range-tip ml-[20rpx] ml-[20rpx] flex-1  text-c fz-10 text-[#1b090961] mt-[6rpx] whitespace-nowrap">
                    {{
                        $t('配置范围') }}:{{ r.Min
                    }}~{{ r.Max
                    }}%</view>
                <view class="f-row f-a-c stepper">
                    <view class="stepper-btn" @tap="stepChange(r, -1)"></view>
                    <input class="stepper-val-input" type="digit" maxlength="6" :value="r.Value"
                        @input="onItemInput(r, $event)" @blur="onItemBlur(r)" />
                    <view class="stepper-btn" @tap="stepChange(r, 1)"></view>
                    <text class="fz-14 ml-[6rpx]">%</text>
                </view>
            </view>
        </view>

        <view class="p-f b0 l0 w-[100%] px-[26rpx] pt-[20rpx] save-bar pb-[calc(20rpx+var(--umy-nav-bottom))]">
            <view class="save-btn" @tap="onSave">{{ $t('保存') }}</view>
        </view>
    </view>
</template>

<script setup lang="ts">
defineOptions({ name: 'CoopRebatePromo' })
import { t } from '@/i18n';
import { computed, onMounted, inject, nextTick, reactive, ref, type Ref } from 'vue';
import {
    coopRebatePromoListApi,
    coopRebatePromoSaveApi,
    type ICoopRebatePromoItem,
    type IRebateGroup
} from '@/api/venture';
import { onLoad } from '@dcloudio/uni-app';

const navCode = inject<Ref<string>>('navCode')!;
const headTitle = inject<Ref<string>>('headTitle')!;

const form = reactive({
    Id: undefined as number | undefined,
    Name: '',
    isDefault: false
});
const rebates = ref<IRebateGroup[]>([]);
const saving = ref(false);
// 批量编辑：统一设置所有单项比例的工具型控件，不反映/继承任何单项当前值
const batchValue = ref('0');
const batchMax = computed(() => {

    const maxes = rebates.value.flatMap(g => g.Items.map(i => parseFloat(i.Max)));

    return maxes.length ? Math.min(...maxes) : 0;
});
// 批量设置的值必须同时满足所有单项的下限，否则广播后会被单项自身的 Min 二次收敛，
// 与批量设置的值不一致，所以下限取所有单项 Min 中的最大值（与 batchMax 取所有单项 Max 中的最小值对称）
const batchMin = computed(() => {

    const mins = rebates.value.flatMap(g => g.Items.map(i => parseFloat(i.Min)));

    return mins.length ? Math.max(...mins) : 0;
});

function cloneGroupsAsTemplate(groups: IRebateGroup[]): IRebateGroup[] {
    return groups.map(g => ({
        GroupName: g.GroupName,
        Items: g.Items.map(r => ({ ...r, Value: '0' }))
    }));
}

// 四舍五入并去除浮点误差尾数，避免出现 7.999999999999 这种显示问题
function roundTrim(n: number, decimals = 2): string {
    const factor = Math.pow(10, decimals);
    return (Math.round(n * factor) / factor).toString();
}

// 输入过滤：只保留数字和一个小数点、最多两位小数，整体数值硬上限 99.99
// 保留末尾单个小数点（如"9."）不做处理，避免打断用户正在输入小数点的中间态
function sanitizeInput(raw: string): string {
    let s = raw.replace(/[^\d.]/g, '');
    // 去掉多余前导零（如默认值"0"未清空就继续输入会变成"09"），但保留"0."这类合法的小数中间态
    s = s.replace(/^0+(?=\d)/, '');
    const firstDot = s.indexOf('.');
    if (firstDot !== -1) {
        s = s.slice(0, firstDot + 1) + s.slice(firstDot + 1).replace(/\./g, '');
    }
    const dotIdx = s.indexOf('.');
    if (dotIdx !== -1 && s.length - dotIdx - 1 > 2) {
        s = s.slice(0, dotIdx + 3);
    }
    if (s !== '' && s !== '.' && parseFloat(s) > 99.99) {
        s = '99.99';
    }
    console.log('sanitizeInput', raw, '=>', s);
    return s;
}
// 后端返回/提交的都是小数比例（如 0.08 表示 8%），页面展示/编辑统一转换成百分数单位
function fractionToPercent(v: string): string {
    return roundTrim(parseFloat(v || '0') * 100, 2);
}
function percentToFraction(v: string): string {
    return roundTrim(parseFloat(v || '0') / 100, 4);
}
function toPercentGroups(groups: IRebateGroup[]): IRebateGroup[] {
    return groups.map(g => ({
        GroupName: g.GroupName,
        Items: g.Items.map(r => ({
            ...r,
            Value: fractionToPercent(r.Value),
            Min: fractionToPercent(r.Min),
            Max: fractionToPercent(r.Max)
        }))
    }));
}

onLoad(async () => {
    const editItem = uni.getStorageSync('coopRebatePromoEdit') as ICoopRebatePromoItem | '' | undefined;
    console.log(editItem)
    if (editItem && (editItem.Id || (editItem.Id === 0 && editItem.IsDefault == 1))) {
        form.Id = editItem.Id;
        form.Name = editItem.Name;
        form.isDefault = editItem.IsDefault === 1;
        rebates.value = toPercentGroups(editItem.Rebates);
    } else {
        const res = await coopRebatePromoListApi();

        const list = res.data.List;
        // 新增方案的 Min/Max 范围模板必须取"默认方案"（IsDefault===1），list[0] 不一定是默认方案，
        // 若拿到非默认方案会导致某些游戏的 Max 是该方案自身已被占用后的受限值（甚至为0）
        const defaultItem = list.find((p: ICoopRebatePromoItem) => p.IsDefault === 1) ?? list[0];
        form.Id = undefined;
        form.Name = '';
        form.isDefault = false;
        rebates.value = toPercentGroups(cloneGroupsAsTemplate(defaultItem?.Rebates ?? []));
    }
});

function stepChange(r: { Value: string; Min: string; Max: string }, dir: 1 | -1) {
    // r.Value/Min/Max 此时已是百分比单位，每次点击增减 1 个百分点
    const step = 0.01;
    const min = parseFloat(r.Min);
    const max = parseFloat(r.Max);
    let next = parseFloat(r.Value) + dir * step;
    if (next < min) next = min;
    if (next > max) next = max;

    r.Value = roundTrim(next, 2);
}

// 单项实时输入：打字过程中做安全的字符级 sanitize（去掉非法字符、限制两位小数、99.99 硬上限），
// 并且一旦数值超过 Max 就立即收敛为 Max——超过上限后无论再输入什么，数值只会更大，不存在"再输入几位就回到范围内"的可能，
// 所以可以放心在打字过程中实时处理；下限不做实时 clamp（可能还在继续输入多位数字，过早收敛会打断输入），
// 留到 onItemBlur 失焦时再做最终收敛。改的是 r.Value 本身（非 :key），不会导致 uni-app 内置 Input 组件重挂载丢焦点。
function onItemInput(r: { Code: string; Value: string; Min: string; Max: string }, e: any) {
    const raw = sanitizeInput(e.detail?.value ?? '');
    if (raw === '' || /\.$/.test(raw)) { r.Value = raw; return; }
    const v = parseFloat(raw);
    if (isNaN(v)) { r.Value = raw; return; }
    const max = parseFloat(r.Max);
    if (v > max) {
        const clamped = roundTrim(max, 2);
        // 若收敛值和当前 r.Value 相同，Vue 认为没有变化，不会重新触发 uni-app 内置 Input 组件里
        // 对 props.value 的防抖同步，导致原生输入框内残留的超录入字符（如"78""788"）得不到纠正。
        // 这里先清空强制产生一次真实变化，下一帧再赋回收敛值，确保显示层一定会被刷新。
        r.Value = '';
        nextTick(() => { r.Value = clamped; });
        return;
    }
    r.Value = raw;
}

// 单项失焦：此时才做最终的 Min/Max clamp + 四舍五入
function onItemBlur(r: { Value: string; Min: string; Max: string }) {
    let v = parseFloat(r.Value || '0');
    if (isNaN(v)) v = 0;
    const min = parseFloat(r.Min);
    const max = parseFloat(r.Max);
    if (v < min) v = min;
    else if (v > max) v = max;
    r.Value = roundTrim(v, 2);
}

// 批量编辑：把 val 同步覆盖到所有分组的所有单项（各自仍按自身 Min/Max 做防御性 clamp）
function applyBatchToAll(val: number) {
    rebates.value.forEach(g => g.Items.forEach(r => {
        const min = parseFloat(r.Min);
        const max = parseFloat(r.Max);
        let v = val;
        if (v < min) v = min;
        if (v > max) v = max;
        r.Value = roundTrim(v, 2);
    }));
}

function batchStepChange(dir: 1 | -1) {
    const step = 0.01;
    let next = parseFloat(batchValue.value) + dir * step;
    if (next < batchMin.value) next = batchMin.value;
    if (next > batchMax.value) next = batchMax.value;
    batchValue.value = roundTrim(next, 2);
    applyBatchToAll(parseFloat(batchValue.value));
}

// 批量编辑实时输入：打字过程中做安全的字符级 sanitize，一旦超过 batchMax 就立即收敛为 batchMax（原理同 onItemInput），
// 同步广播给所有单项（每项各自按自身 Min/Max 做二次防御性 clamp）；下限（batchMin）不做实时 clamp，
// 留到 onBatchBlur 失焦时再收敛，避免打字过程中多位数字的中间态被过早拉回下限。
function onBatchInput(e: any) {
    const raw = sanitizeInput(e.detail?.value ?? '');
    if (raw === '' || /\.$/.test(raw)) { batchValue.value = raw; return; }
    const v = parseFloat(raw);
    if (isNaN(v)) { batchValue.value = raw; return; }
    if (v > batchMax.value) {
        const clamped = roundTrim(batchMax.value, 2);
        // 同 onItemInput：钳制值和当前值相同的话 Vue 不会重新触发防抖同步，先清空再下一帧赋值强制刷新
        batchValue.value = '';
        nextTick(() => { batchValue.value = clamped; });
        applyBatchToAll(batchMax.value);
        return;
    }
    batchValue.value = raw;
    applyBatchToAll(v);
}

// 批量编辑失焦：此时才做最终的 [batchMin, batchMax] clamp，并重新广播一次确保收尾状态一致
function onBatchBlur() {
    let v = parseFloat(batchValue.value || '0');
    if (isNaN(v)) v = 0;
    if (v < batchMin.value) v = batchMin.value;
    else if (v > batchMax.value) v = batchMax.value;
    batchValue.value = roundTrim(v, 2);
    applyBatchToAll(v);
}

function onSave() {
    if (!form.isDefault && form.Name.trim() === '') {
        uni.showToast({ title: t('请输入方案名称'), icon: 'none' });
        return;
    }
    if (saving.value) return;
    saving.value = true;
    // 提交前把百分比单位还原成后端需要的小数比例（如 8% -> 0.08）
    const flatRebates = rebates.value.flatMap(g => g.Items.map(r => ({ Code: r.Code, Value: percentToFraction(r.Value) })));
    coopRebatePromoSaveApi({
        Id: form.Id,
        Name: form.Name,
        Rebates: flatRebates,
        IsDefault: form.isDefault ? 1 : 0,
    }).then((res) => {
        if (res.status.Code === 'ES_1000') {
            uni.showToast({ title: t('保存成功'), icon: 'success' });

        } else {
            uni.showToast({ title: res.status.Msg, icon: 'none' });
        }
    }).finally(() => {
        saving.value = false;
    });
}
</script>

<style lang="scss" scoped>
.name-input {
    width: 698rpx;
    height: 76rpx;
    border: 1px solid #9331f8;
    border-radius: 20rpx;
    padding: 0 20rpx;
    font-size: 26rpx;

    &[disabled] {
        background: #f6f7fa;
        color: #999;
    }
}

.rebate-row {
    border-bottom: 1px solid #f0f0f0;
}

.rebate-card {
    border-color: var(--theme-color, #772CE3);
}

.orange .border-\[\#772CE3\] {
    border-color: #fc5800 !important;
}

.rebate-info {
    flex-shrink: 0;
    margin-right: 20rpx;
    display: flex;
    flex-direction: row;
}

.stepper {
    position: relative;
    margin-left: auto;
    height: 44rpx;
    padding: 0 10rpx 0 44rpx;
    box-sizing: border-box;
    justify-content: center;
    background: url('@/static/venture/rebate_step_bg1.png') no-repeat;
    background-size: 100% 100%;

    .stepper-btn {
        position: absolute;
        top: 0;
        width: 44rpx;
        height: 44rpx;
        border-radius: 8rpx;
        background: transparent;
        color: var(--theme-color, #9830ec);

        &::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 16rpx;
            height: 4rpx;
            background: currentColor;
            border-radius: 2rpx;
            transform: translate(-50%, -50%);
        }

        &:first-of-type {
            left: 0;
        }

        &:last-of-type {
            position: relative;

            &::after {
                content: '';
                position: absolute;
                top: 50%;
                left: 50%;
                width: 4rpx;
                height: 16rpx;
                background: currentColor;
                border-radius: 2rpx;
                transform: translate(-50%, -50%);
            }
        }
    }

    .stepper-val-input {
        width: 60rpx;
        min-width: 90rpx;
        height: 44rpx;
        line-height: 44rpx;
        text-align: center;
        font-size: 26rpx;
        border: none;
        background: transparent;
        outline: none;
        padding: 0;
        box-sizing: border-box;
    }
}

// iOS 系统字体（PingFang SC）与 Android 端字体的字形垂直度量不同，同样的行高下 iOS 文字视觉上会偏下，
// 这里用 -webkit-touch-callout 做 CSS-only 的 iOS Safari/WKWebView 专属探测（Android Chrome 不支持该属性），
// 只对 iOS 做一个小的向上补偿，不影响 Android/H5 的现有表现。
@supports (-webkit-touch-callout: none) {
    .stepper-val-input {
        transform: translateY(-2rpx);
    }

    .range-tip {
        transform: translateY(-2rpx);
    }
}

:deep(.uni-input-input) {
    color: #292929 !important;
    font-size: 28rpx !important;
}

.save-bar {
    background: #fff;
    box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);

    .save-btn {
        width: 100%;
        padding: 20rpx 0;
        text-align: center;
        border-radius: 12rpx;
        font-size: 28rpx;
        background-image: linear-gradient(to top, #a954ed, #752be2, #ac2ef2);
        color: #fff;
    }
}

.orange .save-bar .save-btn {
    background-image: linear-gradient(to top, #fe7e03, #dd520a, #fd8301) !important;
}
</style>
