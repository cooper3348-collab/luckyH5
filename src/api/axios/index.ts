import { userTokenRefreshGate } from '@/utils/tokenRefreshGate';
import { workersAxios } from '@/hooks/workers';
import { getLangApi, t } from '@/i18n';
import { useTheme, useUser } from '@/store';
import { bootstrapPromise, UA } from './bootstrap';

// baseUrl 状态由独立模块持有，避免与 bootstrap 形成循环依赖。
// 通过 ESM live binding，外部 `import { baseUrl } from '@/api/axios'`
// 在调用时刻仍能读取到 bootstrap 完成后的最新值。
export { baseUrl, imImgUrl, uploadFileUrl } from './baseUrlState';
import { baseUrl, imImgUrl, uploadFileUrl } from './baseUrlState';
import { getDeviceId } from '@/utils/deviceId'

// 开发环境接口请求计数，用于验证tab懒加载效果
let __apiReqCount = 0;

// 需要携带 X-Device-Id 请求头的接口（登录、登录校验、注册）
const DEVICE_ID_HEADER_PATHS = ['/v1/login', '/v1/register'];

// utils/http.ts
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface HttpOptions {
  url: string;
  method?: HttpMethod;
  data?: any;
  header?: any;
  showLoading?: boolean;
}



// 通用
const uApi = '/uapi';
// 文件下载
const imgUrl = '/file';
// 彩票
const lotteryUrl = '/lottery';
// 第三方游戏
const tgameUrl = '/tgame';
// 三方支付
const uPayUrl = '/upay';

const imFileApi = '/imfile';

const imApi = '/im';
const rptApi = '/rpt';

// 使用 getter 让 baseUrl 切换后实时生效
export const WsUrls = {
  get imWs() {
    const b = baseUrl?.startsWith('http')
      ? baseUrl
      : (typeof window !== 'undefined' ? window.origin : baseUrl);
    return b.replace(/^http/, 'ws') + '/im';
  }
};

const tokenKey = 'app-token';

type PrefixType = '' | 'uapi' | 'lottery' | 'tgame' | 'upay' | 'imfile' | 'im' | 'rpt';

function applyPrefix(rawPath: string, prefix: PrefixType): string {
  const path = (rawPath || '').replace(/^\/+/, '');
  switch (prefix) {
    case 'uapi': return baseUrl + uApi + '/' + path;
    case 'lottery': return baseUrl + lotteryUrl + '/' + path;
    case 'tgame': return baseUrl + tgameUrl + '/' + path;
    case 'upay': return baseUrl + uPayUrl + '/' + path;
    case 'imfile': return baseUrl + imFileApi + '/' + path;
    case 'im': return baseUrl + imApi + '/' + path;
    case 'rpt': return baseUrl + rptApi + '/' + path;
    default: return rawPath;
  }
}

// uni.request 本身没有超时保护，App 端从后台长时间挂起恢复后可能永久 pending，这里手动加 abort+超时兜底
const REQUEST_TIMEOUT = 30000;
function requestWithTimeout(config: UniApp.RequestOptions, timeout = REQUEST_TIMEOUT): Promise<any> {
  return new Promise((resolve, reject) => {
    let done = false;
    const task = uni.request({
      ...config,
      success: (res) => {
        if (done) return;
        done = true;
        resolve(res);
      },
      fail: (err) => {
        if (done) return;
        done = true;
        reject(err);
      }
    });
    setTimeout(() => {
      if (done) return;
      done = true;
      try {
        (task as any)?.abort?.();
      } catch (e) { /* noop */ }
      reject(new Error('timeout'));
    }, timeout);
  });
}

async function request(config: UniApp.RequestOptions, bool = false, prefix: PrefixType = '', rawPath = '') {
  if (import.meta.env.DEV) console.log(`[API #${++__apiReqCount}] ${config.url}`);
  // 等待 App 端 baseUrl 引导完成（H5 立即返回）
  // 注意：不在这里触发 runBootstrap()，避免抢跨 useConfig().init() 对 uni.showLoading 的 patch
  await bootstrapPromise;
  // 在 bootstrap 之后再拼接 URL，确保使用最终的 baseUrl
  if (prefix) {
    config.url = applyPrefix(rawPath, prefix);
  }
  config.header = { ...config.header };
  config.header['x-custom-origin'] = baseUrl.includes('http') ? baseUrl : 'https://3rd.lucky999.dev';
  config.header['x-custom-referer'] = baseUrl.includes('http') ? baseUrl + '/' : 'https://3rd.lucky999.dev/';
  if (UA != "") {
    config.header['UA'] = UA;
  }
  const systemInfo = uni.getSystemInfoSync();
  const mTheme = useTheme()
  if (systemInfo.platform === 'ios') {
    config.header['x-platform-typ'] = 'IOS';
  } else if (systemInfo.platform === 'android') {
    config.header['x-platform-typ'] = 'Android';
  } else {
    if (mTheme.isElectricFamily && (config.url.includes('login_hall_game') || config.url.includes('trail_game') || config.url.includes('login_game'))) {
      config.header['x-platform-typ'] = 'IOS';
    } else {
      config.header['x-platform-typ'] = 'PC';
    }
  }
  const mUser = useUser();
  if (!config.url.includes('v1/refresh')) {
    await mUser.apiToken();
  }
  config.header['x-client-type'] = '2';
  config.header.token = config.url.includes('v1/refresh') ? (config.data as any)?.Token : uni.getStorageSync(tokenKey);
  config.header.lang = getLangApi();
  // #ifdef H5
  config.header['x-client-type'] = '1';
  if ((config.url || '').includes('register')) {
    config.header['Register'] = typeof window !== 'undefined' ? window.location.href : '';
  }
  // #endif
  // 登录 / 注册类接口额外携带设备标识，供后台做设备锁与风控。
  // '/v1/login' 同时覆盖 '/v1/login_valid'（登录校验），'/v1/register' 覆盖注册。
  if (DEVICE_ID_HEADER_PATHS.some((path) => (config.url || '').indexOf(path) > -1)) {
    try {
      config.header['X-Device-Id'] = getDeviceId();
    } catch (e) { /* 取不到设备标识时不影响登录流程 */ }
  }
  const diagnosticStartedAt = Date.now();
  try {
    const res = (!bool ? await requestWithTimeout(config) : await workersAxios(config)) as any;
    const resCode = res.data?.status?.Code || 'ES_9999';
    // 刷新失败由共享刷新门控处理，临时错误不触发全局退出或重试。
    if (config.url.includes('v1/refresh')) return res.data;
    // 续期可能先改变后端会话时间；在途旧请求失败不能清除正在续期的登录。
    if ((resCode === 'ES_1001' || resCode === 'ES_1002') && userTokenRefreshGate.isRunning()) return res.data;
    // A delayed response from an older session must not clear a newer login.
    if ((resCode === 'ES_1001' || resCode === 'ES_1002')
      && config.header.token !== uni.getStorageSync(tokenKey)) {
      return res.data;
    }
    if (resCode != 'ES_1000') {
      // 记录业务失败及非标准响应；不输出请求头、参数、完整响应或 URL 查询参数。
      console.error('[API_RESPONSE_FAILED]', JSON.stringify({
        time: new Date().toISOString(),
        method: config.method || 'GET',
        url: (config.url || '').split(/[?#]/)[0],
        httpStatus: res.statusCode ?? null,
        businessCode: typeof resCode === 'string' || typeof resCode === 'number' ? resCode : '[invalid]',
        hasBusinessMessage: Boolean(res.data?.status?.Msg),
        responseType: res.data === null ? 'null' : Array.isArray(res.data) ? 'array' : typeof res.data,
        elapsedMs: Date.now() - diagnosticStartedAt
      }));
      switch (resCode) {
        case 'ES_1002':
          uni.showToast({
            icon: 'none',
            title: t('登录信息已过期！请重新登录')
          });
          mUser.clearUser();
          uni.redirectTo({ url: '/pages/view/home/index' });
          if (mUser.signTyp == '') {
            mUser.popupSign('in');
          }
          break;
        case 'ES_1004':
          if (!((config?.url || '').includes('login_game')
            || (config?.url || '').includes('login_hall_game') || (config?.url || '').includes('grab_rp_cfg/grab') || (config?.url || '').includes('apply_award_new')
          )) {
            uni.showToast({
              icon: 'none',
              title: res.data?.status?.Msg,
              duration: 3000
            });
          } else {
            uni.hideLoading()
          }
          break;
        case 'ES_1001':
          // #ifdef H5
          if (mUser.signTyp == "") {
            uni.showToast({
              icon: 'none',
              title: t('您当前身份为游客，请登录后获得更好体验')
            });
          }
          // #endif
          mUser.clearUser();
          var pages = getCurrentPages();
          var page = pages[pages.length - 1];
          if (page.route != 'pages/view/index' && mUser.signTyp == '') {
            mUser.popupSign('in');
          }
          break;
        default: {
          if (!(
            (config?.url || '').includes('visit_add')
            || (config?.url || '').includes('sys_config')
            || (config?.url || '').includes('login_game')
            || (config?.url || '').includes('login_hall_game')
            || (config?.url || '').includes('login')
            || (config?.url || '').includes('register')
            || (config?.url || '').includes('refresh')
            || (config?.url || '').includes('apply_award_new')
            || (config?.url || '').includes('coop_rebate_promo_simple_list')
          )) {
            uni.showToast({
              icon: 'none',
              title: res.data?.status?.Msg || t('请求失败'),
              duration: 3000
            });
          } else {
            uni.hideLoading()
          }
        }
      }
    }
    return res.data;
  } catch (e) {
    if (!((config?.url || '').includes('visit_add') || (config?.url || '').includes('sys_config') || (config?.url || '').includes('customer_list'))) {
      // 网络失败也输出统一标记，错误原文可能包含敏感 URL，因此只记录错误类型。
      console.error('[API_REQUEST_FAILED]', JSON.stringify({
        time: new Date().toISOString(),
        method: config.method || 'GET',
        url: (config.url || '').split(/[?#]/)[0],
        elapsedMs: Date.now() - diagnosticStartedAt,
        errorType: e instanceof Error ? e.name : typeof e,
        timeout: e instanceof Error && e.message === 'timeout'
      }));
    }

    return {
      data: {},
      status: {
        Code: 'ES_9999',
        Msg: t('请求失败')
      }
    };
  }
}

export function uapi(config: UniApp.RequestOptions, workers = false) {
  return request(config, workers, 'uapi', config.url);
}

export function lottery(config: UniApp.RequestOptions, workers = false) {
  return request(config, workers, 'lottery', config.url);
}

export function tgame(config: UniApp.RequestOptions, workers = false) {
  return request(config, workers, 'tgame', config.url);
}

export function upay(config: UniApp.RequestOptions, workers = false) {
  return request(config, workers, 'upay', config.url);
}

export function imfile(config: UniApp.RequestOptions, workers = false) {
  return request(config, workers, 'imfile', config.url);
}

export function im(config: UniApp.RequestOptions, workers = false) {
  return request(config, workers, 'im', config.url);
}
export function rpt(config: UniApp.RequestOptions, workers = false) {
  return request(config, workers, 'rpt', config.url);
}

export async function uploadFile(dataName = 'file', tempFilePath: string) {
  // 等待 baseUrl 引导完成
  await bootstrapPromise;
  const mUser = useUser();
  return mUser.apiToken().then((token) => {
    return uni
      .uploadFile({
        url: baseUrl + imgUrl + '/v2/upload',
        filePath: tempFilePath,
        method: 'POST',
        name: dataName,
        header: { token, lang: getLangApi() }
      })
      .then((uploadRes) => {
        try {
          const res = JSON.parse(uploadRes.data);
          return res;
        } catch (error) {
          return error;
        }
      });
  });
}

const buildImgUrl = (
  prefix: string,
  url: string = '',
  forcePrefix: boolean = false
) => {
  if (!url) {
    return forcePrefix ? (prefix + '/') : '';
  }
  return prefix + '/' + url.replace(/^\/+/, '');
};

export const imgSrcUrl = (url?: string, forcePrefix: boolean = false) =>
  buildImgUrl(baseUrl, url, forcePrefix);

export const imgSrc = (url?: string, forcePrefix: boolean = false) =>
  buildImgUrl(baseUrl + imgUrl, url, forcePrefix);

export const imImagSrc = (url?: string, forcePrefix: boolean = false) =>
  buildImgUrl(imImgUrl, url, forcePrefix);
