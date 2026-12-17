// App 端动态 baseUrl 引导：
// - 启动时调用 /uapi/v1/domain/app_list 拉取域名候选列表
// - 按列表顺序串行 /uapi/v1/sys_config_list 健康检测
// - 取第一个健康域名替换 baseUrl，并写入本地缓存
// - 下次启动直接使用缓存域名（不阻塞），同时后台再拉一次刷新
// - 任意失败回退使用初始 baseUrl（ALL_Configs.baseURL），不阻断业务
// 仅在 App-PLUS 启用；H5 直接立即 resolve

// 通过独立的 state 模块解耦，不依赖 index.ts，避免循环依赖导致初始化顺序问题
import { setBaseUrlInternal, initialBaseUrl, initialBaseUrls, baseUrl as currentBaseUrl } from './baseUrlState';

export const UA = (() => {
    try {
        // #ifdef H5
        return "";
        // #endif
        // #ifndef H5
        if (import.meta.env.DEV) {
            return "";
        } else {
            return "VERYRICH";
        }
        // #endif
    } catch (error) {
        return "";
    }
})(); // 目标空由代理请求

const CACHE_KEY_BASE = 'app-base-url';
const CACHE_KEY_LIST = 'app-base-url-list';

const HEALTH_TIMEOUT = 3000;
const LIST_TIMEOUT = 5000;
interface DomainListResp {
    data?: any;
    status?: { Code?: string };
}

function rawRequest<T = any>(opts: UniApp.RequestOptions, timeout = 5000): Promise<T> {
    return new Promise((resolve, reject) => {
        let done = false;
        const task = uni.request({
            ...opts,
            success: (res) => {
                if (done) return;
                done = true;
                resolve(res as any);
            },
            fail: (err) => {
                if (done) return;
                done = true;
                reject(err);
            }
        });
        setTimeout(() => {
            if (done) return;
            done = true;
            try {
                (task as any)?.abort?.();
            } catch (e) { /* noop */
            }
            reject(new Error('timeout'));
        }, timeout);
    });
}

function joinUrl(base: string, path: string): string {
    return base.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '');
}

// 构造与 index.ts 中 request() 一致的请求头，避免服务器校验拒绝（如 ES_1003 域名无效）
function buildCommonHeaders(base: string): Record<string, string> {
    const header: Record<string, string> = {
        'content-type': 'application/json'
    };
    const safeOrigin = base && base.includes('http') ? base : 'https://3rd.lucky999.dev';
    header['x-custom-origin'] = safeOrigin;
    header['x-custom-referer'] = safeOrigin + '/';
    if (UA) header['UA'] = UA;
    try {
        const sys = uni.getSystemInfoSync();
        if (sys.platform === 'ios') header['x-platform-typ'] = 'IOS';
        else if (sys.platform === 'android') header['x-platform-typ'] = 'Android';
        else header['x-platform-typ'] = 'PC';
    } catch (e) { /* noop */
    }
    try {
        const lang = uni.getStorageSync('app-lang') || uni.getStorageSync('lang') || '';
        if (lang) header['lang'] = lang;
    } catch (e) { /* noop */
    }
    try {
        const token = uni.getStorageSync('app-token') || '';
        if (token) header['token'] = token;
    } catch (e) { /* noop */
    }
    return header;
}

async function fetchDomainList(base: string): Promise<string[]> {
    const res: any = await rawRequest({
        url: joinUrl(base, '/uapi/v1/domain/app_list'),
        method: 'POST',
        data: {},
        header: buildCommonHeaders(base)
    }, LIST_TIMEOUT);
    const body: DomainListResp = res?.data || {};
    const code = body?.status?.Code;
    if (code && code !== 'ES_1000') {
        throw new Error('domain list code: ' + code);
    }
    // 兼容多种返回结构：
    //   1) data: { DomainAs: ['host[/path]', ...] }   ← 当前后端
    //   2) data: [ { Domain: 'host[/path]' }, ... ]
    //   3) data: { List|list|Domains|domains: [string|{Domain}] }
    //   4) data: [string, ...]
    const d: any = body?.data;
    let rawList: any[] = [];
    if (Array.isArray(d)) {
        rawList = d;
    } else if (d && typeof d === 'object') {
        rawList = (d.DomainAs || d.domainAs || d.List || d.list || d.Domains || d.domains || []) as any[];
    }
    const arr = (Array.isArray(rawList) ? rawList : [])
        .map((item) => {
            const s = typeof item === 'string' ? item : String(item?.Domain || item?.domain || '');
            return normalizeDomain(s);
        })
        .filter(Boolean);

    return arr;
}

// 把后端返回的 "lucky999.io/uapi/v1/xxx" / "https://a.com" / "//a.com" 等
// 统一规整为协议 + host 的源（例如 "https://lucky999.io"）
function normalizeDomain(input: string): string {
    let s = (input || '').trim();
    if (!s) return '';
    // 去掉前导斜杠
    s = s.replace(/^\/+/, '');
    // 补全协议
    if (!/^https?:\/\//i.test(s)) {
        s = 'https://' + s;
    }
    // 截取协议 + host，丢弃路径
    const m = s.match(/^(https?:\/\/[^\/?#]+)/i);
    return m ? m[1] : '';
}

// 探测某个域名的可用性与延迟。timeout 默认 HEALTH_TIMEOUT。
// 失败/超时一律返回 ok=false；latency 为实际耗时（超时记为 timeout 上限）。
export async function probeDomain(base: string, timeout: number = HEALTH_TIMEOUT): Promise<{ ok: boolean; latency: number }> {
    const start = Date.now();
    try {
        const res: any = await rawRequest({
            url: joinUrl(base, '/uapi/v1/sys_config_list'),
            method: 'POST',
            data: { CodeAs: ['__health__'] },
            header: buildCommonHeaders(base)
        }, timeout);
        const latency = Date.now() - start;
        const status = res?.statusCode;
        const ok = typeof status === 'number' && status >= 200 && status < 400;
        return { ok, latency };
    } catch (e) {
        return { ok: false, latency: Date.now() - start };
    }
}

async function checkHealthy(base: string): Promise<boolean> {
    return (await probeDomain(base)).ok;
}

// 仅供 APP 端网络检测页使用：返回 bootstrap 缓存的候选域名列表（去重、规整）
export function getCachedDomainList(): string[] {
    const { list } = readCache();
    return Array.isArray(list) ? list.filter(Boolean) : [];
}

// 仅供 APP 端网络检测页使用：返回当前正在使用的 baseUrl（运行时实时值，ESM live binding）
export function getCurrentBaseUrl(): string {
    return currentBaseUrl || initialBaseUrl || '';
}

// 仅供 APP 端网络检测页使用：返回预留种子域名（不在 UI 暴露）
export function getSeedDomains(): string[] {
    return (initialBaseUrls && initialBaseUrls.length ? initialBaseUrls : [initialBaseUrl]).filter(Boolean);
}

// 仅供 APP 端网络检测页使用：手动切换到指定域名，并写入缓存（下次启动优先使用）
export function selectDomainManually(domain: string): void {
    if (!domain) return;
    setBaseUrlInternal(domain);
    writeCache(domain, []);
}

// 启动 / 刷新流程：先用本地预设拉列表；本地全部不通时再用远程预设兜底。
// fetchedAny 表示是否曾收到过任意接口响应（决定是否要弹"网络不可用"）。
async function fetchListLocalThenRemote(localSeeds: string[]): Promise<{ list: string[]; fetchedAny: boolean }> {
    const r1 = await fetchDomainListFromCandidates(localSeeds);
    if (r1.list.length) return { list: r1.list, fetchedAny: true };
    if (r1.fetched) {
        // 本地种子能通且接口有响应（只是返回空列表）→ 维持原逻辑，不动远程
        return { list: [], fetchedAny: true };
    }
    // 本地种子全部不可用：尝试远程预设
    let remote = getCachedRemoteSeedDomains();
    if (!remote.length) {
        try { remote = await fetchRemoteSeedDomains(); } catch (e) { remote = []; }
    }
    if (!remote.length) return { list: [], fetchedAny: false };
    // 排除已尝试过的本地种子
    const tried = new Set(localSeeds.map((s) => (s || '').replace(/\/+$/, '').toLowerCase()));
    const remoteOnly = remote.filter((s) => {
        const k = (s || '').replace(/\/+$/, '').toLowerCase();
        if (!k || tried.has(k)) return false;
        tried.add(k);
        return true;
    });
    if (!remoteOnly.length) return { list: [], fetchedAny: false };
    const r2 = await fetchDomainListFromCandidates(remoteOnly);
    return { list: r2.list, fetchedAny: r2.fetched };
}

// 远程预设域名拉取地址（多个镜像，依次尝试，第一个成功即返回）
const REMOTE_SEED_URLS: string[] = [
    'https://gitee.com/my16233996824/lucky6824/raw/main/domains.json',
];
const CACHE_KEY_REMOTE_SEED = 'app-remote-seed-list';

// 解析远程 JSON 响应为字符串数组：兼容 {domains:[...]} / [...]
function parseRemoteSeedResponse(raw: any): string[] {
    let data = raw;
    if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch (e) { data = null; }
    }
    const arr: any[] = Array.isArray(data?.domains) ? data.domains
        : Array.isArray(data) ? data
            : [];
    return arr.filter((x) => typeof x === 'string' && !!x);
}

// 仅供 APP 端使用：依次尝试 REMOTE_SEED_URLS，第一个成功且非空的胜出；失败回退本地缓存
// H5 端因 Gitee Raw 不带 CORS 头会被浏览器拦截；H5 直接跳过，仅返回缓存。
export async function fetchRemoteSeedDomains(): Promise<string[]> {
    // #ifdef H5
    return getCachedRemoteSeedDomains();
    // #endif
    // #ifndef H5
    for (const url of REMOTE_SEED_URLS) {
        if (!url) continue;
        try {
            const res: any = await rawRequest({ url, method: 'GET' }, 5000);
            const list = parseRemoteSeedResponse(res?.data);
            if (list.length) {
                try { uni.setStorageSync(CACHE_KEY_REMOTE_SEED, list); } catch (e) { /* noop */ }
                return list;
            }
        } catch (e) { /* 继续尝试下一个 */ }
    }
    // 全部失败：回退本地缓存
    try {
        const cached = uni.getStorageSync(CACHE_KEY_REMOTE_SEED);
        return Array.isArray(cached) ? cached.filter(Boolean) : [];
    } catch (err) {
        return [];
    }
    // #endif
}

// 同步读取上一次缓存的远程预设（用于无网情况下立即渲染）
export function getCachedRemoteSeedDomains(): string[] {
    try {
        const cached = uni.getStorageSync(CACHE_KEY_REMOTE_SEED);
        return Array.isArray(cached) ? cached.filter(Boolean) : [];
    } catch (e) {
        return [];
    }
}

// 仅供 APP 端网络检测页使用：基于种子重新拉一份最新候选列表，失败返回 []
// 顺序：本地预设 → 远程预设兜底
export async function refreshDomainList(): Promise<string[]> {
    const seeds = getSeedDomains();
    try {
        const r = await fetchListLocalThenRemote(seeds);
        return r.list || [];
    } catch (e) {
        return [];
    }
}

async function pickHealthy(list: string[]): Promise<string | null> {
    for (let i = 0; i < list.length; i++) {
        const ok = await checkHealthy(list[i]);
        if (ok) return list[i];
    }
    return null;
}

function readCache(): { base: string; list: string[] } {
    let base = '';
    let list: string[] = [];
    try {
        base = uni.getStorageSync(CACHE_KEY_BASE) || '';
    } catch (e) { /* noop */
    }
    try {
        list = uni.getStorageSync(CACHE_KEY_LIST) || [];
    } catch (e) { /* noop */
    }
    if (!Array.isArray(list)) list = [];
    return { base, list };
}

function writeCache(base: string, list: string[]) {
    try {
        if (base) uni.setStorageSync(CACHE_KEY_BASE, base);
    } catch (e) { /* noop */
    }
    try {
        if (list && list.length) uni.setStorageSync(CACHE_KEY_LIST, list);
    } catch (e) { /* noop */
    }
}

function clearCache() {
    try { uni.removeStorageSync(CACHE_KEY_BASE); } catch (e) { /* noop */ }
    try { uni.removeStorageSync(CACHE_KEY_LIST); } catch (e) { /* noop */ }
}

// 同一会话只弹一次，避免缓存失效路径与无缓存路径都触发时的重复弹窗
let networkUnavailableModalShown = false;
function showNetworkUnavailableModal(reason: string, triedSeeds: string[] = []) {
    if (networkUnavailableModalShown) return;
    networkUnavailableModalShown = true;

}

function isIOSPlatform(): boolean {
    try {
        return uni.getSystemInfoSync().platform === 'ios';
    } catch (e) {
        return false;
    }
}

function isFirstEverLaunch(): boolean {
    try {
        return !uni.getStorageSync('hasLoadedBefore');
    } catch (e) {
        return false;
    }
}

const WAIT_POLL_INTERVAL = 2000;
const MAX_WAIT_ATTEMPTS = 15; // 约30秒上限

// iOS 首次启动时系统网络权限相关延迟可能让请求短暂失败：不弹窗打扰用户，
// 靠网络状态变化监听 + 轮询静默重试，拿到健康域名前 App 已用 initialBaseUrl 正常运行。
function waitForNetworkAndRetryDomainResolve(seeds: string[], reason: string): void {
    let settled = false;
    let attempts = 0;
    const attempt = async () => {
        if (settled) return;
        attempts++;
        try {
            const r = await fetchListLocalThenRemote(seeds);
            if (r.list.length) {
                const healthy = await pickHealthy(r.list);
                if (healthy) {
                    settled = true;
                    setBaseUrlInternal(healthy);
                    writeCache(healthy, r.list);
                    console.log(`[bootstrap] waitForNetwork resolved reason=${reason} attempts=${attempts} healthy=${healthy}`);
                    return;
                }
            }
        } catch (e) { /* noop */ }
        if (settled) return;
        if (attempts >= MAX_WAIT_ATTEMPTS) {
            settled = true;
            console.log(`[bootstrap] waitForNetwork giveup reason=${reason} attempts=${attempts}`);
            showNetworkUnavailableModal(reason + '-afterWait', seeds);
            return;
        }
        setTimeout(attempt, WAIT_POLL_INTERVAL);
    };
    uni.onNetworkStatusChange((res) => {
        if (!settled && res.isConnected) attempt();
    });
    attempt();
}

async function refreshFromList(seedBase: string): Promise<void> {
    let list: string[] = [];
    try {
        list = await fetchDomainList(seedBase);
    } catch (e) {
        return;
    }
    if (!list.length) {
        // 接口返回空列表：清除缓存，下次启动重新走完整流程
        clearCache();
        return;
    }
    const healthy = await pickHealthy(list);
    if (healthy) {
        setBaseUrlInternal(healthy);
        writeCache(healthy, list);
    } else {
        // 列表都不健康：仅缓存列表，base 保留
        writeCache('', list);
    }
}

// 按顺序遍历多个初始域名拉取域名列表：每个候选先做健康检查，通过后才用其拉取列表；
// 第一个返回非空列表的胜出。
// 返回 { list, fetched }：fetched 表示是否真的拿到接口响应（用于决定空列表是否需要清缓存）
async function fetchDomainListFromCandidates(bases: string[]): Promise<{ list: string[]; fetched: boolean }> {
    let lastFetched = false;
    for (let i = 0; i < bases.length; i++) {
        const seed = bases[i];
        if (!seed) continue;
        // 先健康检查，失败则跳过该候选，避免在不可用域名上浪费一次较长超时的列表请求
        const ok = await checkHealthy(seed);
        if (!ok) continue;
        try {
            const list = await fetchDomainList(seed);
            lastFetched = true;
            if (list.length) {
                return { list, fetched: true };
            }
            // 接口成功但列表为空：以最后一次接口成功为准，继续尝试下一个候选
        } catch (e) {
            // 列表接口失败 → 尝试下一个候选
        }
    }
    return { list: [], fetched: lastFetched };
}

// 用 deferred 模式：模块加载时只创建待决 Promise，不立即触发任何逻辑（特别是 uni.showLoading），
// 等到 useConfig().init() 完成对 uni.showLoading 的 patch 之后，再由外部显式调用 runBootstrap()。
let resolveBootstrap: () => void = () => { /* noop, replaced below */ };
export const bootstrapPromise: Promise<void> = new Promise<void>((resolve) => {
    resolveBootstrap = resolve;
});

let bootstrapStarted = false;

export function runBootstrap(): Promise<void> {
    if (bootstrapStarted) return bootstrapPromise;
    bootstrapStarted = true;
    // #ifdef H5
    resolveBootstrap();
    return bootstrapPromise;
    // #endif
    // #ifndef H5
    runBootstrapH5();
    return bootstrapPromise;
    // #endif
}

function runBootstrapH5(): void {
    const resolve = resolveBootstrap;
    // 远程预设按需拉取：仅当本地预设全部不可用时才在 fetchListLocalThenRemote 内部触发
    (() => {
        const initial = initialBaseUrl;
        const initials = initialBaseUrls && initialBaseUrls.length ? initialBaseUrls : [initial];
        const { base: cachedBase, list: cachedList } = readCache();

        if (cachedBase) {
            // 有缓存：先用缓存域名做一次健康检测
            (async () => {
                uni.showLoading()
                const cachedOk = await checkHealthy(cachedBase);
                if (cachedOk) {
                    // 缓存可用：立即放行 + 后台拉取最新列表并刷新
                    setBaseUrlInternal(cachedBase);
                    resolve();
                    refreshFromList(cachedBase).catch(() => { /* noop */ });
                    uni.hideLoading()
                    return;
                }
                // 缓存域名已失效：阻塞走完整流程（优先用缓存列表，再退回初始域名拉取）
                try {
                    // 先在缓存列表里找健康域名（无需再请求列表接口）
                    if (cachedList && cachedList.length) {
                        const healthyInCache = await pickHealthy(cachedList);
                        if (healthyInCache) {
                            setBaseUrlInternal(healthyInCache);
                            writeCache(healthyInCache, cachedList);
                            resolve();
                            // 后台再拉一次最新列表
                            refreshFromList(healthyInCache).catch(() => { /* noop */ });
                            uni.hideLoading()
                            return;
                        }
                    }
                    // 缓存列表也都不健康：用初始域名（候选列表）重新拉列表
                    let list: string[] = [];
                    let listFetched = false;
                    try {
                        const r = await fetchListLocalThenRemote(initials);
                        list = r.list;
                        listFetched = r.fetchedAny;
                    } catch (e) {
                        list = cachedList || [];
                    }
                    if (list.length) {
                        const healthy = await pickHealthy(list);
                        if (healthy) {
                            setBaseUrlInternal(healthy);
                            writeCache(healthy, list);
                        } else {
                            writeCache('', list);
                        }
                    } else if (!listFetched) {
                        // 种子域名全部不可用且无可用缓存 → iOS首次启动可能是权限延迟，静默等待；否则提醒用户网络不可用
                        if (isIOSPlatform() && isFirstEverLaunch()) {
                            waitForNetworkAndRetryDomainResolve(initials, 'cachedInvalid-allSeedsFail');
                        } else {
                            showNetworkUnavailableModal('cachedInvalid-allSeedsFail', initials);
                        }
                    }
                    uni.hideLoading()
                } catch (e) {
                    // 全部失败：保留 initial
                } finally {
                    resolve();
                }
            })();
            return;
        }

        // mConfig.showLoading=true
        // 无缓存：阻塞等待
        (async () => {
            uni.showLoading()
            try {
                let list: string[] = [];
                let listFetched = false;
                try {
                    const r = await fetchListLocalThenRemote(initials);
                    list = r.list;
                    listFetched = r.fetchedAny;
                } catch (e) {
                    // 列表接口失败 → 尝试用历史缓存列表（极端兜底）
                    list = cachedList || [];
                }
                // mConfig.showLoading=false
                if (!list.length) {
                    // 接口成功但返回空列表 → 清缓存
                    if (listFetched) clearCache();
                    else {
                        // 种子全挂且无任何接口响应 → iOS首次启动可能是权限延迟，静默等待；否则提醒用户网络不可用
                        if (isIOSPlatform() && isFirstEverLaunch()) {
                            waitForNetworkAndRetryDomainResolve(initials, 'noCache-allSeedsFail');
                        } else {
                            showNetworkUnavailableModal('noCache-allSeedsFail', initials);
                        }
                    }
                    uni.hideLoading();
                    resolve();
                    return;
                }
                const healthy = await pickHealthy(list);
                if (healthy) {
                    setBaseUrlInternal(healthy);
                    writeCache(healthy, list);
                } else {
                    writeCache('', list);
                }
            } catch (e) {
                // 全部失败：保留 initial
            } finally {
                // mConfig.showLoading=false
                uni.hideLoading();
                resolve();
            }
        })();
    })();
}

