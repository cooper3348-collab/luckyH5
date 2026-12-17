import { computed, provide, inject, type Ref, type ComputedRef, ref, reactive, watch } from 'vue';
import { t } from '@/i18n';
import Decimal from 'decimal.js';
import gsap from 'gsap';

// --- 类型定义 ---
export interface BasketData {
  code: string;
  value: any;
  total?: any;
  bool?: boolean;
  type?: string | any;
  allval?: boolean;
  needInput?: boolean;
  disabled: boolean;
  Fss?: BasketData[];
  Input?: BasketData[];
  isInput?: string;
  betNum?: number;
  cName?: string;
}

export interface SelectionItem {
  TabName?: string;
  PageName?: string | number;
  Name?: string | number;
  Odd?: number;
  TabCode?: string;
  Code?: string;
  PageCode?: string;
  cName?: string;
  BetNum?: number;
  Odds?: any[];
}

export interface SelectionResult extends SelectionItem {
  BetNum: number;
  OOdd?: number;
  Odds: string[];
}

export interface PlayCodeOddItem {
  PlayCode: string;
  Name: string;
  Odd?: number;
  BetNum?: number;
}

export interface SubType {
  PlayCodeOdd: PlayCodeOddItem[];
  Name: string;
  SubType: string;
  Odds?: any[];
  Odd?: number;
}

function getLenVal(newArr: BasketData[]) {
  let lenSum = 0;
  let rawSum = 0;

  for (const x of newArr) {
    const multiplier = x.Fss?.length ?? 1;
    lenSum += multiplier;
    rawSum += (x.value || 0) * multiplier;
  }

  // ⚡️最后一次性转 Decimal，避免每次循环创建对象
  return { lenSum, sum: new Decimal(rawSum) };
}

const getCode = (item: any) => {
  let code = item.PageCode;
  if (item.TabCode == 'BTSSC_SM') {
    code = item.Code.replace(/_[^_]*$/, '');
  } else if (
    (item.PageCode.includes('_BS') && item.PageCode.includes('KLSF_')) ||
    (item.PageCode.includes('_BS') && item.PageCode.includes('LHC_')) ||
    item.PageCode.includes('_BS_') ||
    item.PageCode.includes('PK6_BSSD') ||
    item.PageCode.includes('PK10_FS_BS') ||
    item.PageCode.includes('LHC_POS16')
  ) {
    if (item.PageCode.includes('SSC_BS_SUM')) {
      if (item.Code.includes('SSC_BS_SUM_SUM_')) {
        code = item.Code;
      } else {
        code = item.PageCode;
      }
    } else if (item.PageCode == 'PK10_FS_BS') {
      if (item.Code.split('_').length == 5) {
        code = item.PageCode;
      } else {
        code = item.Code;
      }
    } else {
      code = item.Code;
    }
  } else if (item.TabCode.includes('SSC_OX')) {
    if (item.Code.includes('_OX_')) {
      code = item.Code;
    } else {
      code = item.PageCode;
    }
  }
  return code;
};
const getOddsValue = (R: BasketData, item: any) => {
  // const item = mSelNume(R.code);
  let oddsValue = new Decimal(item.OOdd || item.Odd || '1');
  if (item.TabCode == 'BTSSC_SM') {
    if (R.code.includes('_C_') && (item.Odds || []).length > 0) {
      const oddFirst = item.Odds[1].split(':')[1];
      if (!isNaN(Number(oddFirst))) {
        oddsValue = new Decimal(oddFirst);
      }
    }
  } else if ((item.Odds || []).length > 0) {
    const oddFirst = item.Odds[0].split(':')[1];
    if (!isNaN(Number(oddFirst))) {
      oddsValue = new Decimal(oddFirst);
    }
  }
  return oddsValue;
};

function calcProfit(arr: BasketData[], mSelNume: any) {
  const codeMap: string[] = [];
  const minMap: Record<string, Decimal> = {};
  let total = new Decimal(0);

  for (const R of arr) {
    const value = new Decimal(R.value || 0);
    const multiplier = new Decimal(R.Fss?.length || 1);
    const item = mSelNume(R.code);
    const code = getCode(item);
    const oddsValue = getOddsValue(R, item);
    const oddsTimesValue = oddsValue.times(value);

    // 更新 minMap
    if (!minMap[code] || minMap[code].gt(oddsTimesValue)) {
      minMap[code] = oddsTimesValue;
    }

    // 计算 term
    let term: Decimal;
    if (codeMap.includes(code)) {
      term = new Decimal(0).minus(value.times(multiplier));
    } else {
      term = minMap[code].minus(value.times(multiplier));
      codeMap.push(code);
    }

    total = total.plus(term);
  }

  return total;
}

function createTickerFrame(call?: () => void) {
  let tickerQueue = [] as (() => Promise<any>)[]; // 待处理对象队列
  let isProcessing = false;
  let tickerCallback: any;
  function initTicker() {
    if (tickerCallback) return;
    tickerCallback = () => {
      if (tickerQueue.length === 0 || isProcessing) return;
      const obj = tickerQueue.shift();
      if (obj) {
        isProcessing = true;
        // 在这里处理对象
        obj().finally(() => {
          isProcessing = false;
          call?.();
        });
      }
    };
    gsap.ticker.add(tickerCallback);
  }

  function removeTicker() {
    gsap.ticker.remove(tickerCallback); // 队列空了，移除 ticker
    tickerCallback = undefined;
  }

  // initTicker();

  return {
    initTicker,
    removeTicker,
    tickerQueue
  };
}
// --- 提供者逻辑 ---
export function useSelectionProvider(
  reqData: Ref<{ LotteryCode?: string; GroupCode?: string; Title?: string; TypCode?: string; showPop: boolean; trend: boolean }>
) {
  provide('reqData', reqData);
  provide('rebate', reactive({}));

  const allValue = ref('0');
  const multipleValue = ref(1);
  provide('allValue', allValue);
  provide('multipleValue', multipleValue);

  const basketArrs = ref<{ [playCode: string]: BasketData[] }>({});
  provide('basketArrs', basketArrs);
  // 计算提取
  const basktsData = reactive({
    arrs: [] as BasketData[],
    len: 0,
    val: new Decimal(0),
    map: {} as { [key: string]: Set<string> },
    profit: new Decimal(0),
    isVerifiedCode: new Set<string>()
  });
  provide('basktsData', basktsData);

  let tickerCallback: (() => void) | null = null;
  let currentTaskId = 0;

  function startCompute(basketArrs: Record<string, BasketData[]>) {
    const taskId = ++currentTaskId;

    // 如果上一次还没结束，先移除 ticker
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }

    const arrAll: BasketData[] = Object.values(basketArrs)
      .flat(1)
      .filter((x): x is BasketData => x && !x.disabled);

    let index = 0;
    const chunkSize = 10;
    const tmpArr: BasketData[] = [];

    // 分片累加变量
    let lenSum = 0;
    let rawSum = 0;
    let profitTotal = new Decimal(0);

    const codeMap: string[] = [];
    const minMap: Record<string, Decimal> = {};
    // const tmpMap: Record<string, Set<string>> = {};

    if (Object.values(basketArrs).length == 0) {
      basktsData.map = {};
    } else {
      Object.keys(basketArrs).map((x) => {
        if (basketArrs[x].length == 0) {
          basktsData.map[x]?.clear();
          // basktsData.map[x]={}
        }
      });
    }
    tickerCallback = () => {
      if (taskId !== currentTaskId) {
        gsap.ticker.remove(tickerCallback!);
        tickerCallback = null;
        return;
      }

      const end = Math.min(index + chunkSize, arrAll.length);
      const chunk = arrAll.slice(index, end);
      tmpArr.push(...chunk);

      for (const R of chunk) {
        // lenSum & sum
        const multiplier = R.Fss?.length ?? 1;
        lenSum += multiplier;
        rawSum += (R.value || 0) * multiplier;
        // profit
        const value = new Decimal(R.value || 0);
        const item = mSelNume.value(R.code);
        const code = getCode(item);
        const oddsValue = getOddsValue(R, item);
        const oddsTimesValue = oddsValue.times(value);

        if (!minMap[code] || minMap[code].gt(oddsTimesValue)) {
          minMap[code] = oddsTimesValue;
        }

        let term: Decimal;
        if (codeMap.includes(code)) {
          term = new Decimal(0).minus(value.times(multiplier));
        } else {
          term = minMap[code].minus(value.times(multiplier));
          codeMap.push(code);
        }
        profitTotal = profitTotal.plus(term);
      }

      index = end;

      if (index >= arrAll.length) {
        gsap.ticker.remove(tickerCallback!);
        tickerCallback = null;

        if (taskId === currentTaskId) {
          basktsData.arrs = tmpArr;
          basktsData.len = lenSum;
          basktsData.val = new Decimal(rawSum);
          basktsData.profit = profitTotal;
          // basktsData.map = {};
        }
      }
    };

    gsap.ticker.add(tickerCallback);
  }

  function updateSelDom() {
    const u0 = Date.now();
    // 选中标记
    for (const [playCode, items] of Object.entries(basketArrs.value)) {
      basktsData.map[playCode] = new Set(items.map((c) => c.code));
    }
    const buckets = Object.keys(basketArrs.value).length;
    console.log('[bet-perf] updateSelDom buckets:' + buckets + ' ' + (Date.now() - u0) + 'ms');
    setTimeout(() => console.log('[bet-perf] js-idle after updateSelDom +' + (Date.now() - u0) + 'ms'), 0);
  }
  //分帧计算点击方法
  const { tickerQueue, removeTicker, initTicker } = createTickerFrame(updateSelDom);
  provide('tickerQueue', tickerQueue);

  const updateVal = ref(0);
  provide('updateVal', updateVal);

  let computeTimer: any = null;
  watch(
    basketArrs,
    () => {
      // 清除上一次定时
      if (computeTimer) {
        clearTimeout(computeTimer);
      }
      //防抖计算
      computeTimer = setTimeout(() => {
        startCompute(basketArrs.value); // 调用原来的分帧计算函数
        computeTimer = null;
        if (!Object.values(basketArrs.value).flat(2).length) {
          basktsData.isVerifiedCode.clear();
        }
      }, 300); // 延迟 300ms
    },
    { immediate: true, deep: true }
  );

  const multipleSelect = ref<{ [code: string]: number }>({
    mul: 1,
    money: 2
  });
  provide('multipleSelect', multipleSelect);

  // 原始数据
  const TypCodeList = ref<OLotteryListOdd[]>([]);
  // 快速查找表
  const codeMap = ref<Record<string, SelectionItem>>({});

  // 重建索引函数
  const rebuildCodeMap = (list: OLotteryListOdd[]) => {
    const map: Record<string, SelectionItem> = {};
    for (const main of list) {
      for (const sub of main.PalySubType) {
        for (const found of sub.PlayCodeOdd) {
          let PageName = sub.Name;
          let Odd = found.Odd;

          if (main.PlayType === 'BTSSC_SM') {
            if (found.PlayCode.includes('_S_')) PageName += t('直选');
            else if (found.PlayCode.includes('_C_')) PageName += t('组选');
          }
          if ((main.PlayType.includes('BTSSC') || main.PlayType.includes('C11X5') || main.PlayType.includes('LUK')) && !Odd) {
            Odd = parseFloat(sub.Odd ?? main.Odd ?? '0');
          }
          if (main.PlayType === 'BTSSC_PO') {
            if (found.PlayCode.includes('_W_')) PageName = t('万位');
            else if (found.PlayCode.includes('_K_')) PageName = t('千位');
            else if (found.PlayCode.includes('_H_')) PageName = t('百位');
            else if (found.PlayCode.includes('_T_')) PageName = t('十位');
            else if (found.PlayCode.includes('_U_')) PageName = t('个位');
          }

          map[found.PlayCode] = {
            TabName: main.Name,
            PageName,
            TabCode: main.PlayType,
            PageCode: sub.SubType,
            Name: found.Name,
            Code: found.PlayCode,
            Odd,
            BetNum: found.BetNum ?? 0,
            Odds: sub.Odds || []
          };
        }
      }
    }
    codeMap.value = map;
  };

  // ✅ 优化后的 parseCode
  const parseCode = (code: string): SelectionItem => {
    const codes = code.split(',');
    const items = codes.map((c) => codeMap.value[c] ?? getDefaultItem());
    return mergeResults(items);
  };

  // 格式化选择结果
  const mSelNume = computed(() => (code: string): SelectionResult => {
    const result = parseCode(code);
    return {
      ...result,
      BetNum: result.BetNum ?? 0,
      OOdd: result.Odd,
      Odds: result.Odds?.map(String) || []
    };
  });
  provide('mSelNume', mSelNume);

  // 更新 TypCodeList 并自动重建索引
  const updateTypCodeList = (newList: OLotteryListOdd[]) => {
    TypCodeList.value = newList;
    rebuildCodeMap(newList);
  };

  return {
    updateTypCodeList,
    removeTicker,
    initTicker,
    basketArrs
  };
}

// --- 消费者工具函数 ---
export function useSelectionConsumer() {
  const baskets = inject('basketArrs') as Ref<{
    [playCode: string]: BasketData[];
  }>;
   const tickerQueue = inject('tickerQueue') as (() => Promise<void>)[];
  const basktsData = inject('basktsData') as {
    arrs: BasketData[];
    len: number;
    val: Decimal;
    map: { [key: string]: Set<string> };
    profit: Decimal;
    isVerifiedCode: Set<string>; //需要标记清空
  };
  const updateVal = inject('updateVal') as Ref<number>;

  const allValue = inject('allValue') as Ref<any>;
  const multipleValue = inject('multipleValue') as Ref<number>;
  const mSelNume = inject('mSelNume') as ComputedRef<
    (code: string) => {
      TabName?: string;
      PageName?: string | number;
      Name?: string | number;
      BetNum: number;
      Odd?: number;
      OOdd?: number;
      TabCode?: string;
      Code?: string;
      PageCode?: string;
      cName?: string;
      Odds: string[];
    }
  >;

  const rebateMap = inject('rebate') as { [k in string]: number };
  const reqData = inject('reqData') as Ref<{ LotteryCode: string; Title?: string; TypCode: string; showPop: boolean; trend: boolean }>;

  return {
    baskets,
    allValue,
    multipleValue,
    mSelNume,
    rebateMap,
    reqData,
    basktsData,
    tickerQueue,
    // isVerifiedCode,
    update() {
      updateVal.value++;
    }
  };
}

// --- 工具函数 ---
function getDefaultItem(): SelectionItem {
  return {
    TabName: '',
    PageName: '',
    Name: '-',
    Odd: 0,
    TabCode: '',
    Code: '',
    PageCode: '',
    cName: '',
    BetNum: 0,
    Odds: []
  };
}

function mergeResults(items: SelectionItem[]): SelectionItem {
  const cName =
    items.length > 1
      ? items.map((x) => `${x.PageName}:${x.Name}`).join('|')
      : items
          .map((x) => x.Name)
          .filter(Boolean)
          .join(',');

  return {
    ...items[0],
    Name: items
      .map((x) => x.Name)
      .filter(Boolean)
      .join(','),
    Code: items
      .map((x) => x.Code)
      .filter(Boolean)
      .join(','),
    cName
  };
}
