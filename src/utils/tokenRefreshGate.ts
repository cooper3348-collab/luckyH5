/** 同一会话只允许一个刷新请求；临时失败按5、10、20、40秒退避，最多连续尝试5次。 */
export function createTokenRefreshGate() {
  let key = '';
  let running: Promise<string> | undefined;
  let failures = 0;
  let nextAt = 0;
  return {
    isRunning() { return !!running; },
    run(identity: string, refresh: () => Promise<string>): Promise<string> {
      if (identity !== key) { key = identity; failures = 0; nextAt = 0; running = undefined; }
      if (running) return running;
      if (failures >= 5 || Date.now() < nextAt) return Promise.reject(new Error('登录续期暂不可用，请稍后重试；连续失败请重新登录'));
      const currentKey = key;
      const promise = Promise.resolve().then(refresh).then(token => {
        if (key === currentKey) { failures = 0; nextAt = 0; }
        return token;
      }, error => {
        if (key === currentKey) { failures++; nextAt = Date.now() + Math.min(60000, 5000 * 2 ** (failures - 1)); }
        throw error;
      }).finally(() => { if (running === promise) running = undefined; });
      running = promise;
      return promise;
    }
  };
}

/** HTTP、嵌入页和IM共用同一续期门控，不能各自独立重试。 */
export const userTokenRefreshGate = createTokenRefreshGate();
