export const rgbValue = (num: number, img = false) => {
  const R = [3, 6, 9, 12, 15, 18, 21, 24]; // red
  const B = [2, 5, 8, 11, 17, 20, 23, 26]; // blue
  const G = [1, 4, 7, 10, 16, 19, 22, 25]; // green
  if (!num.toString()) {
    return '';
  }

  if (R.includes(num)) return !img ? 'item_23' : '@/static/lottery/typeicon/item_23.png';
  if (B.includes(num)) return !img ? 'item_1' : '@/static/lottery/typeicon/item_1.png';
  if (G.includes(num)) return !img ? 'item_22' : '@/static/lottery/typeicon/item_22.png';
  return !img ? 'item_0' : '@/static/lottery/typeicon/item_0.png'; // 默认值
};

export const imgitemBg = {
  BTSSC: () => ({ src: '@/static/lottery/typeicon/Hei.png' }),
  SSC: () => ({ src: '@/static/lottery/typeicon/Hei.png' }),
  PK10: (num: number) => ({
    src: '@/static/lottery/typeicon/item_' + (5 + Math.min(10, num)) + '.png',
    color: '#fff'
  }),
  PK6: (num: number) => ({ src: '@/static/lottery/pk6/image' + num + '.png' }),
  C11X5: () => ({ src: '@/static/lottery/typeicon/Hei.png' }),
  KLSF: (num: number) => ({
    src: num > 18 ? '@/static/lottery/typeicon/Huang.png' : '@/static/lottery/typeicon/Hei.png'
  }),
  KC3: (num: number) => ({
    src: '@/static/lottery/typeicon/item_' + (15 + Math.min(6, num)) + '.png',
    color: '#fff'
  }),
  C3D: () => ({ src: '@/static/lottery/typeicon/Hei.png' }),
  LUK28: () => ({ src: '@/static/lottery/typeicon/Hei.png' }),
  LHC: (num: number) => {
    let R = [1, 2, 7, 8, 12, 13, 18, 19, 23, 24, 29, 30, 34, 35, 40, 45, 46]; //red
    let B = [3, 4, 9, 10, 14, 15, 20, 25, 26, 31, 36, 37, 41, 42, 47, 48]; //blue
    // let G = [5, 6, 11, 16, 17, 21, 22, 27, 28, 32, 33, 38, 39, 43, 44, 49];
    if (R.indexOf(num) > -1) {
      return { src: '@/static/lottery/typeicon/R.png' };
    } else if (B.indexOf(num) > -1) {
      return { src: '@/static/lottery/typeicon/B.png' };
    } else {
      return { src: '@/static/lottery/typeicon/G.png' };
    }
  }
};

export const oddeven = (so: boolean) => (so ? '@/static/lottery/typeicon/item_2.png' : '@/static/lottery/typeicon/item_4.png');

// showTyp 'number' | 'size' | 'oddeven' | 'zodiac' | 'pk' | 'animal' | 'sum'
export interface ResultProp {
  result: (number | string)[];
  SumBsBorder?: number;
  BsBorder?: number;
  size?: string[] | string;
  time?: string;
  issue?: string;
  leftWidth?: string;
  showTyp?: 'number' | 'pk'[];
  showLeft?: boolean;
  showTip?: { [k in any]: boolean };
}

export const defProp = {
  leftWidth: '200rpx',
  showLeft: true,
  showSum: true,
  size: '52rpx'
};
const numTab = { tab: 'number' as LotteryTabHistoryStr, name: '<t=号码' };
const pknumTab = { tab: 'number' as LotteryTabHistoryStr, name: '<t=动物' };
const sizeTab = { tab: 'size' as LotteryTabHistoryStr, name: '<t=大小' };
const oddevenTab = { tab: 'oddeven' as LotteryTabHistoryStr, name: '<t=单双' };
const pk = { tab: 'pk' as LotteryTabHistoryStr, name: '<t=龙虎斗' };
export const tabTyps: {
  [k in string]: {
    tab: LotteryTabHistoryStr;
    name: string;
  }[];
} = {
  BTSSC: [numTab, sizeTab, oddevenTab, pk], // animalTab
  SSC: [numTab, sizeTab, oddevenTab, pk], // animalTab
  PK10: [numTab, sizeTab, oddevenTab, pk],
  C11X5: [numTab, sizeTab, oddevenTab],
  KLSF: [numTab, sizeTab, oddevenTab, pk],
  KC3: [numTab],
  C3D: [numTab, sizeTab, oddevenTab],
  LHC: [numTab /*, zodiacTab*/],
  RGBALL: [numTab /*, zodiacTab*/],
  LUK28: [numTab, pk],
  PK6: [pknumTab, sizeTab, oddevenTab, pk]
};

export const pkResult = (result: (number | string)[], typeCode: string) => {
  switch (typeCode) {
    case 'SSC': {
      return result.map((D0, i) => result.slice(i + 1).map((X) => (+X == +D0 ? 0 : +D0 > +X ? 1 : -1)));
    }
    case 'BTSSC': {
      return result.map((D0, i) => result.slice(i + 1).map((X) => (+X == +D0 ? 0 : +D0 > +X ? 1 : -1)));
    }
    case 'LUK28': {
      return [result.map((D0, i) => result.slice(i + 1).map((X) => (+X == +D0 ? 0 : +D0 > +X ? 1 : -1))).reduce((acc, curr) => acc.concat(curr), [])];
    }
    case 'PK10': {
      const D0 = result.slice(0, 5);
      const D1 = result.slice(5).reverse();
      return [D1.map((X, i) => (+D0[i] > +X ? 1 : -1))];
    }
    case 'PK6': {
      const D0 = result.slice(0, 3);
      const D1 = result.slice(3).reverse();
      return [D1.map((X, i) => (+D0[i] > +X ? 1 : -1))];
    }
    case 'KLSF': {
      return result.map((D0, i) => result.slice(i + 1).map((X) => (+X == +D0 ? 0 : +D0 > +X ? 1 : -1)));
    }
    default: {
      return [result];
    }
  }
};

export function signFun(start: number, end: number) {
  const da = [];
  while (end >= start) {
    da.push(start++);
  }
  return da;
}

export const signs: {
  [k in string]: number[];
} = {
  BTSSC: signFun(0, 9),
  SSC: signFun(0, 9),
  PK10: signFun(1, 10),
  C11X5: signFun(1, 11),
  KLSF: signFun(1, 20),
  KC3: signFun(1, 6),
  C3D: signFun(0, 9),
  LHC: signFun(1, 49),
  LUK28: signFun(0, 27),
  RGBALL: signFun(0, 9),
  PK6: signFun(1, 6)
};
