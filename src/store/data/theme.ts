import { defineStore } from 'pinia';
import { DEFAULT_THEME_INDEX_FALLBACK } from '@/api/axios/baseUrlState';

// THEME_CODE -> 样式主题名映射（未命中的 THEME_CODE 保持当前主题不变，兼容旧的 06~10）
export const themeCodeMap: Record<string, string> = {
  THEME_CODE_10: 'electric_purple',
  THEME_CODE_11: 'orange'
};

// 主题名 -> THEME_CODE 反向映射，由 themeCodeMap 反推得到，
// 供 getDefaultThemeCode() 计算"默认 Theme_Code"时使用，避免与 themeCodeMap 出现两份配置
const themeNameToCodeMap: Record<string, string> = Object.fromEntries(
  Object.entries(themeCodeMap).map(([code, name]) => [name, code])
);

// 主题下标顺序，提升到模块级常量，getDefaultThemeCode() 与 state() 共用同一份定义
const themeList = ['light_green', 'deep_green', 'electric_purple', 'orange'] as const;

// 默认主题下标：App 端不存在 ALL_Configs 全局变量，直接访问会抛 ReferenceError，
// 这里必须先做 typeof 判断再取值，取不到则回退 baseUrlState.ts 里的兜底常量
function getDefaultThemeIndex(): number {
  if (typeof ALL_Configs !== 'undefined' && typeof ALL_Configs.defaultThemeIndex === 'number') {
    return ALL_Configs.defaultThemeIndex;
  }
  return DEFAULT_THEME_INDEX_FALLBACK;
}

// 供 config.ts 计算 Nav.Code 冷启动默认值使用，保证 Nav.Code 与 useTheme().theme
// 使用同一份"默认主题下标"逻辑，不会出现两处默认值互相脱节（如一个是紫色一个是橙色）。
// 默认主题下标对应的主题名在 themeCodeMap 里找不到 Code 时（如 light_green/deep_green），
// 回退到历史上一直使用的 'THEME_CODE_10'，不改变旧包现有行为
export function getDefaultThemeCode(): string {
  const name = themeList[getDefaultThemeIndex()];
  return themeNameToCodeMap[name] || 'THEME_CODE_10';
}

// 供无法访问 Pinia store 的模块（如加载时机可能早于 Pinia 激活的纯 .ts 文件）同步读取当前主题，
// 判定逻辑与 state() 里 theme 字段初始值完全一致
export function getCurrentThemeName(): string {
  return (uni.getStorageSync('app-theme') || themeList[getDefaultThemeIndex()]) as string;
}

export const useTheme = defineStore('app-theme', {
  state() {
    // const themeColor = {
    //   light_green: '#1bc870',
    //   deep_green: ''
    // };
    return {
      themeList,
      theme: (uni.getStorageSync('app-theme') || themeList[getDefaultThemeIndex()]) as string
    };
  },
  getters: {
    getTheme(store) {
      return store.theme as 'light_green' | 'deep_green' | 'electric_purple' | 'orange';
    },
    // 布局/交互逻辑与 electric_purple 完全一致的主题（目前含 orange），仅换色换图
    isElectricFamily(store) {
      return store.theme === 'electric_purple' || store.theme === 'orange';
    }
  },
  actions: {
    setTheme(key: string) {
      this.theme = key;
      uni.setStorageSync('app-theme', key);
    }
  }
});
