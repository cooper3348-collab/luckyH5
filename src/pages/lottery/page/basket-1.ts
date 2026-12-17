import { lotteryVerify } from '@/api/lottery';
import { type Ref, computed } from 'vue';
import Decimal from 'decimal.js';
import { useSelectionConsumer } from './provider';
import { useLottery, useLotteryData } from '@/store';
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

import { getRule } from './basketFunAll';
import { toRefs } from 'vue';
import { t } from '@/i18n';

export function getBasket() {
  const { allValue, multipleValue, rebateMap, baskets, mSelNume, reqData, basktsData } = useSelectionConsumer();
  const { arrs: basketsArrs, len: basketsLen, val: basketsVal, map: basketsMap } = toRefs(basktsData);
  const mLot = useLottery();
  const mLotData = useLotteryData();
  const isVerifiedCode: string[] = [];
  function isVerify(code: string) {
    let PlayCodes1: string[] = [];
    let PlayCodes2: string[] = [];
    if (!(code.includes('PK6') && code.includes('NUM'))) {
      PlayCodes1 = Object.values(baskets.value)
        .flat(2)
        .filter((x) => x && x.disabled && !(x.code.includes('PK6') && x.code.includes('NUM')))
        .map((x) => {
          return x.code;
        });
    }
    PlayCodes2 = basketsArrs.value
      .map((x) => {
        return x.code.split(',');
      })
      .flat(2);
    const PlayCodes = [...new Set([...PlayCodes1, ...PlayCodes2])];
    if (!(code.includes('PK6') && code.includes('NUM'))) {
      PlayCodes.push(code);
    } else {
      code.split(',').map((x) => {
        if (!PlayCodes.includes(x)) {
          PlayCodes.push(x);
        }
      });
    }
    console.log([...PlayCodes, ...isVerifiedCode]);
    return !mLotData.checkPlayLimit(reqData.value.LotteryCode, Array.from(new Set([...PlayCodes, ...isVerifiedCode])));
  }

  const taskQueue: (() => Promise<void>)[] = [];
  let isProcessing = false;

  async function processQueue() {
    if (isProcessing) return;
    isProcessing = true;

    while (taskQueue.length > 0) {
      const task = taskQueue.shift();
      if (task) {
        await task();
      }
    }

    isProcessing = false;
  }
  async function updateBaskets(code: string, playCode: string, money: number = +allValue.value, noVerify = false) {
    mLot.playAudio();
    taskQueue.push(async () => {
      const disabled = typeof getRule(playCode) == 'function'; // as Function | undefined;
      let can = true;
      if (!noVerify && !isVerify(code)) {
        can = false;
      }
      const info = mSelNume.value(code);
      if (!baskets.value[playCode]) {
        if (!can) {
          uni.showToast({
            icon: 'none',
            title: t('下注失败，不允许同时下注！如有疑问，请咨询客服！')
          });
          return;
        }
        baskets.value[playCode] = [{ code, value: money, disabled, betNum: info.BetNum }];
        if (disabled) {
          baskets.value[playCode] = getRule(playCode, { basketData: baskets.value[playCode], allValue: +money });
          //   const fstr = `(${getRule.toString()})('${playCode}',${JSON.stringify({ basketData: baskets.value[playCode], allValue: +money })})`;
          //   baskets.value[playCode] = (await funStr(fstr)) as any;
        }
      } else {
        const index = baskets.value[playCode].findIndex((c) => c.code == code);
        const verIndex = isVerifiedCode.findIndex((c) => c == code);
        if (verIndex > -1) {
          isVerifiedCode.splice(verIndex, 1);
        }
        if (index > -1) {
          baskets.value[playCode].splice(index, 1);
          if (disabled) {
            baskets.value[playCode] = getRule(playCode, { basketData: baskets.value[playCode], allValue: +money });
            // const fstr = `(${getRule.toString()})('${playCode}',${JSON.stringify({ basketData: baskets.value[playCode], allValue: +money })})`;
            // baskets.value[playCode] = (await funStr(fstr)) as any;
          }
          return;
        } else {
          if (!can) {
            uni.showToast({
              icon: 'none',
              title: t('下注失败，不允许同时下注！如有疑问，请咨询客服！')
            });
            console.log(isVerifiedCode);
            return;
          }
          if (disabled) {
            baskets.value[playCode].push({
              code,
              value: money,
              betNum: info.BetNum,
              disabled
            });
            baskets.value[playCode] = getRule(playCode, { basketData: baskets.value[playCode], allValue: +money });

            // const fstr = `(${getRule.toString()})('${playCode}',${JSON.stringify({ basketData: baskets.value[playCode], allValue: +money })})`;
            // baskets.value[playCode] = (await funStr(fstr)) as any;
          } else {
            baskets.value[playCode].push({
              code,
              value: money,
              betNum: info.BetNum,
              disabled
            });
          }
        }
      }
      if (!isVerifiedCode.includes(code)) {
        isVerifiedCode.push(code);
      }
    });
    await processQueue();
  }
  const isBasket = (code: string, playCode: string) => {
    return basketsMap.value[playCode]?.has(code) ?? false;
  };

  function delBaskets(code: string, isInput?: string) {
    /**
     * 输入框删除
     */
    if (isInput) {
      baskets.value[isInput].splice(
        baskets.value[isInput].findIndex((x) => x.code == code),
        1
      );
      return;
    }
    const codes = code.split(',');
    if (code.indexOf('PK6') == 0 && code.includes('_NUM')) {
      codes.push(code);
    }
    codes.forEach(async (_code) => {
      for (const key in baskets.value) {
        if (Object.prototype.hasOwnProperty.call(baskets.value, key)) {
          const el = baskets.value[key];
          const index = el.findIndex((c) => c.code == _code);
          const verIndex = isVerifiedCode.findIndex((c) => c == _code);
          if (verIndex > -1) {
            isVerifiedCode.splice(verIndex, 1);
          }
          if (index > -1) {
            baskets.value[key].splice(index, 1);
            let disabled = getRule(key);
            if (!!disabled) {
              baskets.value[key] = getRule(key, { basketData: baskets.value[key], allValue: +allValue.value });
            }
            return;
          }
        }
      }
    });
  }

  function showProfit(code: string) {
    if (code.includes('BTSSC')) {
      const hideCode = ['BTSSC_BS', 'BTSSC_15', 'BTSSC_FMB', 'BTSSC_51', 'BTSSC_DT', 'BTSSC_OX', 'BTSSC_STUD'];
      return !hideCode.includes(code);
    } else if (code.includes('C11X5')) {
      const hideCode = ['C11X5_BS', 'C11X5_FIVE_TO_ONE', 'C11X5_OF'];
      return !hideCode.includes(code);
    }
    return false;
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
  const getOddsValue = (R: BasketData) => {
    const item = mSelNume.value(R.code);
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

  const basketsProfit = computed(() => {
    const codeMap: string[] = [];
    const minMap: { [playCode: string]: Decimal } = {};
    let total = new Decimal(0);

    for (const R of basketsArrs.value) {
      const value = new Decimal(R.value || 0);
      const multiplier = new Decimal(R.Fss?.length || 1);
      const item = mSelNume.value(R.code);
      const code = getCode(item);
      const oddsValue = getOddsValue(R);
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
  });

  function changeRebate(SubType: string, rebate: number) {
    rebateMap[SubType] = rebate;
  }

  function getRebate(SubType: string) {
    return rebateMap[SubType] ?? 0;
  }
  function getSmallValue(value: number | string, value1: number | string, fixed: number = 6) {
    if (value == '' || value1 == '' || value1 == 0) {
      return '';
    }
    let resultValue = new Decimal(value).mul(new Decimal(value1));
    if (resultValue.gt(1)) {
      fixed = 3;
    }
    const result = resultValue.toFixed(fixed);
    // 移除末尾的零，并确保不会去掉小数点（如 "2." -> "2"）
    return result.replace(/(\.\d*?[1-9])0+$|\.0+$/, '$1');
  }
  function getSmallDivValue(value: number | string, value1: number | string, fixed: number = 6) {
    if (value == '' || value1 == '' || value1 == 0) {
      return '';
    }
    let resultValue = new Decimal(value).div(new Decimal(value1));
    if (resultValue.gt(1)) {
      fixed = 3;
    }
    const result = resultValue.toFixed(fixed, Decimal.ROUND_DOWN);

    // 移除末尾的零，并确保不会去掉小数点（如 "2." -> "2"）
    return result.replace(/(\.\d*?[1-9])0+$|\.0+$/, '$1');
  }

  function isDivisible(propsValue: number | string, betNumber: number, xValue: number): { divisible: boolean; result: number } {
    if (propsValue == '' || xValue == 0 || betNumber == 0) {
      return {
        divisible: false,
        result: 0
      };
    }

    const dividend = new Decimal(new Decimal(propsValue).dividedBy(betNumber).toFixed(3, Decimal.ROUND_DOWN));

    const divisor = new Decimal(xValue);
    const result = dividend.dividedBy(divisor);
    console.log(dividend.toString(), divisor.toString(), result.toString());
    // 判断 result 是否为整数（无小数部分）
    return {
      divisible: result.equals(result.toDecimalPlaces(0)),
      result: result.toDecimalPlaces(0).toNumber()
    };
  }

  function accuracyRebate(odd: number, maxRebate: number, rebateOdd: number) {
    const rebate = new Decimal(odd).minus(new Decimal(maxRebate).times(rebateOdd)).toNumber(); // 转换为普通数字
    // 保留三位小数，不四舍五入
    const truncated = Math.floor(rebate * 1000) / 1000;

    // 转换为字符串并去掉末尾的 0
    let str = truncated.toString();

    // 如果包含小数点，去掉末尾的 0
    if (str.includes('.')) {
      str = str.replace(/\.?0+$/, ''); // 去掉末尾的 0 和小数点
    }

    return parseFloat(str);
  }

  function formatToTwoDecimals(value: number | string) {
    // 如果输入为空或不是数字，不做处理
    if (!value || isNaN(+value)) return value ? value : '';
    // 保证小数点后的两位数
    const regex = /^(\d+)(\.\d{0,2})?$/;
    value = (value + '').replace(/\.+/, '.');
    if (regex.test(value)) {
      return value; // 如果匹配，返回用户输入值
    }
    // 处理用户输入未完成的情况，例如"99.."
    if (value[value.length - 1] === '.') {
      return value; // 保留用户输入的点，等待更多输入
    }
    // 最终格式化保留两位小数
    const formattedValue = value.toString().match(/^(\d+)(\.\d{0,2})?/);
    return (formattedValue ? formattedValue[0] : value).replace(/\.+/, '.');
  }

  return {
    updateBaskets,
    baskets,
    reqData,
    multipleValue,
    allValue,
    mSelNume,
    basketsVal,
    basketsLen,
    basketsArrs,
    basketsProfit,
    isBasket,
    formatToTwoDecimals,
    getSmallValue,
    getSmallDivValue,
    isDivisible,
    delBaskets,
    changeRebate,
    getRebate,
    accuracyRebate,
    showProfit
  };
}
