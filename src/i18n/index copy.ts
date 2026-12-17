import { createI18n } from "vue-i18n";
import createHmrUpdateLang from './hmr';
// #ifdef APP-PLUS
import zhHans from '../../locale/langs/zh-Hans.json';
const jsons: any = {
  'zh-Hans': zhHans
};
// #endif
let messages = {};

// #ifdef APP-PLUS
messages = zhHans;
// #endif

function initLang() {
  let locale = ''; // H5 和小程序通用，返回 'en'、'zh-Hans'、'zh-Hant' 等
  const systemInfo = uni.getSystemInfoSync();
  locale = systemInfo.language || uni.getLocale(); // 返回如 'zh_CN'、'en_US'

  // 格式处理，例如统一为 'zh-Hans', 'en'
  if (locale.startsWith('zh')) {
    locale = locale.includes('Hans') || locale.includes('CN') ? 'zh-Hans' : 'zh-Hant';
  } else if (locale.startsWith('en')) {
    locale = 'en';
  } else {
    locale = 'en'; // 默认值
  }

  console.log('当前系统语言:', locale);

  // 假设你有语言切换方法，比如 i18n.locale
  // i18n.locale = locale;

  return locale;
}

const i18n = createI18n({
  legacy: false, // Composition API 模式
  locale: 'zh-Hans',
  globalInjection: false,
  messages,
  // 关闭 fallback 的警告
  silentFallbackWarn: true,
  // 关闭所有未找到 key 的警告
  missingWarn: false
});

createHmrUpdateLang((data) => {
  console.log(data);
  i18n.global.setLocaleMessage(i18n.global.locale.value, data);
});

export const locales: Record<string, { id: string; lang: string; name: string }> = {
  // 映射接口lang
  'zh-Hans': { id: 'zh-Hans', lang: 'zh-cn', name: '简体中文' },
  // 'zh-Hant': {id:'zh-Hant', lang: 'zh-HK', name: '繁体中文' },
  en: { id: 'en', lang: 'en', name: 'English' },
  vi: { id: 'vi', lang: 'vi', name: 'Tiếng Việt' }
};

export function getLangApi() {
  return locales[uni.getLocale() || 'zh-Hans']?.lang || 'zh-cn';
}

export async function setI18nLocale(locale: string = i18n.global.locale.value) {
  try {
    let messages = {};
    // #ifdef APP-PLUS
    messages = jsons[locale];
    // #endif
    // #ifdef H5
    let url = `../../locale/langs/${locale}.json`;
    messages = await uni
      .request({
        url,
        method: 'GET',
        responseType: 'json'
      })
      .then((x) => x.data as Record<string, string>);
    console.log(messages);

    // #endif
    i18n.global.setLocaleMessage(locale, messages);
  } catch (error) {
    console.log(error, 'lang err');
    i18n.global.setLocaleMessage(locale, {});
  }
  i18n.global.locale.value = locale;
  uni.setLocale(locale);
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
