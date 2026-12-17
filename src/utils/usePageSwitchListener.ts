// composables/usePageSwitchListener.ts
import { onShow } from '@dcloudio/uni-app'

let lastRoute = ''
let watchTimer: ReturnType<typeof setInterval> | null = null

function getCurrentRoute(): string {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1]
  return current?.route || ''
}

function usePageSwitchListener(callback: (to: string, from: string) => void, interval = 300) {
  onShow(() => {
    lastRoute = getCurrentRoute()

    // 防止重复注册定时器
    if (watchTimer) return

    watchTimer = setInterval(() => {
      const currentRoute = getCurrentRoute()
      if (currentRoute && currentRoute !== lastRoute) {
        const from = lastRoute
        lastRoute = currentRoute
        callback(currentRoute, from)
      }
    }, interval)
  })
}

export default usePageSwitchListener
