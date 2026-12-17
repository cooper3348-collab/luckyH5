export function useDevice() {
    let isApp=false
    // #ifdef APP
    isApp=true
    // #endif
    return { isApp };
}

export function isIOSDevice() {
    const sys = uni.getSystemInfoSync()
    // 只认真实 iOS 设备
    return (
        sys.platform === 'ios'
    )
}

// 仅用于需要排除“Chrome 伪装成 iPhone”场景（如视频保存分享弹窗）的判断，不要用来替换上面通用的 isIOSDevice()。
// platform 在 H5 端本质上是从 UA 解析的，Chrome DevTools 设备模拟会把桌面 Chrome 的 UA 伪装成 iPhone，
// 导致 isIOSDevice() 误判。真机 iOS Safari 没有 window.chrome 对象，而任何 Chrome/Chromium 内核
// （即使伪装了 UA）都会有，借此排除“伪装成 iPhone 的 Chrome”。
export function isRealIOSSafari() {
    if (!isIOSDevice()) return false
    // #ifdef H5
    if (typeof window !== 'undefined' && (window as any).chrome) return false
    // #endif
    return true
}



