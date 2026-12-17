import {onUnmounted, ref} from 'vue'

/** pushMess 接口返回结构（按需扩展） */
export interface PushMessResponse {
    IsStop?: boolean
    [key: string]: any
}

/** pushMess 方法类型 */
export type PushMessFn = (params: { Typ: number }) => Promise<PushMessResponse>

export interface PushMessManagerOptions {
    interval?: number
}

export function usePushMessManager(
    pushMess: PushMessFn,
    options: PushMessManagerOptions = {}
) {
    const interval = options.interval ?? 10 * 1000
    const minInterval = 1000
    const mess=ref({
        Id:0,
    })
    const timers = new Map<number, ReturnType<typeof setTimeout>>()
    const running = new Set<number>()
    const lastRequestAt = new Map<number, number>()
    function getMess(){
        return mess.value
    }
    function closeMess(){
        mess.value={
            Id:0,
        }
    }
    const request = async (typ: number): Promise<void> => {
        if (!running.has(typ)) return

        // 节流：避免同一 Typ 在 minInterval 内重复请求
        const now = Date.now()
        const last = lastRequestAt.get(typ) ?? 0
        const wait = last + minInterval - now
        if (wait > 0) {
            const existed = timers.get(typ)
            if (existed) clearTimeout(existed)
            timers.set(typ, setTimeout(() => request(typ), wait))
            return
        }
        lastRequestAt.set(typ, now)

        try {
            const res = await pushMess({ Typ: typ })
            if(res.status.Code=='ES_1000'){
                if(res.data?.Mess.Id!=0){
                    mess.value=res.data?.Mess
                }

                // 接口返回 IsStop === true → 自动停止
                if (res.data?.IsStop === true) {
                    stop(typ)
                    return
                }
            }else{
                stop(typ)
            }
        } catch (err) {
            console.error(`[PushMess] Typ ${typ} 请求失败`, err)
        }

        timers.set(
            typ,
            setTimeout(() => request(typ), interval)
        )
    }

    const start = (typ: number | number[]): void => {
        const typs = Array.isArray(typ) ? typ : [typ]

        typs.forEach(t => {
            if (running.has(t)) return
            running.add(t)
            request(t)
        })
    }

    const stop = (typ: number | number[]): void => {
        const typs = Array.isArray(typ) ? typ : [typ]

        typs.forEach(t => {
            running.delete(t)
            lastRequestAt.delete(t)

            const timer = timers.get(t)
            if (timer) {
                clearTimeout(timer)
                timers.delete(t)
            }
        })
    }

    const stopAll = (): void => {
        running.clear()
        lastRequestAt.clear()
        timers.forEach(timer => clearTimeout(timer))
        timers.clear()
    }

    // 组件卸载自动清理
    onUnmounted(() => {
        stopAll()
    })

    return {
        start,
        stop,
        stopAll,
        getMess,
        closeMess
    }
}
