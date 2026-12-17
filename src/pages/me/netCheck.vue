<script setup lang="ts">
// 网络线路拨测页（仅 APP 端使用）
// 入口在「我」页面通过条件编译隐藏；此页面内部再做一次平台守卫。
import { onMounted, ref } from 'vue'
import { t } from '@/i18n'
import {
    getCachedDomainList,
    refreshDomainList,
    probeDomain,
    getSeedDomains,
    getCurrentBaseUrl,
    fetchRemoteSeedDomains,
    getCachedRemoteSeedDomains,
    selectDomainManually
} from '@/api/axios/bootstrap'

type LineSource = 'dynamic' | 'localSeed' | 'remoteSeed'

interface LineRow {
    domain: string          // 真实域名（不在 UI 显示）
    label: string           // 脱敏后的展示名："线路 一" / "线路 11" 等
    status: 'idle' | 'testing' | 'ok' | 'fail'
    latency: number         // ms
    isSeed: boolean         // 是否为预留种子（含本地 + 远程）
    source: LineSource      // 域名来源类型
}

const lines = ref<LineRow[]>([])
const loadingList = ref(false)
const probingAll = ref(false)
const switching = ref(false)
const empty = ref(false)
const currentBase = ref('')
const currentLabel = ref('')
const userIp = ref('')
const remoteSeeds = ref<string[]>([])

// 获取用户公网出口 IP（多个公共接口依次回退，4s 超时）；仅用于复制诊断信息，不在 UI 显示
function fetchPublicIp(url: string, parser: (d: any) => string): Promise<string> {
    return new Promise((resolve) => {
        let done = false
        const timer = setTimeout(() => { if (!done) { done = true; resolve('') } }, 4000)
        uni.request({
            url,
            method: 'GET',
            timeout: 4000,
            success: (res: any) => {
                if (done) return
                done = true
                clearTimeout(timer)
                try { resolve((parser(res.data) || '').trim()) } catch (e) { resolve('') }
            },
            fail: () => { if (!done) { done = true; clearTimeout(timer); resolve('') } }
        })
    })
}

async function loadUserIp() {
    if (userIp.value) return
    const candidates: Array<() => Promise<string>> = [
        () => fetchPublicIp('https://api.ipify.org?format=json', (d) => (typeof d === 'string' ? JSON.parse(d).ip : d?.ip)),
        () => fetchPublicIp('https://api.ip.sb/jsonip', (d) => (typeof d === 'string' ? JSON.parse(d).ip : d?.ip)),
        () => fetchPublicIp('https://ipapi.co/json/', (d) => (typeof d === 'string' ? JSON.parse(d).ip : d?.ip))
    ]
    for (const fn of candidates) {
        const ip = await fn()
        if (ip) { userIp.value = ip; break }
    }
}

// 规整为可比较形式（去尾部 / 与小写）
function normSame(a: string, b: string): boolean {
    if (!a || !b) return false
    return a.replace(/\/+$/, '').toLowerCase() === b.replace(/\/+$/, '').toLowerCase()
}

// 将拉回的域名与预留种子合并去重：拉回的优先靠前，种子附在后面
// 合并三类来源：拉回的动态域名 + 本地预设种子 + 远程预设；不去重，按顺序追加
function mergeWithSeeds(domains: string[]): { domain: string; isSeed: boolean; source: LineSource }[] {
    const localSeeds = getSeedDomains()
    const out: { domain: string; isSeed: boolean; source: LineSource }[] = []
    domains.forEach((d) => { if (d) out.push({ domain: d, isSeed: false, source: 'dynamic' }) })
    localSeeds.forEach((s) => { if (s) out.push({ domain: s, isSeed: true, source: 'localSeed' }) })
    remoteSeeds.value.forEach((s) => { if (s) out.push({ domain: s, isSeed: true, source: 'remoteSeed' }) })
    return out
}

function refreshCurrentLabel() {
    const base = getCurrentBaseUrl()
    currentBase.value = base
    const idx = lines.value.findIndex((r) => normSame(r.domain, base))
    currentLabel.value = idx >= 0 ? lines.value[idx].label : ''
}

// // —— 平台守卫：H5 端不应进入此页 ——
// #ifdef H5
onMounted(() => {
    uni.showToast({ icon: 'none', title: t('当前平台无需检测'), duration: 1500 })
    setTimeout(() => { try { uni.navigateBack({ delta: 1 }) } catch (e) { /* noop */ } }, 800)
})
// #endif

// 中文数字（1-10），超出回退为阿拉伯数字
const CN_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
function buildLabel(idx: number): string {
    const tail = idx < CN_NUM.length ? CN_NUM[idx] : String(idx + 1)
    return t('线路') + ' ' + tail
}

function buildRows(domains: string[]): LineRow[] {
    const merged = mergeWithSeeds(domains)
    return merged.map((m, i) => ({
        domain: m.domain,
        label: buildLabel(i),
        status: 'idle',
        latency: 0,
        isSeed: m.isSeed,
        source: m.source
    }))
}

function statusText(row: LineRow): string {
    switch (row.status) {
        case 'ok':      return t('可用') + ' ' + row.latency + 'ms'
        case 'fail':    return t('不可用')
        case 'testing': return t('测试中…')
        default:        return t('待测试')
    }
}

function statusColor(status: LineRow['status']): string {
    switch (status) {
        case 'ok':      return 'text-[#16a34a]'
        case 'fail':    return 'text-[#dc2626]'
        case 'testing': return 'text-[#f59e0b]'
        default:        return 'text-[#7e88ad]'
    }
}

async function loadList(force = false) {
    // 先用本地缓存（动态 + 远程预设）立即渲染
    remoteSeeds.value = getCachedRemoteSeedDomains()
    const cached = getCachedDomainList()
    if ((cached.length || remoteSeeds.value.length) && !force) {
        lines.value = buildRows(cached)
        empty.value = false
        refreshCurrentLabel()
    }
    // 后台并发拉：动态列表 + 远程预设
    loadingList.value = true
    try {
        const [fresh, remote] = await Promise.all([
            refreshDomainList(),
            fetchRemoteSeedDomains()
        ])
        remoteSeeds.value = remote
        const useDomains = fresh.length ? fresh : cached
        if (useDomains.length || remoteSeeds.value.length) {
            lines.value = buildRows(useDomains)
            empty.value = false
        } else {
            empty.value = true
        }
        refreshCurrentLabel()
    } finally {
        loadingList.value = false
    }
}

async function probeOne(row: LineRow) {
    row.status = 'testing'
    row.latency = 0
    const r = await probeDomain(row.domain)
    row.status = r.ok ? 'ok' : 'fail'
    row.latency = r.latency
}

// 手动切换到指定线路：写入缓存并刷新“当前线路”展示
function applySwitch(row: LineRow) {
    selectDomainManually(row.domain)
    refreshCurrentLabel()
}

// 全部候选不可用时的兜底提示（与“一键拨测”全部失败时文案一致）
function showNetworkUnavailableModal() {
    uni.showModal({
        title: t('网络异常'),
        content: t('当前网络不可用，请更换网络'),
        showCancel: false,
        confirmText: t('确定')
    })
}

// 手动选中的线路不可用时，自动按列表顺序切到下一个可用线路
async function autoPickAvailable(excludeDomain: string) {
    const candidates = lines.value.filter((r) => !normSame(r.domain, excludeDomain) && r.status !== 'fail')
    let target = candidates.find((r) => r.status === 'ok')
    if (!target) {
        for (const r of candidates) {
            if (r.status !== 'ok') {
                await probeOne(r)
            }
            if (r.status === 'ok') {
                target = r
                break
            }
        }
    }
    if (target) {
        applySwitch(target)
        uni.showToast({ icon: 'none', title: t('已自动切换到') + ' ' + target.label })
    } else {
        showNetworkUnavailableModal()
    }
}

// 点击整行手动选用该线路：不可用/测试中/切换互斥期间不可选，已是当前线路则忽略
async function selectLine(row: LineRow) {
    if (switching.value || probingAll.value) return
    if (row.status === 'fail' || row.status === 'testing') return
    if (normSame(row.domain, currentBase.value)) return
    switching.value = true
    try {
        if (row.status !== 'ok') {
            await probeOne(row)
        }
        if (row.status === 'ok') {
            applySwitch(row)
            uni.showToast({ icon: 'none', title: t('已切换到') + ' ' + row.label })
            return
        }
        uni.showToast({ icon: 'none', title: t('该线路不可用，正在自动切换') })
        await autoPickAvailable(row.domain)
    } finally {
        switching.value = false
    }
}

async function probeAll() {
    if (probingAll.value) return
    if (!lines.value.length) return
    probingAll.value = true
    try {
        // 全部线路（含合并进来的种子）并发拨测
        await Promise.all(lines.value.map((r) => probeOne(r)))
        // 仅“种子”全部 fail 时，才提示全网不可用
        const seedRows = lines.value.filter((r) => r.isSeed)
        const seedAllFail = seedRows.length > 0 && seedRows.every((r) => r.status === 'fail')
        if (seedAllFail) {
            showNetworkUnavailableModal()
        }
    } finally {
        probingAll.value = false
    }
}

function copyDiagnose() {
    if (!lines.value.length) return
    const header: string[] = []
    header.push('IP: ' + (userIp.value || '-'))
    if (currentLabel.value) header.push(t('当前线路') + ': ' + currentLabel.value)
    const body = lines.value
        .map((r) => {
            const st =
                r.status === 'ok' ? 'OK' :
                r.status === 'fail' ? 'FAIL' :
                r.status === 'testing' ? 'TESTING' : 'IDLE'
            const tail = (r.status === 'ok' || r.status === 'fail') ? ' (' + r.latency + 'ms)' : ''
            const tag =
                r.source === 'remoteSeed' ? ' [REMOTE]' :
                r.source === 'localSeed' ? ' [SEED]' : ' [DYN]'
            return r.label + tag + ': ' + st + tail
        })
        .join('\n')
    const txt = header.join('\n') + '\n' + body
    uni.setClipboardData({
        data: txt,
        success: () => {
            uni.showToast({ icon: 'none', title: t('已复制') })
        }
    })
}

onMounted(async () => {
    // #ifndef H5
    loadUserIp()
    await loadList().catch(() => {})
    const pages = getCurrentPages()
    const options = (pages[pages.length - 1] as any)?.options || {}
    if (options.auto === '1') probeAll()
    // #endif
})
</script>

<template>
    <view class="f-col">
        <view class="f-col p-[26rpx] fz-14">
            <!-- 当前线路提示 -->
            <view class="f-row f-a-c j-s-e mb-[16rpx] p-[20rpx] bg-[#eef6ff] rounded-[10rpx]">
                <view class="text-[#424653] fz-13">{{ $t('当前线路') }}：</view>
                <view class="flex-1"></view>
                <view v-if="currentLabel" class="text-[#1d4ed8] fz-13 font-[600]">{{ currentLabel }}</view>
                <view v-else class="text-[#7e88ad] fz-12">{{ $t('未知') }}</view>
            </view>

            <!-- 顶部说明 -->
            <view class="text-[#7e88ad] fz-12 mb-[20rpx] leading-[1.6]">
                {{ $t('如遇打开白屏或加载失败，可在此处检测各线路的连通情况，并将结果反馈给客服。') }}
            </view>

            <!-- 操作栏 -->
            <view class="f-row f-a-c j-s-e mb-[20rpx]">
                <nut-button
                    type="primary"
                    size="small"
                    :loading="probingAll"
                    :disabled="!lines.length || probingAll || switching"
                    @tap="probeAll"
                >
                    {{ probingAll ? $t('拨测中') : $t('一键拨测') }}
                </nut-button>
                <view class="w-[20rpx]"></view>
                <nut-button
                    type="default"
                    size="small"
                    :disabled="probingAll || switching"
                    @tap="loadList(true)"
                >
                    {{ $t('刷新线路') }}
                </nut-button>
                <view class="flex-1"></view>
                <nut-button
                    type="default"
                    size="small"
                    plain
                    :disabled="!lines.length"
                    @tap="copyDiagnose"
                >
                    {{ $t('复制诊断信息') }}
                </nut-button>
            </view>

            <!-- 列表 -->
            <view v-if="lines.length" class="bg-[white] rounded-[12rpx] overflow-hidden">
                <view
                    v-for="(row, index) in lines"
                    :key="index"
                    class="f-row f-a-c j-s-e p-[30rpx]"
                    :class="[
                        index !== lines.length - 1 ? 'border-b-1 border-[#e1e1e178]' : '',
                        row.source === 'localSeed' ? 'bg-[#FFFBF3]' : '',
                        row.source === 'remoteSeed' ? 'bg-[#F5F0FF]' : '',
                        row.status === 'fail' ? 'opacity-50' : ''
                    ]"
                    @tap="selectLine(row)"
                >
                    <view class="flex-1 f-col">
                        <view class="f-row f-a-c">
                            <view class="text-[#424653] font-[600]">{{ row.label }}</view>
                            <view
                                v-if="row.source === 'remoteSeed'"
                                class="ml-[10rpx] px-[10rpx] py-[2rpx] rounded-[6rpx] bg-[#F3E8FF] text-[#7C3AED] fz-10 border-1 border-[#DDD0FB]"
                            >{{ $t('远程') }}</view>
                            <view
                                v-else-if="row.source === 'localSeed'"
                                class="ml-[10rpx] px-[10rpx] py-[2rpx] rounded-[6rpx] bg-[#FFF1E0] text-[#B25C00] fz-10 border-1 border-[#FFD9A8]"
                            >{{ $t('预设') }}</view>
                            <view
                                v-else
                                class="ml-[10rpx] px-[10rpx] py-[2rpx] rounded-[6rpx] bg-[#E6F4EA] text-[#1B7A3E] fz-10 border-1 border-[#BFE4CB]"
                            >{{ $t('动态') }}</view>
                            <view
                                v-if="normSame(row.domain, currentBase)"
                                class="ml-[10rpx] px-[10rpx] py-[2rpx] rounded-[6rpx] bg-[#1d4ed8] text-[white] fz-10"
                            >{{ $t('使用中') }}</view>
                        </view>
                        <view class="fz-12 mt-[6rpx]" :class="statusColor(row.status)">
                            {{ statusText(row) }}
                        </view>
                    </view>
                    <nut-button
                        size="mini"
                        type="default"
                        plain
                        :disabled="row.status === 'testing' || probingAll || switching"
                        @tap.stop="probeOne(row)"
                    >
                        {{ row.status === 'testing' ? $t('测试中') : $t('重测') }}
                    </nut-button>
                </view>
            </view>

            <!-- 空状态 -->
            <view v-else class="f-col f-a-c f-cc py-[80rpx] text-[#7e88ad] fz-13">
                <view v-if="loadingList">{{ $t('正在获取线路…') }}</view>
                <view v-else-if="empty">{{ $t('暂无可用线路配置') }}</view>
                <view v-else>{{ $t('正在获取线路…') }}</view>
            </view>
        </view>
    </view>
</template>

<style lang="scss" scoped>
.orange .text-\[\#7e88ad\] {
  color: #fc5800 !important;
}
</style>
