/**
 * APP 端图片本地文件缓存。
 *
 * 背景
 * ----
 * H5 端用的是 webpCache 那套「canvas 压缩 + IndexedDB 持久化」，但 blob: 地址在 APP 的 <image> 里
 * 不一定能渲染，所以 APP 端一直是关掉的 —— 结果就是每次冷启动图片都要重新下载。
 *
 * 这里改用最朴素也最可靠的办法：用 plus.downloader 把图片存成 **本地文件**，
 * 索引（url -> 本地路径）存在 uni storage 里，下次启动直接拿本地路径给 <image>，
 * 完全不产生网络请求。
 *
 * 策略
 * ----
 *   - 命中缓存：直接用本地路径，零网络开销
 *   - 未命中：**先照常显示网络图**（保证不出现空白），后台再存一份给下次用
 *     —— 代价是每张图首次查看会多下一次（约 250KB），换来之后每次都秒开
 *   - 容量上限 120 条 + 7 天有效期，超出按最久未用淘汰，并删除对应文件
 *   - 任何一步失败都静默降级：最多是没有缓存，绝不影响图片显示
 *
 * 只在 APP-PLUS 生效；其它平台这些函数是空实现。
 */

// #ifdef APP-PLUS
const INDEX_KEY = 'img-file-cache-v1'
const FILE_PREFIX = '_doc/imgcache_'
const MAX_ENTRIES = 120
const TTL = 7 * 24 * 60 * 60 * 1000
// #endif

interface CacheEntry {
    /** 可直接给 <image> 用的本地地址（file:// 或 _doc 路径） */
    path: string
    /** 缓存时间，用于过期与淘汰 */
    at: number
}

/** url -> entry。模块级内存副本，避免每次都读 storage */
let index: Record<string, CacheEntry> = (() => {
    // #ifdef APP-PLUS
    try {
        const raw = uni.getStorageSync(INDEX_KEY)
        if (raw && typeof raw === 'object') return raw as Record<string, CacheEntry>
    } catch (e) { /* noop */ }
    // #endif
    return {}
})()

// #ifdef APP-PLUS
function saveIndex() {
    try {
        uni.setStorageSync(INDEX_KEY, index)
    } catch (e) { /* 存储失败不影响使用 */ }
}

function hashUrl(url: string): string {
    let h = 0x811c9dc5
    for (let i = 0; i < url.length; i++) {
        h ^= url.charCodeAt(i)
        h = Math.imul(h, 0x01000193) >>> 0
    }
    return h.toString(16).padStart(8, '0')
}

function extOf(url: string): string {
    const clean = url.split('?')[0].split('#')[0]
    const m = clean.match(/\.(png|jpe?g|webp|gif)$/i)
    return m ? '.' + m[1].toLowerCase() : '.png'
}

/** 删除一个本地文件（失败也无所谓，索引已经不指向它了） */
function removeFile(path: string) {
    try {
        plus.io.resolveLocalFileSystemURL(
            path,
            (entry: any) => { try { entry.remove(() => { }, () => { }) } catch (e) { /* noop */ } },
            () => { /* 文件本来就不在 */ }
        )
    } catch (e) { /* noop */ }
}

/** 超出上限时按时间淘汰最旧的一批 */
function evictIfNeeded() {
    const keys = Object.keys(index)
    if (keys.length <= MAX_ENTRIES) return
    keys
        .sort((a, b) => (index[a].at || 0) - (index[b].at || 0))
        .slice(0, keys.length - MAX_ENTRIES)
        .forEach((key) => {
            removeFile(index[key].path)
            delete index[key]
        })
}

/** url 正在下载中的标记，避免同一张图并发下载多次 */
const downloading: Record<string, boolean> = {}
// #endif

/**
 * 取本地缓存的图片地址。
 * 没命中 / 已过期 / 非 APP 平台 都返回空串。
 */
export function getCachedImagePath(url: string): string {
    // #ifdef APP-PLUS
    if (!url) return ''
    const entry = index[url]
    if (!entry || !entry.path) return ''
    if (Date.now() - (entry.at || 0) > TTL) {
        // 过期：顺手清掉，下次重新下载
        removeFile(entry.path)
        delete index[url]
        saveIndex()
        return ''
    }
    return entry.path
    // #endif
    // #ifndef APP-PLUS
    return ''
    // #endif
}

/**
 * 把图片下载到本地并登记到索引（后台执行，不阻塞显示）。
 * @param url    远程图片地址
 * @param onDone 成功回调（可选），参数是本地地址
 */
export function cacheImageFile(url: string, onDone?: (localPath: string) => void) {
    // #ifdef APP-PLUS
    if (!url || !/^https?:\/\//i.test(url)) return
    if (index[url] || downloading[url]) return
    if (typeof plus === 'undefined' || !plus.downloader) return

    downloading[url] = true
    const filename = FILE_PREFIX + hashUrl(url) + extOf(url)

    try {
        const task = plus.downloader.createDownload(url, { filename }, (download: any, status: number) => {
            downloading[url] = false
            if (status !== 200 || !download || !download.filename) return

            plus.io.resolveLocalFileSystemURL(
                download.filename,
                (entry: any) => {
                    try {
                        const localPath = entry.toLocalURL()
                        index[url] = { path: localPath, at: Date.now() }
                        evictIfNeeded()
                        saveIndex()
                        if (onDone) onDone(localPath)
                    } catch (e) { /* noop */ }
                },
                () => { /* 解析失败就当作没缓存 */ }
            )
        })
        task.start()
    } catch (e) {
        downloading[url] = false
    }
    // #endif
}

/**
 * 删除某个 url 的缓存记录（本地文件不可用时调用，避免每次启动都拿坏文件重试）。
 */
export function removeCachedImage(url: string) {
    // #ifdef APP-PLUS
    const entry = index[url]
    if (!entry) return
    removeFile(entry.path)
    delete index[url]
    saveIndex()
    // #endif
}

/** 清空所有图片缓存（退出登录 / 排查问题时可用） */
export function clearImageCache() {
    // #ifdef APP-PLUS
    Object.keys(index).forEach((key) => removeFile(index[key].path))
    index = {}
    saveIndex()
    // #endif
}
