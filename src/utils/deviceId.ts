/**
 * 设备唯一标识 —— 只要一个函数：getDeviceId() 返回一个字符串，同一台设备拿到同一个值。
 *
 * 取值顺序（拿不到就往下走）：
 *   Android : ANDROID_ID（系统级，卸载重装不变）-> plus.device.uuid -> 本地生成并持久化
 *   iOS     : IDFV（系统级）-> plus.device.uuid -> 本地生成并持久化
 *   H5      : localStorage -> Cookie -> 本地生成并持久化
 *
 * 用法：
 *   import { getDeviceId } from '@/utils/deviceId'
 *   const deviceId = getDeviceId()   // 同步，任意时机都能调
 *
 * 说明：
 *   - 返回的是原始标识，不做 hash、不加前缀，后端直接当字符串存即可。
 *   - 第一次调用后结果会缓存在内存与本地存储里，后续调用零开销。
 *   - 所有原生读取都包了 try/catch，读不到就降级，不会抛错。
 */

const STORAGE_KEY = 'app-device-id'
const COOKIE_NAME = 'app_did'

// 内存缓存，避免重复走原生反射
let memo = ''

/** 过滤掉"非空但是无效"的常见值 */
function clean(value: unknown): string {
    if (value === null || value === undefined) return ''
    const s = String(value).trim()
    if (!s) return ''
    const invalid = [
        'unknown',
        'null',
        'undefined',
        '0',
        '00000000-0000-0000-0000-000000000000',
        '9774d56d682e549c' // 早期 Android 的默认 ANDROID_ID
    ]
    return invalid.indexOf(s.toLowerCase()) > -1 ? '' : s
}

function randomId(): string {
    // #ifdef H5
    try {
        const c = (window as any).crypto
        if (c && typeof c.randomUUID === 'function') return c.randomUUID()
    } catch (e) { /* noop */ }
    // #endif
    let s = ''
    for (let i = 0; i < 24; i++) s += Math.floor(Math.random() * 16).toString(16)
    return Date.now().toString(36) + '-' + s
}

function readStorage(): string {
    try {
        return clean(uni.getStorageSync(STORAGE_KEY))
    } catch (e) {
        return ''
    }
}

function writeStorage(id: string) {
    try {
        uni.setStorageSync(STORAGE_KEY, id)
    } catch (e) { /* noop */ }
}

function readCookie(): string {
    // #ifdef H5
    try {
        const m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE_NAME + '=([^;]*)'))
        return m ? clean(decodeURIComponent(m[1])) : ''
    } catch (e) {
        return ''
    }
    // #endif
    // #ifndef H5
    return ''
    // #endif
}

function writeCookie(id: string) {
    // #ifdef H5
    try {
        document.cookie = COOKIE_NAME + '=' + encodeURIComponent(id) + '; path=/; max-age=' + (60 * 60 * 24 * 730) + '; SameSite=Lax'
    } catch (e) { /* noop */ }
    // #endif
}

/** Android SSAID：Android 8+ 按「签名密钥+用户+设备」隔离，卸载重装不变 */
function readAndroidId(): string {
    // #ifdef APP-PLUS
    try {
        if (typeof plus === 'undefined' || !plus.android) return ''
        const main = plus.android.runtimeMainActivity()
        const Secure = plus.android.importClass('android.provider.Settings$Secure')
        return clean((Secure as any).getString(main.getContentResolver(), 'android_id'))
    } catch (e) {
        return ''
    }
    // #endif
    // #ifndef APP-PLUS
    return ''
    // #endif
}

/** iOS IDFV：卸载全部同厂商应用后会变，但没有插件的话这是最优的 */
function readIdfv(): string {
    // #ifdef APP-PLUS
    try {
        if (typeof plus === 'undefined' || !plus.ios) return ''
        const UIDevice = plus.ios.importClass('UIDevice')
        const device = (UIDevice as any).currentDevice()
        const vendor = plus.ios.invoke(device, 'identifierForVendor')
        if (!vendor) return ''
        return clean(plus.ios.invoke(vendor, 'UUIDString'))
    } catch (e) {
        return ''
    }
    // #endif
    // #ifndef APP-PLUS
    return ''
    // #endif
}

/** uni-app 框架生成的随机标识，存在本地 Storage，重装会变 */
function readPlusUuid(): string {
    // #ifdef APP-PLUS
    try {
        if (typeof plus === 'undefined' || !plus.device) return ''
        return clean(plus.device.uuid)
    } catch (e) {
        return ''
    }
    // #endif
    // #ifndef APP-PLUS
    return ''
    // #endif
}

/**
 * 获取设备唯一标识。
 * 同一台设备、同一个应用，正常情况下每次调用都返回同一个值。
 */
export function getDeviceId(): string {
    if (memo) return memo

    // #ifdef APP-PLUS
    try {
        const osName = String((plus.os && plus.os.name) || '').toLowerCase()
        // 1. 系统级标识（最优）
        const systemId = osName === 'android' ? readAndroidId() : osName === 'ios' ? readIdfv() : ''
        if (systemId) {
            memo = systemId
            writeStorage(systemId)
            return memo
        }
        // 2. 框架生成的标识
        const frameworkId = readPlusUuid()
        if (frameworkId) {
            memo = frameworkId
            writeStorage(frameworkId)
            return memo
        }
    } catch (e) { /* 继续降级 */ }
    // #endif

    // 3. 本地持久化（H5 走 localStorage + Cookie 双份）
    const stored = readStorage() || readCookie()
    if (stored) {
        memo = stored
        writeStorage(stored)
        writeCookie(stored)
        return memo
    }

    // 4. 都拿不到就生成一个并持久化
    const generated = randomId()
    memo = generated
    writeStorage(generated)
    writeCookie(generated)
    return memo
}
