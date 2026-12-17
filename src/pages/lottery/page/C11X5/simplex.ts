import { computed } from 'vue';
import { getBasket } from '../basket';
import { useConfig } from '@/store';

export const simplex = (odds: OLotteryPalySubType[], minNum = 1, maxNum = 11) => {
  const spReg = new RegExp('，|,|;|；|-|\n+', 'g');
  const mConfig = useConfig();
  const { baskets, allValue } = getBasket();
  const format = (str: string, SubTyp: string, len: number, elen?: number, ordered = false) => {
    if (!str.trim()) {
      delete baskets.value[SubTyp];
      return;
    }
    let strs = str
      .split(spReg)
      .map((x) => {
        let data = x
          .trim()
          .split(/ +/g)
          .map((c) => {
            if (isNaN(+c)) {
              //数字无效
              return undefined;
            } else if (+c <= maxNum && +c >= minNum) {
              //合法的
              return c.toString().padStart(2, '0');
            }
            return undefined;
          })
          .filter((x) => x); // 排除长度
        // 合法长度
        if (data.length == len) {
          return data;
        } else {
          //无效的
          return [];
        }
      })
      // 找出合法的长度 如果需要找出去重对应长度
      .filter((x) => !!x.length && (!elen || new Set(x).size === elen));

    let strsObj = strs as string[][];
    if (ordered) {
      strsObj = strsObj.map((x) => x.sort((a, b) => +a - +b));
    }
    strsObj = Array.from(new Set(strsObj.map((x) => x.join(' ')))).map((x) => x.split(/ +/g));

    const mSubTyp = odds.find((x) => x.SubType == SubTyp)?.PlayCodeOdd;
    if (!mSubTyp) {
      delete baskets.value[SubTyp];
      return;
    }
    // strsObj
    const list = strsObj.map((x) => ({
      code: x.map((c) => mSubTyp.find((o) => c == o.Name || o.PlayCode.endsWith((+c).toString()))?.PlayCode || c).join(','),
      value: allValue.value,
      name: x.join(' '),
      disabled: false
    }));

    if (list.length == 0) {
      delete baskets.value[SubTyp];
      return;
    }
    let value = allValue.value;
    if (value == 0 && mConfig.isSmallBet) {
      value = 2;
    }

    baskets.value[SubTyp] = [
      {
        code: mSubTyp[0].PlayCode,
        Fss: list,
        value: value,
        disabled: false,
        isInput: SubTyp,
        cName: list.map((x) => x.name).join(';')
      }
    ];
    console.log(baskets.value)
  };

  const oddListValue = computed(() => (SubTyp: string) => {
    const subTyp = odds.find((x) => x.SubType == SubTyp)?.PlayCodeOdd;
    if (!subTyp) {
      return;
    }
    return (baskets.value[SubTyp] || [])
      .map((x) => {
        return x.cName;
        // return x.Fss?.map((value) => {
        //   return value.code
        //     .split(',')
        //     .map((x) => {
        //       const item = subTyp.find((c) => c.PlayCode == x);
        //       return item?.Name || item?.PlayCode?.slice(-1) || '';
        //     })
        //     .join(' ');
        // }).join(';');
      })
      .join('');
  });

  return {
    // oddCodeFormat,
    oddListValue,
    format
  };
};
