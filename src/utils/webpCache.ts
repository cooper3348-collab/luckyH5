/**
 * 前端把远程图片压成 WebP 并缓存（内存 + IndexedDB 持久化）。
 *
 * 能力边界（重要）：
 *  1. 首次访问**不能**减少下载量：必须先把原图（例如 250 KB）完整下载并解码才能压缩。
 *  2. 真正省带宽的是持久化：压缩结果写进 IndexedDB 并维护一份 URL 索引，
 *     于是**下次渲染前**就能同步判断"本地已有压缩版"，直接跳过那次原图请求。
 *     效果是第二次及以后访问，首页图片几乎不产生网络流量。
 *  3. 同源图片不需要 CORS 头，也不能设 crossOrigin；跨域图片必须带 anonymous，
 *     否则 canvas 被污染，toBlob 会抛 SecurityError。下面按 URL 的 origin 自动区分。
 *  4. 任何一步失败（跨域污染、解码失败、不支持 WebP、配额满）都回退原图，行为退化成改造前。
 */

// #ifdef H5
import localforage from 'localforage';
// #endif

// 原图 URL -> ObjectURL（内存缓存）
const cache = new Map<string, string>()
// 同一 URL 正在转换时复用同一个 Promise
const inflight = new Map<string, Promise<string | null>>()
// 同一 URL 正在从 IndexedDB 读取时复用同一个 Promise
const loadInflight = new Map<string, Promise<string | null>>()

const MAX_ENTRIES = 150
const MAX_CONCURRENT = 2

// 持久化索引：URL 列表存在 localStorage，可同步读取。
// 这是"渲染前就知道本地有没有压缩版、从而不发原图请求"的关键。
// v2：早期版本用 JPEG 兜底，会把封面透明圆角编码成黑色并持久化，旧数据一律作废。
const INDEX_KEY = 'umy_webp_index_v2'
const STORE_PREFIX = 'umy_webp_v2:'
const MAX_INDEX = 300

const persisted: Set<string> = (() => {
    // #ifdef H5
    try {
        const raw = uni.getStorageSync(INDEX_KEY)
        if (Array.isArray(raw)) return new Set(raw as string[])
    } catch (e) { /* noop */ }
    // #endif
    return new Set<string>()
})()

function saveIndex() {
    // #ifdef H5
    try { uni.setStorageSync(INDEX_KEY, Array.from(persisted)) } catch (e) { /* 配额满就算了 */ }
    // #endif
}

let running = 0
const queue: Array<() => void> = []

function pump() {
    while (running < MAX_CONCURRENT && queue.length > 0) {
        const task = queue.shift()
        if (!task) break
        running++
        task()
    }
}

function schedule(task: () => void) {
    queue.push(task)
    pump()
}

function release() {
    running = Math.max(0, running - 1)
    pump()
}

let webpSupport: boolean | null = null

/** 当前环境能否导出 WebP（部分老机型/老 WebView 不能） */
export function supportsWebp(): boolean {
    if (webpSupport !== null) return webpSupport
    try {
        const canvas = document.createElement('canvas')
        canvas.width = 1
        canvas.height = 1
        webpSupport = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0
    } catch (e) {
        webpSupport = false
    }
    return webpSupport
}

/** 已转换好的 ObjectURL（内存）；没有则 undefined */
export function getCachedWebp(url: string): string | undefined {
    return cache.get(url)
}

/** 本地是否已持久化过这张图的压缩版（同步，可在渲染前判断） */
export function hasPersistedWebp(url: string): boolean {
    return persisted.has(url)
}

function evictIfNeeded() {
    while (cache.size > MAX_ENTRIES) {
        const oldestKey = cache.keys().next().value as string | undefined
        if (!oldestKey) break
        const objectUrl = cache.get(oldestKey)
        cache.delete(oldestKey)
        if (objectUrl) {
            try { URL.revokeObjectURL(objectUrl) } catch (e) { /* noop */ }
        }
    }
}

/** 清空内存缓存并释放 ObjectURL（持久化数据保留，下次仍可秒开） */
export function disposeWebpCache() {
    cache.forEach((objectUrl) => {
        try { URL.revokeObjectURL(objectUrl) } catch (e) { /* noop */ }
    })
    cache.clear()
    inflight.clear()
    loadInflight.clear()
}

/** 彻底清空（含 IndexedDB 与索引），退出登录 / 换主题时可用 */
export async function clearPersistedWebp() {
    disposeWebpCache()
    // #ifdef H5
    try {
        const urls = Array.from(persisted)
        persisted.clear()
        saveIndex()
        await Promise.all(urls.map((u) => localforage.removeItem(STORE_PREFIX + u).catch(() => { /* noop */ })))
    } catch (e) { /* noop */ }
    // #endif
}

async function persistBlob(url: string, blob: Blob) {
    // #ifdef H5
    try {
        await localforage.setItem(STORE_PREFIX + url, { savedAt: Date.now(), blob })
        if (!persisted.has(url)) {
            persisted.add(url)
            if (persisted.size > MAX_INDEX) {
                // 简单淘汰：超出部分按插入顺序丢最早的几条
                const arr = Array.from(persisted)
                const drop = arr.slice(0, arr.length - MAX_INDEX)
                drop.forEach((u) => {
                    persisted.delete(u)
                    localforage.removeItem(STORE_PREFIX + u).catch(() => { /* noop */ })
                })
            }
            saveIndex()
        }
    } catch (e) { /* 配额满 / 隐私模式：放弃持久化，不影响本次显示 */ }
    // #endif
}

/**
 * 从 IndexedDB 取本地压缩版，返回 ObjectURL。
 * 没有记录 / 读取失败返回 null（调用方回退原图）。
 */
export function loadPersistedWebp(url: string): Promise<string | null> {
    const mem = cache.get(url)
    if (mem) return Promise.resolve(mem)
    const pending = loadInflight.get(url)
    if (pending) return pending

    const task = (async (): Promise<string | null> => {
        // #ifdef H5
        try {
            const record = await localforage.getItem(STORE_PREFIX + url) as any
            const blob = record && record.blob
            if (blob instanceof Blob && blob.size > 0) {
                const objectUrl = URL.createObjectURL(blob)
                cache.set(url, objectUrl)
                evictIfNeeded()
                return objectUrl
            }
            // 记录没了：从索引里摘掉，免得以后一直走"本地有"的错误分支
            if (persisted.delete(url)) saveIndex()
        } catch (e) { /* noop */ }
        // #endif
        return null
    })()

    loadInflight.set(url, task)
    task.then(() => loadInflight.delete(url), () => loadInflight.delete(url))
    return task
}

function loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image()
        try {
            // 跨域才设 anonymous；同源设了反而多一层校验
            const target = new URL(url, window.location.href)
            if (target.origin !== window.location.origin) {
                img.crossOrigin = 'anonymous'
            }
        } catch (e) { /* 解析失败按同源处理 */ }
        // @ts-ignore decoding 在部分 lib 定义里没有
        img.decoding = 'async'
        img.onload = () => resolve(img)
        img.onerror = () => reject(new Error('image load failed'))
        img.src = url
    })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
    return new Promise((resolve) => {
        try {
            canvas.toBlob((blob) => resolve(blob), type, quality)
        } catch (e) {
            // 画布被跨域图片污染时会抛 SecurityError
            resolve(null)
        }
    })
}

/**
 * 把图片转成 WebP、写入缓存（内存 + IndexedDB）并返回 ObjectURL。
 *
 * @param url     原图地址
 * @param boxW    实际渲染宽度（CSS px），内部按 2 倍计算目标尺寸
 * @param boxH    实际渲染高度（CSS px）
 * @param quality WebP 质量，默认 0.75
 * @returns ObjectURL；不需要转换 / 转换失败时返回 null（调用方继续用原图）
 */
export function toWebp(url: string, boxW: number, boxH: number, quality = 0.75): Promise<string | null> {
    const hit = cache.get(url)
    if (hit) return Promise.resolve(hit)
    const pending = inflight.get(url)
    if (pending) return pending

    const task = new Promise<string | null>((resolve) => {
        schedule(async () => {
            try {
                const img = await loadImage(url)
                const nw = img.naturalWidth || 0
                const nh = img.naturalHeight || 0
                if (!nw || !nh) {
                    resolve(null)
                    return
                }
                // 按实际渲染尺寸的 2 倍算目标，且绝不放大
                const maxW = Math.max(1, Math.round((boxW || nw) * 2))
                const maxH = Math.max(1, Math.round((boxH || nh) * 2))
                const scale = Math.min(1, maxW / nw, maxH / nh)
                const w = Math.max(1, Math.round(nw * scale))
                const h = Math.max(1, Math.round(nh * scale))
                const canvas = document.createElement('canvas')
                canvas.width = w
                canvas.height = h
                const ctx = canvas.getContext('2d')
                if (!ctx) {
                    resolve(null)
                    return
                }
                ctx.drawImage(img, 0, 0, w, h)

                let blob: Blob | null = null
                if (supportsWebp()) {
                    const webp = await canvasToBlob(canvas, 'image/webp', quality)
                    // 部分环境 toBlob 会"成功"但给出 png，这里按 type 再校验一次
                    if (webp && webp.type === 'image/webp') blob = webp
                }
                // 注意：这里**不能**用 JPEG 兜底。
                // 首页封面图是「白色圆角卡片 + 透明四角」的 PNG，JPEG 没有 alpha 通道，
                // 透明区域会被编码成纯黑，表现就是卡片四角出现黑色块（图本身几乎全透明时整张变黑）。
                // iOS 上 toBlob('image/webp') 不可用时会走到兜底分支，所以只在 iOS 复现。
                // 拿不到 WebP 就放弃转换，继续用原图（原图带 alpha，显示正常）。
                if (!blob) {
                    resolve(null)
                    return
                }

                const objectUrl = URL.createObjectURL(blob)
                cache.set(url, objectUrl)
                evictIfNeeded()
                // 持久化：下次打开页面时可直接用本地压缩版，跳过原图请求
                void persistBlob(url, blob)
                resolve(objectUrl)
            } catch (e) {
                resolve(null)
            } finally {
                release()
            }
        })
    })

    inflight.set(url, task)
    task.then(() => inflight.delete(url), () => inflight.delete(url))
    return task
}
