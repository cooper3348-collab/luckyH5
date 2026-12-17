import {lotteryBetList, lotteryBetState, lotteryListOdd, lotteryPeriod, lotteryState} from '@/api/lottery';
import { t } from '@/i18n';
import gsap from 'gsap';
import { reactive, toRef, type Ref } from 'vue';
import {useUser, useLotteryData} from "@/store";

export function formatSeconds(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const pad = (n: number) => (n > 9 ? n : '0' + n);
  return { h, m, s, strTime: `${pad(h)}:${pad(m)}:${pad(s)}`, seconds };
}

function parseHmsToSeconds(hms?: string): number | null {
  if (!hms) return null;
  const parts = hms.split(':').map((x) => parseInt(x, 10));
  if (parts.length !== 3 || parts.some((x) => isNaN(x))) return null;
  const [h, m, s] = parts;
  return h * 3600 + m * 60 + s;
}

// 休盘时间（RestStart/RestEnd，HH:mm:ss）由后端按固定业务时区（北京时间 UTC+8）下发，
// 跟设备系统时区无关。下面统一改用固定偏移量 + getUTC*/Date.UTC 计算"业务时区当天第几秒/当天0点"，
// 不再使用 new Date().getHours() 等本地时区方法，避免设备改时区后休盘窗口判断错位。
const BUSINESS_TZ_OFFSET_MIN = 8 * 60; // UTC+8（北京时间），如后端实际下发的不是北京时间需调整此值

// 把 nowMs 换算成"业务时区（UTC+8）下当天第几秒"与"业务时区当天0点对应的绝对ms"，
// 全程只用 getUTC*/Date.UTC，不依赖 Date 的本地时区解读方法，从而不受设备系统时区设置影响。
function toBusinessTime(nowMs: number) {
  const bizMs = nowMs + BUSINESS_TZ_OFFSET_MIN * 60000;
  const biz = new Date(bizMs);
  const nowSec = biz.getUTCHours() * 3600 + biz.getUTCMinutes() * 60 + biz.getUTCSeconds();
  const dayStart = Date.UTC(biz.getUTCFullYear(), biz.getUTCMonth(), biz.getUTCDate()) - BUSINESS_TZ_OFFSET_MIN * 60000;
  return { nowSec, dayStart };
}

/**
 * 判断 nowMs（已用 ServerTime 修正过的当前时间戳）是否落在 [restStart, restEnd) 这个每日时间窗内。
 * restEnd < restStart 时按跨零点的环绕区间处理。按固定业务时区（UTC+8）计算，不依赖设备本地时区。
 */
export function isWithinRestWindow(restStart?: string, restEnd?: string, nowMs: number = Date.now()): boolean {
  const startSec = parseHmsToSeconds(restStart);
  const endSec = parseHmsToSeconds(restEnd);
  if (startSec === null || endSec === null || startSec === endSec) return false;
  const { nowSec } = toBusinessTime(nowMs);
  if (startSec < endSec) {
    return nowSec >= startSec && nowSec < endSec;
  }
  // 跨零点：例如 23:00:00-01:00:00
  return nowSec >= startSec || nowSec < endSec;
}

// 计算距离下一次休盘窗口边界（进入或离开）还有多少毫秒，找不到有效边界时返回 null
function msUntilNextRestBoundary(restStart?: string, restEnd?: string, nowMs: number = Date.now()): number | null {
  const startSec = parseHmsToSeconds(restStart);
  const endSec = parseHmsToSeconds(restEnd);
  if (startSec === null || endSec === null || startSec === endSec) return null;
  const { dayStart } = toBusinessTime(nowMs);
  const candidates = [startSec, endSec, startSec + 86400, endSec + 86400]
    .map((sec) => dayStart + sec * 1000)
    .filter((t) => t > nowMs);
  if (!candidates.length) return null;
  return Math.min(...candidates) - nowMs;
}

interface DTime {
  h: number;
  m: number;
  s: number;
  strTime: string;
  seconds: number;
  offT: number;
  offStrTime: string;
  endDate: number;
  ends: number;
}

interface UmyOLotteryBetState extends OLotteryBetState {
  offTime: number;
  LotteryCode: string;
  PlayCode: string;
}

export function animeTime(
  loop: () => Promise<{ Stage: number; CountDown: number }>,
  showAnime: (date: number) => void,
  results: (state: OLotteryBetState, end?: boolean) => void,
  CountDown: Ref<DTime>
) {
  const gsapTim: {
    lp?: gsap.core.Timeline;
    lt?: gsap.core.Timeline;
  } = {
    lp: gsap.timeline(),
    lt: gsap.timeline()
  };
  let nextTime = 0;
  gsapTim.lp!.data = { loopNum: 0, offset: 0, showResults: true };

  function loopAnime() {
    if (!gsapTim.lt) {
      return; // 已经结束了
    }
    gsapTim.lt.clear();
    gsapTim.lt.timeScale(1);
    gsapTim.lt.to({}, { duration: 1 }).call(() => {
      startAnime();
    });
  }

  function nextAnime(data: UmyOLotteryBetState) {
    if (!gsapTim.lp) {
      return; // 已经结束了
    }
    gsapTim.lp.clear();
    //销毁秒循环
    gsapTim.lt?.clear();
    gsapTim.lp.data = { loopNum: 0, offset: 0 };
    gsapTim.lp.timeScale(1);
    const state = { value: 0, bool: true, endbool: true };
    gsapTim.lp
      .to(state, {
        duration: data.CountDown,
        value: data.CountDown,
        ease: 'none',
        onUpdate: () => {
          const time = Math.floor(Math.max(0, (CountDown.value.endDate - Date.now()) / 1000));
          // const timeOff = formatSeconds(time - data.CloseDuration);
          // CountDown.value = {
          //   ...formatSeconds(time),
          //   offT: data.CloseDuration,
          //   offStrTime: timeOff.strTime,
          //   endDate: CountDown.value.endDate
          // };
          // const bool = data.PlayCode == 'ELE_FAMILY' ? time <= 0 && state.bool : time <= data.CloseDuration && state.bool;

          if (time <= data.CloseDuration && state.bool) {
            state.bool = false;
            //显示动画
            gsapTim.lp!.data.showResults = false;
            showAnime(data.CloseDuration);
            // startAnime();
          }

          if (time <= 0 && state.endbool) {
            startAnime();
            state.endbool = false;
            nextTime = Date.now();
          }
        }
      })
      .call(() => {
        if (state.endbool) {
          startAnime();
          state.endbool = false;
          nextTime = Date.now();
        }
      });
  }

  function startAnime() {
    if (!gsapTim.lp) {
      return;
    }
    gsapTim.lp.data.loopNum++;
    if (gsapTim.lp.data.loopNum % 2 == 0) {
      gsapTim.lp.data.offset = Math.floor(gsapTim.lp.data.loopNum / 2);
    }
    loop().then((rew) => {
      const dataR = rew as UmyOLotteryBetState;
      if (!gsapTim.lp) {
        return;
      }
      if (rew.Stage == 1) {
        results(dataR, true);
        return;
      }
      if (rew.Stage == 2 && dataR.LastNum.length >= 1 && dataR.LastNum[0] != '') {
        gsapTim.lp!.data.showResults = true;
        results(dataR);
      }
      if (rew.Stage != 2 || dataR.LastNum?.[0] == '') {
        if (gsapTim.lp!.data.showResults) {
          gsapTim.lp!.data.showResults = false;
          showAnime(dataR.CloseDuration);
        }
        CountDown.value.endDate = Date.now() + Math.max(0, dataR.CountDown - (dataR.offTime || 0.5)) * 1000;
        loopAnime();
      } else if (rew.Stage == 2) {
        // 获取到了下一次时间
        CountDown.value.endDate = Date.now() + Math.max(0, dataR.CountDown - (dataR.offTime || 0.5)) * 1000;
        nextAnime(dataR);
        const mUser=useUser()
        mUser.apiWallet().then()
      } else {
        uni.showModal({
          title: t('请求异常'),
          content: t('获取当前游戏状态异常！'),
          showCancel: true,
          confirmText: t('重试'),
          cancelText: t('退出游戏'),
          success(result) {
            if (result.confirm) startAnime();
            else uni.navigateBack();
          }
        });
      }
    });
  }

  function removeAnime() {
    console.log('动画清除');
    gsapTim.lp?.clear(true);
    gsapTim.lp?.kill();
    gsapTim.lt?.clear(true);
    gsapTim.lt?.kill(); // 清除引用，让垃圾回收更快
    delete gsapTim.lp;
    delete gsapTim.lt;
  }

  function pauseAnime() {
    //暂停
    gsapTim.lp?.pause();
    gsapTim.lt?.pause();
  }

  function playAnime() {
    //继续
    gsapTim.lp?.play();
    gsapTim.lt?.play();
  }

  return {
    loopAnime,
    removeAnime,
    // pauseAnime, //用不上
    // playAnime,
    startAnime
  };
}

export interface StateLoopData {
  state: OLotteryBetState;
  CountDown: DTime;
  palyData: OLotteryListOdd[];
  palyPalySub: OLotteryListOdd['PalySubType']['0'];
  Loading: boolean;
  Page: { Idx: number; Size: number };
  PeriodData: {
    Total: number;
    BsBorder: number;
    SumBsBorder: number;
    Periods: OLotteryPeriod[];
  };
  oddList: {
    loading: boolean;
  };
  maintain: boolean;
  maintainText: string;
  resting: boolean;
  restStart: string;
  restEnd: string;
}

export function gameAnime(
  Typ: string,
  Code: string,
  Mul: string,
  open: (date: number) => void,
  results: (state: OLotteryBetState, closed?: boolean) => void,
  oddCall?: (arr: OLotteryListOdd[]) => void,
  onMaintain?: (info: OLotteryMaintain | undefined, text: string) => void
) {
  const stateLoop = reactive({
    state: {} as OLotteryBetState,
    CountDown: { h: 0, m: 0, s: 0, strTime: '00:00:00', seconds: 0, endDate: 0 } as DTime,
    palyData: [] as Array<OLotteryListOdd>,
    palyPalySub: {} as OLotteryListOdd['PalySubType']['0'],
    Loading: false,
    Page: { Idx: 1, Size: 30 },
    PeriodData: {
      Total: 0,
      BsBorder: 0,
      SumBsBorder: 0,
      Periods: [] as OLotteryPeriod[]
    },
    oddList: {
      loading: false
    },
    maintain: false,
    maintainText: '',
    resting: false,
    restStart: '',
    restEnd: ''
  });

  let restBoundaryTimer: ReturnType<typeof setTimeout> | null = null;

  function clearRestBoundaryTimer() {
    if (restBoundaryTimer) {
      clearTimeout(restBoundaryTimer);
      restBoundaryTimer = null;
    }
  }

  // 依据服务端时间修正后的当前时刻，精确调度下一次休盘窗口边界翻转，不必等下一次轮询
  function scheduleRestBoundary(restStart: string, restEnd: string, clockOffset: number) {
    clearRestBoundaryTimer();
    const delay = msUntilNextRestBoundary(restStart, restEnd, Date.now() + clockOffset);
    if (delay === null) return;
    restBoundaryTimer = setTimeout(() => {
      stateLoop.resting = isWithinRestWindow(restStart, restEnd, Date.now() + clockOffset);
      scheduleRestBoundary(restStart, restEnd, clockOffset);
    }, delay + 200); // 加200ms余量，避免临界抖动
  }

  async function getListOdd() {
    if (stateLoop.oddList.loading) return;
    stateLoop.oddList.loading = true;
    const listOdd = await lotteryListOdd(Typ, Code);
    if (listOdd.status.Code == 'ES_1000') {
      stateLoop.palyData = listOdd.data;
      stateLoop.palyPalySub = stateLoop.palyData?.[0]?.['PalySubType']?.[0];
      oddCall?.(listOdd.data);
    }
    stateLoop.oddList.loading = false;
  }

  async function getPeriod(idx = 1) {
    if (stateLoop.Loading) {
      return;
    }
    stateLoop.Loading = true;
    stateLoop.Page.Idx = idx;
    const res = await lotteryPeriod({
      Page: stateLoop.Page,
      TypeCode: Typ,
      LotteryCode: Code
    });
    if (res.status.Code == 'ES_1000') {
      if (idx === 1) {
        stateLoop.PeriodData = res.data;
      } else {
        stateLoop.PeriodData.Periods.push(...(res.data.Periods || []));
      }
    }
    stateLoop.Loading = false;
  }

  let removeAnimeRef: (() => void) | null = null;

  async function loop() {
    try {
      let offtime = Date.now();
      const betState = await lotteryBetState({ LotteryCode: Code, PlayCode: Typ,LiveMul:Mul });
      const offTime = (Date.now() - offtime - 500) / 1000;
      if (betState.status.Code == 'ES_1000') {
        stateLoop.state = betState.data;

        const { ServerTime, RestStart, RestEnd } = betState.data;
        const clockOffset = ServerTime ? ServerTime * 1000 - Date.now() : 0;
        if (RestStart && RestEnd) {
          stateLoop.restStart = RestStart;
          stateLoop.restEnd = RestEnd;
          stateLoop.resting = isWithinRestWindow(RestStart, RestEnd, Date.now() + clockOffset);
          scheduleRestBoundary(RestStart, RestEnd, clockOffset);
        } else {
          clearRestBoundaryTimer();
          stateLoop.resting = false;
        }

        return { ...stateLoop.state, offTime, LotteryCode: Code, PlayCode: Typ };
      }
      // 彩种维护中：停止轮询，刷新维护列表，通知业务层
      if (betState.status?.Code === 'ES_1004') {
        const mLot = useLotteryData();
        const txtFromApi = betState.status?.Msg || '';
        stateLoop.maintain = true;
        stateLoop.maintainText = txtFromApi;
        mLot.apiLotteryMaintain(true).then(() => {
          const info = mLot.getMaintainByLotteryCode(Code);
          const finalText = info?.Text || txtFromApi;
          stateLoop.maintainText = finalText;
          onMaintain?.(info, finalText);
        });
        removeAnimeRef?.();
        return {
          CountDown: 0,
          CloseDuration: 0,
          Stage: -2,
          offTime: 0,
          LotteryCode: Code,
          PlayCode: Typ
        };
      }
    } catch (error) {}
    return {
      CountDown: 0,
      CloseDuration: 0,
      Stage: -1,
      offTime: 0,
      LotteryCode: Code,
      PlayCode: Typ
    };
  }
  const CountDown = toRef(stateLoop, 'CountDown');
  const oddList = toRef(stateLoop, 'palyData');
  const { loopAnime, removeAnime: removeAnimeCore, startAnime } = animeTime(loop, open, results, CountDown);
  function removeAnime() {
    clearRestBoundaryTimer();
    removeAnimeCore();
  }
  removeAnimeRef = removeAnime;

  // onShow(() => {
  //   startAnime();
  //   getPeriod(1);
  // });

  // onMounted(getListOdd);

  // onUnmounted(() => {
  //   removeAnime();
  // });

  function updateSize(size: number) {
    stateLoop.Page.Size = size;
    getPeriod(1);
  }

  function init() {
    getListOdd();
    startAnime();
    getPeriod(1);
  }

  init();

  return {
    loopAnime,
    startAnime,
    updateSize,
    removeAnime,
    stateLoop,
    getPeriod,
    oddList,
    loop,
    nextPeriod: () => getPeriod(stateLoop.Page.Idx + 1)
  };
}
