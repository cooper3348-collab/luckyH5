import { t } from '@/i18n';
import { getList, statistical } from '../fb';
import { getFbCfb } from '@/api/user';

const fbUrlList = [
  '/v1/match/getMatchListWithResults',
  '/v1/match/getList',
  '/v1/match/getMatchDetail',
  '/v1/order/batchBetMatchMarketOfJumpLine',
  '/v1/match/matchResultPage',
  '/v1/topic/teamStatList',
  '/v1/match/matchCount',
  '/v1/order/cashOut/bet',
  '/v1/match/statistical',
  '/v1/match/queryMatchByRecommend',
  '/v1/order/cashOut/price',
  '/v1/order/bet/list',
  '/v1/sportRule/list'
];

const currencyMap = {
  CNY: 1,
  USD: 2,
  EUR: 3,
  GBP: 4,
  HKD: 5,
  TWD: 6,
  MYR: 7,
  SGD: 8,
  THB: 9,
  VND: 10,
  KRW: 11,
  JPY: 12,
  PHP: 13,
  IDR: 14,
  INR: 15,
  AUD: 16,
  MMK: 17,
  COP: 18,
  TZS: 19,
  NGN: 20,
  ZMW: 21,
  BRL: 22,
  MXN: 23,
  RUB: 24,
  EGP: 25,
  PEN: 26,
  BOB: 27,
  PKR: 28,
  BDT: 29,
  UGX: 30,
  ETB: 31,
  ZAR: 32,
  HNL: 33,
  CDF: 34,
  TRY: 35,
  IRR: 36,
  GHS: 37,
  KES: 38,
  ILS: 39,
  CLP: 40,
  KZT: 41,
  KGS: 42,
  TJS: 43,
  TMT: 44,
  UZS: 45,
  LAK: 46,
  BND: 47,
  CAD: 48,
  NZD: 49,
  PLN: 59,
  ARS: 60,
  KHR: 61,
  NIO: 62,
  ZWL: 63,
  IMP: 64,
  LKR: 65,
  XOF: 66,
  NPR: 67,
  PGK: 68,
  USDT: 200,
  BTC: 201,
  ETH: 202,
  LTC: 203,
  DOGE: 204,
  BCH: 205,
  DASH: 206,
  ETC: 207,
  USDC: 208,
  XRP: 209,
  VNDK: 1000,
  IDRK: 1001,
  IRRK: 1003,
  UZSK: 1004,
  LAKK: 1005,
  KRWK: 1007,
  mBTC: 1200,
  mETH: 1201,
  mBCH: 1202,
  mDASH: 1203,
  mETC: 1204,
  mLTC: 1205
};

export const LanguageTypeJSON: { [k in string]: any } = {
  /** ENGLISH */
  'en-US': 'ENG',
  /** CHINESE */
  'zh-CN': 'CMN'
};

const mInter = {
  hz: 0,
  fbTokenKeepAlive: (lang: string) =>
    getList({
      current: 1,
      languageType: LanguageTypeJSON[lang],
      orderBy: 0,
      isPC: true,
      type: 1,
      sportId: 1
    })
      .then((res) => {
        if (res.data?.code == 14010) {
          getFbCfb({ PlatForm: 'H5' }).then((res) => {
            uni.setStorageSync('fb-token', res.data?.Token);
            uni.setStorageSync('fb-apiurl', res.data?.ApiUrl);
          });
        }
        console.log(res);
      })
      .catch(() => {
        if (mInter.hz) {
          clearTimeout(mInter.hz);
          mInter.hz = 0;
        }
      })
};

export async function fbRequest(config: UniApp.RequestOptions) {
  const fbToken = uni.getStorageSync('fb-token');
  let fbApiUrl = uni.getStorageSync('fb-apiurl') || '';
  if (fbApiUrl == '') {
    const tokenRes = await getFbCfb({ PlatForm: 'H5' });
    console.log(tokenRes);
    fbApiUrl = tokenRes.data?.ApiUrl;
    uni.setStorageSync('fb-token', tokenRes.data?.Token);
    uni.setStorageSync('fb-apiurl', tokenRes.data?.ApiUrl);
  }
  let offset = new Date().getTimezoneOffset();
  let h = -(offset / 60);
  let m = offset % 60;
  config.header = { ...config.header };
  if (m < 10) {
    if (h > 0) {
      config.header.timeZone = 'GMT +' + String(h) + ':0' + String(m);
    } else {
      config.header.timeZone = 'GMT ' + String(h) + ':0' + String(m);
    }
  } else {
    if (h > 0) {
      config.header.timeZone = 'GMT +' + String(h) + ':' + String(m);
    } else {
      config.header.timeZone = 'GMT ' + String(h) + ':' + String(m);
    }
  }

  if (fbToken && fbUrlList.includes(config?.url || '')) {
    config.header.Token = fbToken;
    config.header.Authorization = fbToken;
    config.url = fbApiUrl + config.url;
    if (mInter.hz) {
      clearTimeout(mInter.hz);
    }
    const configData = (config.data || {}) as Record<string, string>;
    const fbcurrency = config.header.fbcurrency as keyof typeof currencyMap;
    config.data = {
      ...configData,
      currencyId: 1 //currencyMap[fbcurrency]
    };
    console.log('重置保活时间');
    mInter.hz = setTimeout(mInter.fbTokenKeepAlive, 6e6);
  }
  try {
    const res = (await uni.request(config)) as any;
    if (config.url.includes('get_fb_cfg')) {
      if (mInter.hz) {
        clearTimeout(mInter.hz);
      }
      console.log('重置保活时间');
      mInter.hz = setTimeout(mInter.fbTokenKeepAlive, 6e6);
    }
    if (res.data?.code != '0') {
      if (!(fbUrlList.some((x) => (config?.url || '').includes(x)) && (config?.url || '').includes('getList'))) {
        uni.showToast({
          title: res.data?.status?.Msg || t('请求失败'),
          icon: 'error',
          mask: true
        });
      }
    }
    return res;
  } catch (error) {
    // uni.showToast({
    //   title: t('请求异常'),
    //   icon: 'error',
    //   mask: true
    // });
    console.log('请求异常：' + error);

    return {};
  }
}
