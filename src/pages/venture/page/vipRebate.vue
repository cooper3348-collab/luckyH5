<template>
    <view class="f-col   pb-[calc(160rpx+var(--umy-nav-bottom))]">
        <view class="px-[26rpx] pt-[24rpx">
            <view class="tab-switch">
                <view class="tab-switch-item" :class="{ active: activeTab === 'lottery' }" @tap="activeTab = 'lottery'">
                    {{ $t('28游戏') }}
                </view>
                <view class="tab-switch-item" :class="{ active: activeTab === 'game' }" @tap="activeTab = 'game'">
                    {{ $t('三方游戏') }}
                </view>
            </view>
        </view>

        <view class="f-row j-s-e px-[26rpx] pt-[36rpx] pb-[16rpx] fz-13 text-[#999]">
            <view>{{ $t('给下级的提成(%)') }}</view>
            <view>{{ $t('我的剩余提成(%)') }}</view>
        </view>

        <view v-if="rows.length" class="px-[26rpx]">
            <view class="rebate-item">
                <view class="fz-14 text-[#333] rebate-label">{{ $t('批量编辑') }}</view>
                <view class="f-row f-a-c stepper">
                    <view class="stepper-btn" @tap="batchStepChange(-1)"></view>
                    <input class="stepper-val-input" type="digit" maxlength="6" :value="batchValue"
                        @input="onBatchInput" @blur="onBatchBlur" />
                    <view class="stepper-btn" @tap="batchStepChange(1)"></view>
                </view>
                <view class="fz-11 text-[#999] rebate-remain">{{ $t('配置范围') }}:{{ batchMin }}~{{ batchMax }}%</view>
            </view>
        </view>

        <view class="px-[26rpx]">
            <view v-for="row in rows" :key="row.name" class="rebate-item">
                <view class="f-col">
                    <view class="fz-14 text-[#333] rebate-label">{{ row.label }}</view>
                    <view class="fz-11 text-[#999]">{{ $t('配置范围') }}:{{ row.min }}~{{ row.max }}%</view>
                </view>
                <view class="f-row f-a-c stepper">
                    <view class="stepper-btn" @tap="stepChange(row, -1)"></view>
                    <input class="stepper-val-input" type="digit" maxlength="6" :value="row.value"
                        @input="onItemInput(row, $event)" @blur="onItemBlur(row)" />
                    <view class="stepper-btn" @tap="stepChange(row, 1)"></view>
                </view>
                <view class="fz-14 text-[#999] rebate-remain">{{ row.remain }}%</view>
            </view>
        </view>

        <view class="px-[26rpx] mt-[30rpx] fz-11 text-[#999]" style="line-height: 1.6;">
            <view>{{ $t('说明：') }}</view>
            <view>{{ $t('1、分配该下级会员的提成比例点数，将以会员返水形式返给会员（不影响赔率）；') }}</view>
            <view>{{ $t('2、我的提成按"我的剩余提成比例"计算。') }}</view>
        </view>

        <view class="p-f b0 l0 w-[100%] px-[26rpx] pt-[20rpx] save-bar pb-[calc(20rpx+var(--umy-nav-bottom))]">
            <view class="save-btn" @tap="onSave">{{ $t('保存') }}</view>
        </view>
    </view>
</template>

<script setup lang="ts">
defineOptions({ name: 'VipRebate' })
import { t } from '@/i18n';
import { computed, inject, nextTick, onMounted, reactive, ref, watch, type Ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { coopRebateUserSubApi, coopRebateUserSubSaveApi, type ICoopRebateUserSubSaveReq, type IRebateNameItem } from '@/api/venture';

const navCode = inject<Ref<string>>('navCode')!;
const headTitle = inject<Ref<string>>('headTitle')!;

const Uid = ref(0);
const activeTab = ref<'lottery' | 'game'>('game');
const saving = ref(false);

// 查询接口返回的中文 Name -> 保存接口需要的字段 Code（保存接口 /v2/coop_rebate_user_sub_save 用的是英文字段名，
// 跟查询接口 /v2/coop_rebate_user_sub 返回的 {Name,Rebate} 数组名称不是同一套，需要这张表做转换）
const NAME_TO_CODE: Record<string, keyof ICoopRebateUserSubSaveReq> = {
    真人: 'Live',
    捕鱼: 'Fish',
    体育: 'Sport',
    电子: 'Slot',
    电竞: 'Esport',
    棋牌: 'Chess',
    赛马: 'Race',
    自营彩票: 'SelfLottery',
    '28游戏-1.8倍场': 'Lottery18',
    '28游戏-1.88倍场': 'Lottery188',
    '28游戏-2.0倍场': 'Lottery20',
    '28游戏-2.7倍场': 'Lottery27',
    '28游戏-2.8倍场': 'Lottery28',
    '28游戏-3.2倍场': 'Lottery32'
};

interface Row {
    /** 后端原始 Name，保存时用于查 NAME_TO_CODE */
    name: string;
    /** 展示用名称（28游戏组去掉“28游戏-”前缀，缩短显示） */
    label: string;
    value: string;
    remain: string;
    min: number;
    max: number;
}
const gameRows = reactive<Row[]>([]);
const lotteryRows = reactive<Row[]>([]);
const rows = computed(() => (activeTab.value === 'game' ? gameRows : lotteryRows));
// 批量编辑：统一设置当前 tab 下所有行比例的工具型控件，不反映/继承任何行当前值
const batchValue = ref('0');
const batchMax = computed(() => {
    const arr = rows.value;
    console.log(arr)
    return arr.length ? Math.min(...arr.map(r => r.max)) : 0;
});
// 批量设置的值必须同时满足当前 tab 下所有行的下限，否则广播后会被单行自身的 min 二次收敛，
// 与批量设置的值不一致，所以下限取所有行 min 中的最大值（与 batchMax 取所有行 max 中的最小值对称）
const batchMin = computed(() => {
    const arr = rows.value;
    return arr.length ? Math.max(...arr.map(r => r.min)) : 0;
});
watch(activeTab, () => {
    batchValue.value = '0';
});

// 四舍五入并去除浮点误差尾数
function roundTrim(n: number, decimals = 2): string {
    const factor = Math.pow(10, decimals);
    return (Math.round(n * factor) / factor).toString();
}

// list：GameList / Lottery28List（给下级的提成，按顺序展示）
// remainList：RemainGameList / RemainLottery28List，每一项都是一条独立的“我的剩余提成”记录，
// 与 list 按 Name 一对一匹配（两个数组长度相同，但不依赖顺序/长度关系，完全按 Name 匹配，
// 避免假设“前半段重复+后半段才是剩余”这种不存在的双倍长度结构）
function buildRows(list: IRebateNameItem[], remainList: IRebateNameItem[]): Row[] {
    const remainMap = new Map<string, string>();
    remainList.forEach((item) => remainMap.set(item.Name, item.Rebate));

    return list.map((item) => {
        const value = parseFloat(item.Rebate || '0');
        const remain = parseFloat(remainMap.get(item.Name) || '0');

        return {
            name: item.Name,
            label: item.Name.replace(/^28游戏-/, ''),
            value: roundTrim(value, 2),
            remain: roundTrim(remain, 2),
            min: parseFloat(item.MinRebate || '0'),
            max: parseFloat(item.MaxRebate || '0')
        };
    });
}

function getData() {
    if (!Uid.value) return;
    coopRebateUserSubApi({ Uid: Uid.value }).then((res: any) => {
        const data = res.data;
        if (!data) return;
        gameRows.splice(0, gameRows.length, ...buildRows(data.GameList || [], data.RemainGameList || []));
        lotteryRows.splice(0, lotteryRows.length, ...buildRows(data.Lottery28List || [], data.RemainLottery28List || []));
        batchValue.value = '0';
    });
}

function stepChange(row: Row, dir: 1 | -1) {
    const step = 0.01;
    let next = parseFloat(row.value) + dir * step;
    if (next < row.min) next = row.min;
    if (next > row.max) next = row.max;
    row.value = roundTrim(next, 2);
}

// 单项实时输入：打字过程中做安全的字符级 sanitize，一旦数值超过 row.max 就立即收敛为 row.max
// （超过上限后无论再输入什么，数值只会更大，不存在“再输入几位就回到范围内”的可能，可放心实时处理）；
// 下限（row.min）不做实时 clamp（可能还在继续输入多位数字，过早收敛会打断输入），留到 onItemBlur 失焦
// 时再做最终收敛。改的是 row.value 本身（非 :key），不会导致 uni-app 内置 Input 组件重挂载丢焦点。
function onItemInput(row: Row, e: any) {
    const raw = sanitizeInput(e.detail?.value ?? '');
    if (raw === '' || /\.$/.test(raw)) { row.value = raw; return; }
    const v = parseFloat(raw);
    if (isNaN(v)) { row.value = raw; return; }
    if (v > row.max) {
        const clamped = roundTrim(row.max, 2);
        // 若收敛值和当前 row.value 相同，Vue 认为没有变化，不会重新触发 uni-app 内置 Input 组件里
        // 对 props.value 的防抖同步，导致原生输入框内残留的超录入字符（如"78""788"）得不到纠正。
        // 这里先清空强制产生一次真实变化，下一帧再赋回收敛值，确保显示层一定会被刷新。
        row.value = '';
        nextTick(() => { row.value = clamped; });
        return;
    }
    row.value = raw;
}

// 单项失焦：此时才做最终的 [row.min, row.max] clamp + 四舍五入
function onItemBlur(row: Row) {
    let v = parseFloat(row.value || '0');
    if (isNaN(v)) v = 0;
    if (v < row.min) v = row.min;
    else if (v > row.max) v = row.max;
    row.value = roundTrim(v, 2);
}

// 批量编辑：把 val 同步覆盖到当前 tab 下的所有行（各自仍按自身 min~max 做防御性 clamp）
function applyBatchToAll(val: number) {
    rows.value.forEach(row => {
        let v = val;
        if (v < row.min) v = row.min;
        if (v > row.max) v = row.max;
        row.value = roundTrim(v, 2);
    });
}

function batchStepChange(dir: 1 | -1) {
    const step = 0.01;
    let next = parseFloat(batchValue.value) + dir * step;
    if (next < batchMin.value) next = batchMin.value;
    if (next > batchMax.value) next = batchMax.value;
    batchValue.value = roundTrim(next, 2);
    applyBatchToAll(parseFloat(batchValue.value));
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
    return s;
}

// 批量编辑实时输入：打字过程中做安全的字符级 sanitize，一旦超过 batchMax 就立即收敛为 batchMax（原理同 onItemInput），
// 同步广播给所有行（每行各自按自身 min~max 做二次防御性 clamp）；下限（batchMin）不做实时 clamp，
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
    if (saving.value) return;
    saving.value = true;
    const isLottery = activeTab.value === 'lottery';
    const fields: Partial<ICoopRebateUserSubSaveReq> = {};
    rows.value.forEach((r) => {
        const code = NAME_TO_CODE[r.name];
        if (code) fields[code] = r.value as any;
    });
    // 彩票(Lottery) 就是自营彩票(SelfLottery)，保存时两个字段同步提交同一个值
    if (fields.SelfLottery !== undefined) {
        fields.Lottery = fields.SelfLottery;
    }
    coopRebateUserSubSaveApi({ Uid: Uid.value, IsLottery: isLottery, ...fields })
        .then((res: any) => {
            if (res.status?.Code === 'ES_1000') {
                uni.showToast({ title: t('保存成功'), icon: 'success' });

            } else {
                uni.showToast({ title: res.status?.Msg || t('保存失败'), icon: 'none' });
            }
        })
        .finally(() => {
            saving.value = false;
        });
}

onMounted(() => {
    Uid.value = uni.getStorageSync('vipRebate')?.Uid || 0;
    getData();
});
onShow(() => {
    getData();
});
</script>

<style lang="scss" scoped>
.tab-switch {
    display: flex;
    background: #fff;
    border: 2rpx solid var(--theme-color, #fc5800);
    border-radius: 60rpx;
    overflow: hidden;
    height: 68rpx;
}

.tab-switch-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    color: var(--theme-color, #fc5800);

    &.active {
        background: var(--theme-color, #fc5800);
        color: #fff;
    }
}

.rebate-item {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    border-bottom: 1px solid #f0f0f0;
    padding: 20rpx 0;
}

.rebate-label {
    text-align: left;
}

.rebate-remain {
    text-align: right;
}

.stepper {
    position: relative;
    justify-content: center;
    margin-right: 60rpx;
    height: 44rpx;
    padding: 0 44rpx;
    box-sizing: border-box;
    background: url('@/static/venture/rebate_step_bg.png') no-repeat;
    background-size: 100% 100%;

    .stepper-btn {
        position: absolute;
        top: 0;
        width: 44rpx;
        height: 44rpx;
        background: transparent;
        color: var(--theme-color, #fc5800);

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
            right: 0;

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
        width: 120rpx;
        text-align: center;
        font-size: 26rpx;
        border: none;
        margin: 0 10rpx;
        padding: 6rpx 0;
        background: transparent;
        outline: none;
    }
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
        background: var(--theme-color, #fc5800);
        color: #fff;
    }
}
</style>
