// 临时诊断工具：排查 iOS 首次权限弹窗后首页不刷新问题，定位后需整体删除
const STORAGE_KEY = '__net_debug_logs__';
const MAX_LOGS = 300;

interface LogEntry {
  t: string;
  tag: string;
  data?: string;
}

let logs: LogEntry[] = [];
let loaded = false;

const safeStringify = (data: unknown): string => {
  if (data === undefined) return '';
  if (typeof data === 'string') return data;
  try {
    return JSON.stringify(data);
  } catch (e) {
    return String(data);
  }
};

const ensureLoaded = () => {
  if (loaded) return;
  loaded = true;
  try {
    const raw = uni.getStorageSync(STORAGE_KEY);
    if (raw) logs = JSON.parse(raw);
  } catch (e) {
    logs = [];
  }
};

const persist = () => {
  try {
    uni.setStorageSync(STORAGE_KEY, JSON.stringify(logs));
  } catch (e) {
    // 存储失败（容量不足等）不影响主流程
  }
};

export const netLog = (tag: string, data?: unknown) => {
  ensureLoaded();
  logs.push({ t: new Date().toISOString().slice(11, 23), tag, data: safeStringify(data) });
  if (logs.length > MAX_LOGS) logs.splice(0, logs.length - MAX_LOGS);
  persist();
};

export const getNetLogsText = (): string => {
  ensureLoaded();
  if (!logs.length) return '(暂无日志)';
  return logs.map((l) => `[${l.t}] ${l.tag}${l.data ? ' ' + l.data : ''}`).join('\n');
};

export const clearNetLogs = () => {
  logs = [];
  persist();
};
