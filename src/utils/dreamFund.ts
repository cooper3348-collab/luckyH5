import { dreamFundRequest } from '@/api/dreamFund';

/** 子页缺少 taskId 时回退到本人最新任务。 */
export async function resolveTaskId(query?: Record<string, any>): Promise<number> {
  const fromQuery = Number(query?.taskId);
  if (fromQuery) return fromQuery;
  const res = await dreamFundRequest('info');
  return res?.status?.Code === 'ES_1000' ? Number(res.data?.Task?.Id) || 0 : 0;
}

/** 兼容方案时间（YYYY-MM-DD HH:mm:ss）与任务时间（RFC3339）。 */
export function parseTime(value?: string | null): Date | null {
  if (!value) return null;
  const text = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) ? value.replace(/-/g, '/') : value;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function fmtTime(value?: string | null, empty = '--'): string {
  const d = parseTime(value);
  if (!d) return empty;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function fmtDate(value?: string | null, empty = '--'): string {
  const d = parseTime(value);
  return d ? `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}` : empty;
}

/** 金额为十进制字符串，只做字符串千分位，不转浮点。 */
export function money(value?: string | number | null, minDecimals = 2): string {
  if (value === null || value === undefined || value === '') return '--';
  // 服务端按币种精度返回尾部0，展示时去掉多余的 0
  const [int, rawDec = ''] = String(value).split('.');
  const dec = rawDec.replace(/0+$/, '');
  const sign = int.startsWith('-') ? '-' : '';
  const digits = int.replace('-', '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${digits}.${dec.padEnd(minDecimals, '0')}`.replace(/\.$/, '');
}

/** 万分比转百分数文本，2000 → 20。 */
export function bpsText(bps?: number): string {
  return String((bps || 0) / 100);
}

export function countdownText(target: Date | null, now: number): string {
  if (!target) return '--';
  const left = Math.max(0, Math.floor((target.getTime() - now) / 1000));
  const d = Math.floor(left / 86400);
  const h = Math.floor((left % 86400) / 3600);
  const m = Math.floor((left % 3600) / 60);
  return `${d}天${pad(h)}:${pad(m)}:${pad(left % 60)}`;
}
