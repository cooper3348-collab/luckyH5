// iOS 首次启动时，系统"允许使用无线数据"弹窗展示期间发出的那次请求可能变成
// 僵尸请求（永不 resolve/reject），导致轮询卡死在第一次尝试、再也不会发起新请求。
// 本模块用独立 watchdog + 世代号放弃旧请求、发起全新尝试来解决这个问题。
import { ref } from 'vue';
import { useConfig, useUser } from '@/store';
import { netLog } from '@/utils/netDebugLog';

const POLL_WATCHDOG_MS = 5000;
const POLL_MAX_ATTEMPTS = 20;
const POLL_INTERVAL_MS = 1000;
// 与轮询循环状态完全解耦的最终兜底时长（2分钟），覆盖循环因未知异常提前死亡的情况
const ABSOLUTE_FALLBACK_MS = 120000;

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function useAppNetworkReady() {
  const mConfig = useConfig();
  const mUser = useUser();
  const hasNetWorkPerMission = ref(true);

  // 每轮轮询递增，用于识别/丢弃已放弃轮次里迟迟才回调的僵尸请求结果
  let pollGeneration = 0;
  let polling = false;

  const getData = () => {
    netLog('getData:call');
    mConfig.init();
    mConfig.apiSys('LOGO_CONFIG').then(() => {
      netLog('getData:apiSys:success');
      uni.setStorageSync('hasLoadedBefore', '1');
      hasNetWorkPerMission.value = true;
    }).catch((e) => {
      netLog('getData:apiSys:error', e?.message || e);
    });
    mUser.apiWallet().then(() => {
      netLog('getData:apiWallet:success');
      // 其他逻辑
    }).catch((e) => {
      netLog('getData:apiWallet:error', e?.message || e);
    });
  };

  // 用独立定时器与 apiSys 请求赛跑，不等待可能永不回调的僵尸请求
  const attemptOnce = (generation: number): Promise<boolean> => {
    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        netLog('attemptOnce:watchdogTimeout', { generation });
        resolve(false);
      }, POLL_WATCHDOG_MS);
      mConfig.apiSys('LOGO_CONFIG').then(() => {
        if (settled || generation !== pollGeneration) {
          netLog('attemptOnce:tooLateOrStale', { generation, settled, pollGeneration });
          return;
        }
        settled = true;
        clearTimeout(timer);
        const ok = !!mConfig.getSys('LOGO_CONFIG');
        netLog('attemptOnce:apiSys:resolved', { generation, ok });
        resolve(ok);
      }).catch((e) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        netLog('attemptOnce:apiSys:rejected', { generation, msg: e?.message || e });
        resolve(false);
      });
    });
  };

  const startPolling = async () => {
    if (polling) {
      netLog('startPolling:skip-already-polling', { pollGeneration });
      return;
    }
    polling = true;
    const generation = ++pollGeneration;
    netLog('startPolling:enter', { generation });

    // 不随 try/finally 清理：哪怕下面循环因未预见的异常提前中断，这个独立计时器
    // 到点后仍会检查状态并强制切换，不依赖循环自身是否还活着。
    setTimeout(() => {
      if (generation !== pollGeneration || hasNetWorkPerMission.value) {
        netLog('absoluteFallback:skip', { generation, pollGeneration, has: hasNetWorkPerMission.value });
        return;
      }
      netLog('absoluteFallback:fire', { generation });
      hasNetWorkPerMission.value = true;
      getData();
    }, ABSOLUTE_FALLBACK_MS);

    try {
      for (let attempt = 0; attempt < POLL_MAX_ATTEMPTS; attempt++) {
        if (generation !== pollGeneration || hasNetWorkPerMission.value) {
          netLog('startPolling:loopAbort', { generation, attempt, pollGeneration, has: hasNetWorkPerMission.value });
          return;
        }
        const ok = await attemptOnce(generation);
        if (generation !== pollGeneration) {
          netLog('startPolling:staleAfterAttempt', { generation, attempt, pollGeneration });
          return;
        }
        if (ok) {
          netLog('startPolling:success', { generation, attempt });
          hasNetWorkPerMission.value = true;
          getData();
          return;
        }
        hasNetWorkPerMission.value = false;
        await delay(POLL_INTERVAL_MS);
      }
      // 轮询封顶仍未成功：强制放行展示内容，避免永久卡在默认视图
      netLog('startPolling:exhausted', { generation });
      if (generation === pollGeneration && !hasNetWorkPerMission.value) {
        hasNetWorkPerMission.value = true;
        getData();
      }
    } catch (err: any) {
      // 循环体内任何未预见的异常都不能让状态永久卡死，统一按失败兜底处理
      netLog('startPolling:exception', { generation, msg: err?.message || err, stack: err?.stack });
      if (generation === pollGeneration && !hasNetWorkPerMission.value) {
        hasNetWorkPerMission.value = true;
        getData();
      }
    } finally {
      netLog('startPolling:finally', { generation, has: hasNetWorkPerMission.value });
      polling = false;
    }
  };

  // 次要防御：前台恢复/网络状态变化时调用，放弃旧轮询并发起全新尝试
  const retryNow = () => {
    netLog('retryNow', { has: hasNetWorkPerMission.value, polling, pollGeneration });
    if (hasNetWorkPerMission.value) {
      getData();
      return;
    }
    pollGeneration++;
    polling = false;
    startPolling();
  };

  return { hasNetWorkPerMission, getData, startPolling, retryNow };
}
