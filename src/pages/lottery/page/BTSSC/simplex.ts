import { computed } from 'vue';
import { getBasket } from '../basket';
import { useConfig } from '@/store';

export const simplex = (odds: OLotteryPalySubType[]) => {
  const spReg = new RegExp('，|,|;|；|-| |\n+', 'g');
  const mConfig = useConfig();
  const { baskets, allValue } = getBasket();
  const format = (str: string, SubTyp: string, len: number, elen?: number, ordered = false) => {
    if (!str.trim()) {
      delete baskets.value[SubTyp];
      return;
    }
    let strs = str
      .split(spReg)
      .map((x) => x.replace(/\D/g, '')) // 直接去掉非数字字符
      .filter((x) => x.length === len && (!elen || new Set(x).size === elen));
    if (ordered) {
      strs = strs.map((x) => x.split('').sort().join(''));
    }
    const strarrs = new Set(strs);
    const oddList = Array.from(strarrs).map((x) => x.split(''));

    const subTyp = odds.find((x) => x.SubType == SubTyp)?.PlayCodeOdd;
    if (!subTyp) {
      delete baskets.value[SubTyp];
      return;
    }
    const codes: string[] = [];
    let codeTemp = '';
    oddList.map((x) => {
      const tempList = x.map((c) => subTyp.find((o) => o.Name === c || o.PlayCode.endsWith(c))?.PlayCode || c);
      if (tempList.length > 0) {
        codeTemp = tempList[0];
      }
      codes.push(x.join(''));
    });
    const list = oddList.map((x) => ({
      code: x.map((c) => subTyp.find((o) => o.Name === c || o.PlayCode.endsWith(c))?.PlayCode || c).join(','),
      value: allValue.value,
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
        code: codeTemp,
        Fss: list,
        value: value,
        disabled: SubTyp.includes('BTSSC_OP_') || SubTyp.includes('BTSSC_CB_'),
        isInput: SubTyp,
        cName: codes.join(',')
      }
    ];
  };

  const check = (gameCode: string, SubTyp: string) => {
    // 检查 baskets.value[gameCode] 是否存在
    const gameCodeData = baskets.value[gameCode] || [];

    // 检查 baskets.value[SubTyp] 是否存在
    const inputItem = baskets.value[SubTyp]?.[0];
    // 如果 inputItem 为空，直接跳过后续逻辑
    if (!inputItem) {
      return;
    }
    // 获取 list
    const list = inputItem.Fss || [];

    // 过滤并处理 gameCodeData
    gameCodeData
      .filter((x) => (!x.disabled || x.needInput) && x.code.includes(SubTyp))
      .map((item) => {
        // 检查 item.Fss 是否存在
        const disabledFss = item.Fss?.filter((x) => x.disabled) || [];

        // 如果 disabledFss 为空，直接跳过
        if (disabledFss.length === 0) {
          item.disabled = false;
          return;
        }

        // 计算需要填充的数量
        const totalItems = disabledFss.length * list.length; // 4 * 3 = 12
        const fillCount = totalItems - disabledFss.length; // 12 - 4 = 8
        item.Input = list;
        // 使用 list 填充多出来的部分
        const filledList = Array.from({ length: fillCount }, (_, index) => {
          const listItem = list[index % list.length]; // 循环使用 list 中的项
          return {
            ...listItem // 使用 listItem 的属性
          };
        });
        item.Fss = [...disabledFss, ...filledList];
        item.disabled = false;

        item.cName = inputItem.cName; // 使用 inputItem 的 cName
      });
  };

  const oddListValue = computed(() => (SubTyp: string) => {
    const subTyp = odds.find((x) => x.SubType == SubTyp)?.PlayCodeOdd;
    if (!subTyp) {
      return;
    }
    return (baskets.value[SubTyp] || [])
      .map((x) => {
        return x.Fss?.map((value) => {
          return value.code
            .split(',')
            .map((x) => {
              const item = subTyp.find((c) => c.PlayCode == x);
              return item?.Name || item?.PlayCode?.slice(-1) || '';
            })
            .join('');
        }).join(';');
      })
      .join('');
  });

  return {
    // oddCodeFormat,
    oddListValue,
    check,
    format
  };
};
