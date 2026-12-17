const padZero = (num: number) => String(num).padStart(2, '0');


export const formatDateTime = (date: Date | string | number, endOfDay = false) => {
  date = new Date(date);
  const y = date.getFullYear();
  const m = padZero(date.getMonth() + 1);
  const d = padZero(date.getDate());
  const hms = endOfDay ? '23:59:59' : '00:00:00';
  return `${y}-${m}-${d} ${hms}`;
};

export const formatDateStr = (date: Date | string | number) => {
  date = new Date(date);
  const y = date.getFullYear();
  const m = padZero(date.getMonth() + 1);
  return `${y}-${m}`;
};

export const formatDate = (date: Date | string | number) => {
  date = new Date(date);
  const y = date.getFullYear();
  const m = padZero(date.getMonth() + 1);
  const d = padZero(date.getDate());
  return `${y}-${m}-${d}`;
};

export function parseTime(date: Date | string | number) {
    date = new Date(date);
    const Y = date.getFullYear()
    const M = String(date.getMonth() + 1).padStart(2, '0')
    const D = String(date.getDate()).padStart(2, '0')
    const h = String(date.getHours()).padStart(2, '0')
    const m = String(date.getMinutes()).padStart(2, '0')
    const s = String(date.getSeconds()).padStart(2, '0')

    return `${Y}-${M}-${D} ${h}:${m}:${s}`
}



const getThisWeekRange = () => {
  let now = new Date();
  const day = now.getDay();
  if (day === 0) now.setDate(now.getDate() - 1); // 把周日当作周六

  const offset = now.getDay() - 1; // 周一为起点
  const monday = new Date(now);
  monday.setDate(now.getDate() - offset);
  const start = formatDateTime(monday);
  const end = formatDateTime(new Date(), true);
  return [start, end];
};

const getLastWeekRange = () => {
  let now = new Date();
  const day = now.getDay();
  if (day === 0) now.setDate(now.getDate() - 1); // 把周日当作周六

  now.setDate(now.getDate() - 7); // 回到上周
  const offset = now.getDay() - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - offset);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return [formatDateTime(monday), formatDateTime(sunday, true)];
};

export const shortcuts = function (
  keys = ['day', 'yesterday', 'week', 'lastWeek', 'month', 'lastMonth', 'last7Days', 'last30Days', 'nearlyThreeMonth']
) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

  const datas = [
    {
      id: 'day',
      text: '<t=今日',
      value: () => [todayStart, todayEnd]
    },
    {
      id: 'yesterday',
      text: '<t=昨日',
      value: () => {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        return [new Date(d.getFullYear(), d.getMonth(), d.getDate()), new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59)];
      }
    },
    {
      id: 'last7Days',
      text: '<t=近7天',
      value: () => {
        const end = new Date(); // 当前时间
        const start = new Date();
        start.setDate(end.getDate() - 6); // 包含今天，所以是减 29 天
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        return [start, end];
      }
    },
    {
      id: 'week',
      text: '<t=本周',
      value: getThisWeekRange
    },
    {
      id: 'lastWeek',
      text: '<t=上周',
      value: getLastWeekRange
    },
    {
      id: 'last30Days',
      text: '<t=近30天',
      value: () => {
        const end = new Date(); // 当前时间
        const start = new Date();
        start.setDate(end.getDate() - 29); // 包含今天，所以是减 29 天
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        return [start, end];
      }
    },
    {
      id: 'month',
      text: '<t=本月',
      value: () => {
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        return [start, now];
      }
    },
    {
      id: 'lastMonth',
      text: '<t=上个月',
      value: () => {
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59); // 上月最后一天
        return [start, end];
      }
    },
    {
      id: 'nearlyThreeMonth',
      text: '<t=近3个月',
      value: () => {
        const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
        return [start, now];
      }
    }
  ];

  return keys.map((x) => datas.find((c) => c.id === x)) as (
    | {
        id: string;
        text: string;
        value: () => Date[];
      }
    | {
        id: string;
        text: string;
        value: () => string[];
      }
  )[];
};
