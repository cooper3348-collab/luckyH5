import { createI18n } from 'vue-i18n';
import createHmrUpdateLang from './hmr';
import { baseUrl } from '@/api/axios';
import zh from '../../locale/langs/zh-Hans.json';
import { useConfig } from '@/store';
import { MctLang } from '@/api/user';

/**
 * 配置语言说明
 * 语言更新 使用后台配置对应 系统配置->商户多语言设置
 * 目前需要依赖H5配置路径json 路径======>  [根目录/locale/' + 【接口的Code值】 + '.json]
 * 命名规则 ====> 接口的Code 如果是zh 就需要h5那边需要配置   locale目录下 创建json文件 zh.json
 * 目前项目仅提供  根目录/locale/langs/zh-Hans.json  如果部署请把  zh-Hans.json 内容复制到对应内容下
 */

export async function initLang() {
  const mConfig = useConfig();
  /**
   * 获取配置语言
   */
  const data = await MctLang();
  mConfig.mctLang = data.data;
  await mConfig.apiSys('DEFAULT_LANG');
  if (!uni.getStorageSync<string>('app-locale')) {
    try {
      await mConfig.apiSys('DEFAULT_LANG');
      if (!mConfig.getSys('DEFAULT_LANG')) {
        const langs = mConfig.getSys('DEFAULT_LANG');
        uni.setStorageSync('app-locale', langs);
      } else {
        uni.setStorageSync('app-locale', mConfig.getSys('DEFAULT_LANG'));
      }
    } catch (error) {}
  }
  // 读取重试次数配置，缓存中已有则直接用，否则远端拉取
  let langTransCnt = parseInt(mConfig.getSys('LANG_TRANS_CNT'));
  if (isNaN(langTransCnt) || langTransCnt < 0) {
    await mConfig.apiSys('LANG_TRANS_CNT');
    langTransCnt = parseInt(mConfig.getSys('LANG_TRANS_CNT'));
    if (isNaN(langTransCnt) || langTransCnt < 0) langTransCnt = 0;
  }

  const locale = uni.getStorageSync<string>('app-locale');
    // #ifdef H5
    uni.setLocale(locale)
   // #endif
    console.log("123122312312312");
  return await setI18nLocale(locale, langTransCnt);
}

const i18n = createI18n({
  locale: 'zh-cn', // 默认语言
  fallbackLocale: 'zh-cn',
  legacy: false, // Composition API 模式
  globalInjection: false,
  messages: {
    'zh-cn': zh
  },
  // 关闭 fallback 的警告
  silentFallbackWarn: true,
  // 关闭所有未找到 key 的警告
  missingWarn: true
});

function isLangChanged(oldData: any, newData: any): boolean {
  const oldKeys = Object.keys(oldData);
  const newKeys = Object.keys(newData);
  if (oldKeys.length !== newKeys.length) return true;
  for (const key of newKeys) {
    if (oldData[key] !== newData[key]) return true;
  }
  return false;
}

createHmrUpdateLang((data) => {
  const locale = i18n.global.locale.value;
  const oldData = i18n.global.getLocaleMessage(locale);
  if (import.meta.env.DEV) {
    if (isLangChanged(oldData, data)) {
      console.log('[i18n] updated:', locale);
      i18n.global.setLocaleMessage(locale, data);
    }
  }else{
    i18n.global.setLocaleMessage(locale, data);
  }

});


export function getLangApi(): string {
  return uni.getStorageSync<string>('app-locale') || useConfig().getSys('DEFAULT_LANG') || 'zh-cn';
}

export async function setI18nLocale(locale_id?: string, retryCount: number = 0) {
  locale_id = locale_id || getLangApi();
  const maxAttempts = 1 + Math.max(0, retryCount);
  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {

      let url = baseUrl + '/locale/' + locale_id + '.json?t=' + Date.now();
      // #ifdef H5
      if (import.meta.env.DEV) {
        url = window.origin + '/locale/langs/zh-Hans.json?t=' + Date.now();
      }
      // #endif

      const json = (await uni.request({
        url,
        method: 'GET',
        dataType: 'text',
        header: { 'Content-Type': 'application/json' }
      })) as { data: string };
      const msg = typeof json.data == 'string' ? JSON.parse(json.data) : json.data;
      if (msg) {
        i18n.global.locale.value = locale_id;
        // 远端语言包可能落后于本地包，中文以本地包兜底缺失的 key
        i18n.global.setLocaleMessage(locale_id, locale_id.includes('zh') ? { ...zh, ...msg } : msg);
        uni.setStorageSync('app-locale', locale_id);
        return true;
      }
    } catch (error) {
      lastError = error;
    }
  }

  // 全部尝试结束后 APP-PLUS 中文兜底
  // #ifdef APP-PLUS
  if (locale_id.includes('zh')) {
    i18n.global.locale.value = locale_id;
    i18n.global.setLocaleMessage(locale_id, zh);
    uni.setStorageSync('app-locale', locale_id);
    return true;
  }
  // #endif

  console.log('[i18n] setI18nLocale failed:', locale_id, 'attempts:', maxAttempts, 'lastError:', lastError);

  // // 默认英文报错
  // uni.showModal({
  //   title: 'Update ' + locale_id + ' language failed',
  //   content:
  //     'Your network may be experiencing some issues, please check your connection. If the network is normal, you can contact customer service to add it. We apologize for the inconvenience!',
  //   showCancel: false,
  //   confirmText: 'OK'
  // });
  return false;
}

export default i18n;
//绑定当前获取i18nT
const i18nT = i18n.global.t.bind(i18n);
// 重写
i18n.global.t = function (key, values = {}) {
  const json = (values || {}) as Record<string, any>;
  let str = i18nT(key, { ...json });
  // #ifdef APP-PLUS
  const keys = Object.keys(json);
  if (keys.length) {
    str = str.replace(/\{\s*(\w+)\s*\}/g, (_, key) => {
      return json[key] ?? `{${key}}`;
    });
  }
  // #endif
  return str;
};

export const t = i18n.global.t;
