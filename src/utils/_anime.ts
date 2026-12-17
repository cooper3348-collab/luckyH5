import { lotteryBetState, lotteryListOdd, lotteryPeriod } from '@/api/lottery';
import { t } from '@/i18n';
import gsap, { Power0 } from 'gsap';
import { onMounted, onUnmounted, reactive, toRef, type Ref } from 'vue';

function formatSeconds(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const pad = (n: number) => (n > 9 ? n : '0' + n);
  return { h, m, s, strTime: `${pad(h)}:${pad(m)}:${pad(s)}`, seconds };
}

interface DTime {
  h: number;
  m: number;
  s: number;
  strTime: string;
  seconds: number;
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
}

export function animeTime(
  loop: () => Promise<{ Stage: number; CountDown: number }>,
  showAnime: (date: number) => void,
  results: (state: OLotteryBetState) => void,
  CountDown: Ref<DTime>,
  timeScale = 5
) {
  const lp = gsap.timeline();
  lp.data = { loopNum: 0, offset: 0 };

  function loopAnime() {
    lp.clear();
    lp.timeScale(Math.max(1, timeScale - lp.data.offset));
    lp.to({}, { duration: timeScale }).call(() => {
      startAnime();
    });
  }

  function nextAnime(data: OLotteryBetState) {
    lp.clear();
    lp.data = { loopNum: 0, offset: 0 };
    lp.timeScale(1);
    const state = { value: 0, bool: true };
    lp.to(state, {
      duration: data.CountDown,
      value: data.CountDown,
      ease: Power0.easeNone,
      onStart() {
        results(data); //执行一次结果跳出
      },
      onUpdate: () => {
        const time = Math.ceil(data.CountDown - state.value);
        CountDown.value = formatSeconds(time);
        if (time <= data.CloseDuration && state.bool) {
          state.bool = false;
          showAnime(data.CloseDuration);
        }
      }
    }).call(() => {
      startAnime();
    });
  }

  function startAnime() {
    lp.data.loopNum++;
    if (lp.data.loopNum % 2 == 0) {
      lp.data.offset = Math.floor(lp.data.loopNum / 2);
    }
    loop().then((rew) => {
      if (rew.Stage != 2) {
        showAnime(0);
        loopAnime();
      } else if (rew.Stage > -1) nextAnime(rew as OLotteryBetState);
      else {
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
    lp.kill();
  }

  function pauseAnime() {
    //暂停
    lp.pause();
  }

  function playAnime() {
    //继续
    lp.play();
  }

  return {
    loopAnime,
    removeAnime,
    // pauseAnime, //用不上
    // playAnime,
    startAnime
  };
}

export function gameAnime(
  Typ: string,
  Code: string,
  size: number,
  open: (date: number) => void,
  results: (state: OLotteryBetState) => void,
  oddCall?: (arr: OLotteryListOdd[]) => void
) {
  const stateLoop = reactive<StateLoopData>({
    state: {} as OLotteryBetState,
    CountDown: { h: 0, m: 0, s: 0, strTime: '00:00:00', seconds: 0 } as DTime,
    palyData: [] as Array<OLotteryListOdd>,
    palyPalySub: {} as OLotteryListOdd['PalySubType']['0'],
    Loading: false,
    Page: { Idx: 1, Size: size },
    PeriodData: {
      Total: 0,
      BsBorder: 0,
      SumBsBorder: 0,
      Periods: [] as OLotteryPeriod[]
    }
  });

  async function getListOdd() {
    const listOdd = await lotteryListOdd(Typ, Code);
    if (listOdd.status.Code == 'ES_1000') {
      stateLoop.palyData = listOdd.data;
      stateLoop.palyPalySub = stateLoop.palyData?.[0]?.['PalySubType']?.[0];
      console.log(stateLoop.palyPalySub, 'paly-paly-sub');
      oddCall?.(listOdd.data);
    }
  }

  function updateSize(size: number) {
    stateLoop.Page.Size = size;
    getPeriod(1);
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

  async function loop() {
    try {
      const betState = await lotteryBetState({ LotteryCode: Code, PlayCode: Typ });
      if (betState.status.Code == 'ES_1000') {
        stateLoop.state = betState.data;
        return stateLoop.state;
      }
    } catch (error) {}
    return {
      CountDown: 0,
      CloseDuration: 0,
      Stage: -1
    };
  }
  const CountDown = toRef(stateLoop, 'CountDown');
  const oddList = toRef(stateLoop, 'palyData');
  const { loopAnime, removeAnime, startAnime } = animeTime(loop, open, results, CountDown);

  onMounted(() => {
    startAnime();
    getPeriod(1);
    getListOdd();
  });
  onUnmounted(() => {
    removeAnime();
  });

  function betFun(gameCode: string) {
    console.log(gameCode);
  }

  return {
    // loopAnime,
    // startAnime,
    removeAnime,
    stateLoop,
    // getPeriod,
    oddList,
    updateSize,
    nextPeriod: () => getPeriod(stateLoop.Page.Idx + 1)
  };
}
