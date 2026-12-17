// import { lotteryVerify } from '@/api/lottery';
import {t} from '@/i18n';
import {type Ref, computed, reactive, ref, toRef, watch} from 'vue';
import gsap from 'gsap';

import Decimal from 'decimal.js';
import {useSelectionConsumer} from './provider';
import {useLottery, useLotteryData} from '@/store';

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

import {getRule} from './basketFunAll';
// import { funStr, debounceAsync } from '@/hooks/workers';
import {toRefs} from 'vue';

// 存在公共计算 防抖

export function getBasket() {
    const simplexCode = ref(['M31', 'B31', 'S41', 'DIRECT_F2S', 'DIRECT_F3S', 'C11X5_GROUP_FIRST_TWOS', 'C11X5_GROUP_FIRST_THREES', 'C11X5_OPS']);
    const locationSimplexCode = ref(['BTSSC_OP_O2S', 'BTSSC_OP_O3S', 'BTSSC_OP_O4S', 'BTSSC_CB_O2S', 'BTSSC_CB_O3S', 'BTSSC_CB_O6S', 'BTSSC_CB_O3MX']);
    const {
        allValue,
        multipleValue,
        rebateMap,
        baskets,
        mSelNume,
        reqData,
        basktsData,
        tickerQueue
    } = useSelectionConsumer();
    const {
        arrs: basketsArrs,
        len: basketsLen,
        val: basketsVal,
        map: basketsMap,
        profit: basketsProfit,
        isVerifiedCode
    } = toRefs(basktsData);
    const mLot = useLottery();
    const mLotData = useLotteryData();

    function isVerify(code: string) {
        const s0 = Date.now();
        let PlayCodes1: string[] = [];
        let PlayCodes2: string[] = [];
        if (!(code.includes('PK6') && code.includes('NUM'))) {
            // 只扫描“复杂规则玩法”（getRule 返回函数）的桶，避免把所有已选的普通号码（如 28 直选）都 flat 一遍，
            // 否则选的号码越多、每次点击的校验开销越大（O(总选中数)），是“越点越慢”的主因。
            PlayCodes1 = Object.entries(baskets.value)
                .filter(([playCode]) => typeof getRule(playCode) === 'function')
                .flatMap(([, arr]) => arr)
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
        const s1 = Date.now();
        const codes = Array.from(new Set([...PlayCodes, ...isVerifiedCode.value]));
        const pass = !mLotData.checkPlayLimit(reqData.value.LotteryCode, codes);
        console.log('[bet-perf] isVerify scan:' + (s1 - s0) + 'ms checkPlayLimit:' + (Date.now() - s1) + 'ms codes:' + codes.length);
        return pass;
    }

    // const taskQueue: (() => Promise<void>)[] = [];
    // let isProcessing = false;

    // async function processQueue() {
    //   if (isProcessing) return;
    //   isProcessing = true;

    //   while (taskQueue.length > 0) {
    //     const task = taskQueue.shift();
    //     if (task) {
    //       await task();
    //       console.log('-------------');
    //     }
    //   }
    //   isProcessing = false;
    // }
    async function updateBaskets(code: string, playCode: string, money: number = +allValue.value, noVerify = false) {
        const t0 = Date.now();
        mLot.playAudio();
        console.log('[bet-perf] click ' + code + ' playAudio:' + (Date.now() - t0) + 'ms queueLen:' + tickerQueue.length);
        tickerQueue.push(async () => {
            const tStart = Date.now();
            let tVerify = 0;
            try {
                const disabled = typeof getRule(playCode) == 'function'; // as Function | undefined;
                let can = true;
                if (!noVerify) {
                    const v0 = Date.now();
                    if (!isVerify(code)) {
                        can = false;
                    }
                    tVerify = Date.now() - v0;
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
                    baskets.value[playCode] = [{code, value: money, disabled, betNum: info.BetNum}];
                    if (disabled) {
                        baskets.value[playCode] = getRule(playCode, {
                            basketData: baskets.value[playCode],
                            allValue: +money
                        });
                        // const fstr = `(${getRule.toString()})('${playCode}',${JSON.stringify({ basketData: baskets.value[playCode], allValue: +money })})`;
                        // baskets.value[playCode] = (await funStr(fstr)) as any;
                    }
                } else {
                    const index = baskets.value[playCode].findIndex((c) => c.code == code);
                    if (isVerifiedCode.value.has(code)) {
                        isVerifiedCode.value.delete(code);
                    }
                    if (index > -1) {
                        baskets.value[playCode].splice(index, 1);
                        if (disabled) {
                            baskets.value[playCode] = getRule(playCode, {
                                basketData: baskets.value[playCode],
                                allValue: +money
                            });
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
                            return;
                        }
                        if (disabled) {
                            baskets.value[playCode].push({
                                code,
                                value: money,
                                betNum: info.BetNum,
                                disabled
                            });
                            baskets.value[playCode] = getRule(playCode, {
                                basketData: baskets.value[playCode],
                                allValue: +money
                            });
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
                if (!isVerifiedCode.value.has(code)) {
                    isVerifiedCode.value.add(code);
                }
            } finally {
                const now = Date.now();
                console.log(
                    '[bet-perf] task ' + code +
                    ' queueWait:' + (tStart - t0) + 'ms' +
                    ' isVerify:' + tVerify + 'ms' +
                    ' taskTotal:' + (now - tStart) + 'ms' +
                    ' sinceClick:' + (now - t0) + 'ms'
                );
            }
        });

        // processObjectsPerFrame();
        // await processQueue();
    }

    const isBasket = (code: string, playCode: string) => {
        return basketsMap.value[playCode]?.has(code) ?? false;
    };

    const showProfit = (code: string) => {
        if (code.includes('BTSSC')) {
            const hideCode = ['BTSSC_BS', 'BTSSC_15', 'BTSSC_FMB', 'BTSSC_51', 'BTSSC_DT', 'BTSSC_OX', 'BTSSC_STUD'];
            return !hideCode.some((x) => x == code);
        } else if (code.includes('C11X5')) {
            const hideCode = ['C11X5_BS', 'C11X5_FIVE_TO_ONE', 'C11X5_OF'];
            return !hideCode.some((x) => x == code);
        }
        return false;
    };

    // const getCode = (item: any) => {
    //   let code = item.PageCode;
    //   if (item.TabCode == 'BTSSC_SM') {
    //     code = item.Code.replace(/_[^_]*$/, '');
    //   } else if (
    //     (item.PageCode.includes('_BS') && item.PageCode.includes('KLSF_')) ||
    //     (item.PageCode.includes('_BS') && item.PageCode.includes('LHC_')) ||
    //     item.PageCode.includes('_BS_') ||
    //     item.PageCode.includes('PK6_BSSD') ||
    //     item.PageCode.includes('PK10_FS_BS') ||
    //     item.PageCode.includes('LHC_POS16')
    //   ) {
    //     if (item.PageCode.includes('SSC_BS_SUM')) {
    //       if (item.Code.includes('SSC_BS_SUM_SUM_')) {
    //         code = item.Code;
    //       } else {
    //         code = item.PageCode;
    //       }
    //     } else if (item.PageCode == 'PK10_FS_BS') {
    //       if (item.Code.split('_').length == 5) {
    //         code = item.PageCode;
    //       } else {
    //         code = item.Code;
    //       }
    //     } else {
    //       code = item.Code;
    //     }
    //   } else if (item.TabCode.includes('SSC_OX')) {
    //     if (item.Code.includes('_OX_')) {
    //       code = item.Code;
    //     } else {
    //       code = item.PageCode;
    //     }
    //   }
    //   return code;
    // };
    // const getOddsValue = (R: BasketData) => {
    //   const item = mSelNume.value(R.code);
    //   let oddsValue = new Decimal(item.OOdd || item.Odd || '1');
    //   if (item.TabCode == 'BTSSC_SM') {
    //     if (R.code.includes('_C_') && (item.Odds || []).length > 0) {
    //       const oddFirst = item.Odds[1].split(':')[1];
    //       if (!isNaN(Number(oddFirst))) {
    //         oddsValue = new Decimal(oddFirst);
    //       }
    //     }
    //   } else if ((item.Odds || []).length > 0) {
    //     const oddFirst = item.Odds[0].split(':')[1];
    //     if (!isNaN(Number(oddFirst))) {
    //       oddsValue = new Decimal(oddFirst);
    //     }
    //   }
    //   return oddsValue;
    // };

    // const basketsProfit = computed(() => {
    //   const codeMap: string[] = [];
    //   const minMap: { [playCode: string]: Decimal } = {};
    //   let total = new Decimal(0);

    //   for (const R of basketsArrs.value) {
    //     const value = new Decimal(R.value || 0);
    //     const multiplier = new Decimal(R.Fss?.length || 1);
    //     const item = mSelNume.value(R.code);
    //     const code = getCode(item);
    //     const oddsValue = getOddsValue(R);
    //     const oddsTimesValue = oddsValue.times(value);

    //     // 更新 minMap
    //     if (!minMap[code] || minMap[code].gt(oddsTimesValue)) {
    //       minMap[code] = oddsTimesValue;
    //     }

    //     // 计算 term
    //     let term: Decimal;
    //     if (codeMap.includes(code)) {
    //       term = new Decimal(0).minus(value.times(multiplier));
    //     } else {
    //       term = minMap[code].minus(value.times(multiplier));
    //       codeMap.push(code);
    //     }

    //     total = total.plus(term);
    //   }

    //   return total;
    // });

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
                    if (index > -1) {
                        baskets.value[key].splice(index, 1);
                        // let disabled = keys.includes(key);
                        let disabled = typeof getRule(key) === 'function'; //keys.includes(playCode);
                        // console.log(await funStr(fstr));

                        if (disabled) {
                            // const fstr = `(${getRule.toString()})('${key}',${JSON.stringify({ basketData: baskets.value[key], allValue: +allValue.value })})`;
                            // `(${disabled.toString()})(${JSON.stringify(baskets.value[key])},${+allValue.value})`;
                            // baskets.value[key] = (await funStr(fstr)) as any;
                            baskets.value[key] = getRule(code, {
                                basketData: baskets.value[key],
                                allValue: +allValue.value
                            });
                        }
                        return;
                    }
                }
            }
        });
    }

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

    function isDivisible(propsValue: number | string, betNumber: number, xValue: number): {
        divisible: boolean;
        result: number
    } {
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
        console.log((formattedValue ? formattedValue[0] : value).replace(/\.+/, '.'));
        return (formattedValue ? formattedValue[0] : value).replace(/\.+/, '.');
    }

    return {
        updateBaskets,
        baskets,
        multipleValue,
        isBasket,
        mSelNume,
        basketsVal,
        basketsLen,
        basketsArrs,
        basketsProfit,
        formatToTwoDecimals,
        getSmallValue,
        getSmallDivValue,
        isDivisible,
        delBaskets,
        allValue,
        changeRebate,
        getRebate,
        accuracyRebate,
        isVerify,
        showProfit,
        reqData,
        simplexCode,
        locationSimplexCode
    };
}
