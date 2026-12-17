import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
import lunisolar from 'lunisolar';
import { computed } from 'vue';

function getHKTime() {
    return dayjs().utc().add(8, 'hour').format('YYYY-MM-DD HH:mm:ss')
}

/**
 * 将各种格式的时间字符串统一解析为安全的 Date 对象。
 * 兼容安卓 WebView 对 "YYYY-MM-DD HH:mm:ss" 带空格格式解析不一致的问题：
 * 先用 dayjs 解析（跨端一致），解析失败则回退到当前港时。
 */
function parseSafeDate(mDate?: string): Date {
    if (!mDate) return new Date(getHKTime().replace(' ', 'T'));
    // 用 dayjs 解析，避免安卓 WebView 对空格分隔日期格式的解析差异
    const d = dayjs(mDate);
    if (!d.isValid()) return new Date(getHKTime().replace(' ', 'T'));
    // 转为 ISO 格式再构造 Date，确保所有安卓内核行为一致
    return new Date(d.format('YYYY-MM-DDTHH:mm:ss'));
}

export function shengxiao() {
  const images: { [k: string]: string } = {
    MOUSE: '鼠',
    OX: '牛',
    TIGER: '虎',
    RABBIT: '兔',
    DRAGON: '龙',
    SNAKE: '蛇',
    HORSE: '马',
    SHEEP: '羊',
    MONKEY: '猴',
    CHICKEN: '鸡',
    DOG: '狗',
    PIG: '猪'
  };

  const FFTs = {
    year: 2020,
    sx: [
      'MOUSE', //一岁
      'PIG',
      'DOG',
      'CHICKEN',
      'MONKEY',
      'SHEEP',
      'HORSE',
      'SNAKE',
      'DRAGON',
      'RABBIT',
      'TIGER',
      'OX'
    ]
  };

  function FFTArrs(mDate?: string) {
    const arrs: { [k: number]: number[] } = {};
    let i = 0;
    while (i < 49) {
      const key = i % 12;
      if (arrs[key]) {
        arrs[key].push(++i);
      } else {
        arrs[key] = [++i];
      }
    }
    // 用统一安全解析，避免安卓 WebView 对非标准日期字符串解析失败
    const tempDate = parseSafeDate(mDate);
    if (tempDate.getHours() === 23) {
      tempDate.setHours(22);
    }
    const safeDateStr = dayjs(tempDate).format('YYYY-MM-DDTHH:mm:ss');
    const nYear = lunisolar(safeDateStr).lunar.year;
    // start 非法（NaN/负数）时兜底为当前港时重算，防止解析异常导致映射错乱
    let start = (nYear - FFTs.year) % 12;
    if (!Number.isFinite(start) || start < 0) {
      const fallbackYear = lunisolar(getHKTime().replace(' ', 'T')).lunar.year;
      start = (fallbackYear - FFTs.year) % 12;
    }
    const shengxs: string[] = FFTs.sx.slice(-start).concat(...FFTs.sx.slice(0, -start));
    const data: { [n: string]: number[] } = {};
    shengxs.forEach((x, idx) => {
      data[x] = arrs[idx];
    });
    return data;
  }
  // 根据 MOUSE
  const sxKey = computed(() => (code: string) => code.split(/\_/g).pop() || '');
  // 根据 数字
  const numKey = computed(() => (num: number, date?: string) => {
    const yearNum = FFTArrs(date);
    for (const key in yearNum) {
      if (Object.prototype.hasOwnProperty.call(yearNum, key)) {
        const element = yearNum[key];
        if (element.includes(num)) {
          return key;
        }
      }
    }
    return '';
  });
  return {
    images,
    yearNum: FFTArrs(),
    sxKey,
    numKey
  };
}
