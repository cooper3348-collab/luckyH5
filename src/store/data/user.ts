import { userTokenRefreshGate } from '@/utils/tokenRefreshGate';
import { canRecharge, changeDefaultCurrency, getUserInfo, getWalletList, hasWithdrawPassword, refreshToken, userQuit } from '@/api/user';
import { defineStore } from 'pinia';
import { useWebview } from './webview';
import { useConfig } from './config';
import { creactPostMessage } from '@/hooks/h5webview';
import { imgSrc } from '@/api/axios';
import Decimal from 'decimal.js';

export const useUser = defineStore('app-user-data', {
  state() {
    return {
      user: {
        Currency: uni.getStorageSync('plusCurrency') || 'CNY',
        Unit: '￥'
      } as OUserInfo,
      tokens: {
        Token: uni.getStorageSync('app-token') || '',
        RefreshToken: uni.getStorageSync('app-refresh-token') || ''
      } as OLogin,
      saveTime: uni.getStorageSync('app-token-time') || 0,
      signTyp: '' as '' | 'in' | 'up' | 'game' | 'up1' | 'forgot',
      Account: '',
      Password: '',
      RealName: '',
      SmsCode: '',
      showService: false,
      showOddMul: false,
      showMess: false,
      showMulCode: '',
      showWebAppDown: false,
      mess: '' as string,
      messError: [] as number[],
      hasWithdrawPass: false,
      digitalData: {} as any,
      loadToken: false,
      bankIndex: 0,
      apiRows: [] as Array<(token: string) => void>,
      wallet: [] as OWalletList[],
      walletLoad: false,
      Call: {} as { [key in 'suc' | 'close']?: () => void }
    };
  },
  getters: {
    getToken(store): OLogin {
      return store.tokens;
    },
    isLogin(store): boolean {
      return !!store.tokens.Token;
    },

    getUserImg(store) {
      const url = (store.user?.Head || '').includes('v1/') ? imgSrc(store.user.Head) : `@/static/lottery/me/head/${this.user.Head || 0}.png`;
      return url;
    },
    getSign(store) {
      return store.signTyp;
    },
    getService(store) {
      return store.showService;
    },
    getWebAppDown(store) {
      return store.showWebAppDown;
    },
    getWalletItem(store) {
      const o = { Image: '', Balance: 0, Code: '' };
      return (currency: string = store.user.Currency) => {
        return store.wallet.find((wallet) => wallet.Code == currency) || o;
      };
    },
    Balance(store) {
      const o = { Image: '', Balance: 0, Code: '' };
      return (store.wallet.find((wallet) => wallet.Code == store.user.Currency) || o).Balance;
    }
  },
  actions: {
    async apiWallet() {
      if (!this.walletLoad && this.tokens.Token) {
        this.walletLoad = true;
        try {
          const res = await getWalletList();
          if (res?.status?.Code == 'ES_1000') {
            this.wallet = res?.data || [];
          }
        } catch (error) { }
        this.walletLoad = false;
      }
    },

    async apiRechargeInfo() {
      if (!this.tokens.Token) return;
      const x = await canRecharge();
      if (x?.status?.Code == 'ES_1000') {
        this.mess = x?.data?.mess || '';
        this.messError = x?.data?.errors || [];
      }
      const res = await hasWithdrawPassword();
      if (res?.data) {
        this.hasWithdrawPass = res.data.HasWithdrawPass;
      }
    },

    async apiUser(bool = true) {
      if (this.tokens.Token) {
        const res = await getUserInfo();
        if (res?.status?.Code == 'ES_1000') {
          this.user = res.data;
          this.user.Unit = "￥"
          this.tokens.Account = this.user.Account;
          this.tokens.UID = this.user.Id;
          uni.setStorageSync('plusCurrency', this.user.Currency);
          // #ifdef APP-PLUS
          uni.$emit('app-console-switch', !!this.user.ConsoleSwitch);
          // #endif
          // #ifdef H5
          if (!import.meta.env.DEV) {
            window.dispatchEvent(new CustomEvent('ConsoleSwitch', { detail: { type: this.user.ConsoleSwitch ? 'eruda-init' : 'eruda-destroy' } }));
          }

          // #endif
        }
        if (bool) {
          this.apiWallet().then();
        }
      }
    },
    setUser(tokens: OLogin, upinfo = false) {
      this.tokens = tokens;
      uni.setStorageSync('app-token', tokens.Token);
      uni.setStorageSync('app-refresh-token', tokens.RefreshToken);
      this.saveTime = Date.now();
      uni.setStorageSync('app-token-time', this.saveTime + 8 * 6e4);
      if (!upinfo || !tokens.Account) {
        this.apiUser();
      }
    },
    upWallet(Currency: string, bool = true) {
      if (this.user.Currency === Currency) return;
      this.user.Currency = Currency;
      uni.setStorageSync('plusCurrency', Currency);
      if (bool) {
        return changeDefaultCurrency({ CurrencyCode: this.user.Currency }).then((X) => {
          const { send } = creactPostMessage();
          send({ typ: 'update-currency', currency: Currency });
        });
      }
    },
    async apiToken(isSend = true) {
      const token = uni.getStorageSync<string>('app-token') || '';
      if (!token) return '';
      const due = Number(uni.getStorageSync('app-token-time'));
      if (due && due > Date.now()) return token;
      const refresh = uni.getStorageSync<string>('app-refresh-token') || '';
      if (!refresh) throw new Error('缺少刷新凭据，请重新登录');
      return userTokenRefreshGate.run(token + ':' + refresh, async () => {
        const result = await refreshToken({ Token: token, RefreshToken: refresh });
        // 刷新期间已切换账号或重新登录，禁止旧响应覆盖新会话。
        if (uni.getStorageSync('app-token') !== token) return uni.getStorageSync('app-token') || '';
        if (result?.status?.Code !== 'ES_1000') {
          if (result?.status?.Code === 'ES_1002') await this.clearUser();
          throw new Error('登录续期失败，请稍后重试');
        }
        if (!result.data?.Token || !result.data?.RefreshToken) throw new Error('登录续期响应不完整');
        this.setUser({ ...this.tokens, ...result.data }, true);
        if (isSend) {
          const { send } = creactPostMessage();
          send({ typ: 'update-token', token: result.data.Token, rToken: result.data.RefreshToken, saveTime: Date.now() });
        }
        return result.data.Token;
      });
    },
    popupSign(type: '' | 'in' | 'up' | 'game' | 'up1' | 'forgot' = '', loginClose?: () => void, close?: () => void) {
      this.signTyp = type;
      if (close) {
        this.Call.close = close;
      }
      if (loginClose) {
        this.Call.suc = loginClose;
      }
      // const mWv = useWebview();
      // if (type) {
      //   // mWv.addPop('login_popup');
      // } else {
      //   // mWv.subPop('login_popup');
      //   if (this.tokens.Token) {
      //     //通知嵌入
      //     if (!this.Call.suc) {
      //       // const { send } = creactPostMessage();
      //       // send({
      //       //   typ: 'update-token',
      //       //   token: this.tokens.Token,
      //       //   rToken: this.tokens.RefreshToken,
      //       //   saveTime: this.saveTime
      //       // });
      //     } else {
      //       this.Call.suc();
      //     }
      //   } else {
      //     this.Call.close?.();
      //   }
      //   delete this.Call['suc'];
      //   delete this.Call['close'];
      // }
    },
    async clearUser() {
      this.tokens = {} as OLogin;
      this.user = { Currency: uni.getStorageSync('plusCurrency') || 'CNY', Unit: '￥' } as OUserInfo;
      this.wallet = [];
      uni.removeStorageSync('app-token');
      uni.removeStorageSync('app-refresh-token');
      uni.removeStorageSync('app-token-time');
      const mC = useConfig();
      mC.setNavName('CUSTOMHOME');
    },
    async logout() {
      await userQuit()
      const save = uni.getStorageSync('prefers-color-scheme');
      const popup_Date = uni.getStorageSync('popup_Date');
      const saveLogin = uni.getStorageSync('save-login');
      const gameOut = uni.getStorageSync('out');
      const audio_but_play = uni.getStorageSync('audio_but_play');
      const registerCode = uni.getStorageSync('registerCode');
      const registerUid = uni.getStorageSync('registerUid');
      const registerAgentUid = uni.getStorageSync('registerAgentUid');
      const registerPromoId = uni.getStorageSync('registerPromoId');
      const pushNotice = uni.getStorageSync('pushNotice');
      const hasLoadedBefore = uni.getStorageSync('hasLoadedBefore');

      uni.clearStorageSync();
      if (hasLoadedBefore) {
        uni.setStorageSync('hasLoadedBefore', hasLoadedBefore);
      }
      if (popup_Date) {
        uni.setStorageSync('popup_Date', popup_Date);
        uni.setStorageSync('popup_Date_out', this.user.Account);
      }
      if (saveLogin) {
        uni.setStorageSync('save-login', saveLogin);
      }
      if (gameOut) {
        uni.setStorageSync('out', gameOut);
      }
      if (pushNotice) {
        uni.setStorageSync('pushNotice', pushNotice);
      }
      if (save) {
        uni.setStorageSync('prefers-color-scheme', save);
      }
      if (registerCode) {
        uni.setStorageSync('registerCode', registerCode);
      }
      if (registerUid) {
        uni.setStorageSync('registerUid', registerUid);
      }
      if (registerAgentUid) {
        uni.setStorageSync('registerAgentUid', registerAgentUid);
      }
      if (registerPromoId) {
        uni.setStorageSync('registerPromoId', registerPromoId);
      }
      if (audio_but_play) {
        uni.setStorageSync('audio_but_play', audio_but_play);
      }
      this.clearUser().then(() => { });
      this.$reset();
    },
    getRebatePer(value: string) {
      return new Decimal(parseFloat(value))
        .mul(new Decimal(100)) // 替换为实际变量名
        .toFixed(1);
    },
    getMaxRebatePer(odd: number, maxRebate: number, rebateOdd: number) {
      const rebate = new Decimal(odd).minus(new Decimal(maxRebate).times(rebateOdd)).mul(new Decimal(2)).toFixed(3);

      // // 保留三位小数，不四舍五入
      // const truncated = Math.floor(rebate * 1000) / 1000;
      //
      // // 转换为字符串并去掉末尾的 0
      // let str = truncated.toString();

      // // 如果包含小数点，去掉末尾的 0
      // if (str.includes('.')) {
      //   str = str.replace(/\.?0+$/, ''); // 去掉末尾的 0 和小数点
      // }
      return rebate;
    },
    getTermRebatePer(value: string, max: string, odd: string = '1000') {
      return new Decimal(parseFloat(odd) * 2)
        .minus(new Decimal(parseFloat(max)).minus(new Decimal(parseFloat(value))).mul(new Decimal(parseFloat(odd) * 2)))
        .toFixed(3);
    },
    getRebate() {
      const diff = 0.1;
      const rebate = parseFloat(this.user.Rebate) * 100;
      const reList: number[] = [];
      if (rebate > 0) {
        const numActions = Math.round(rebate / diff);
        for (let i = 0; i <= numActions; i++) {
          const value = new Decimal(rebate)
            .minus(new Decimal(i).times(new Decimal(diff))) // 替换为实际变量名
            .div(100)
            .toDecimalPlaces(3) // 保留 3 位小数
            .toNumber(); // 转换为原生数字
          // 保留三位小数，不四舍五入
          const truncated = Math.floor(value * 1000) / 1000;
          if (truncated >= 0) {
            // 转换为字符串并去掉末尾的 0
            let str = truncated.toString();

            // 如果包含小数点，去掉末尾的 0
            if (str.includes('.')) {
              str = str.replace(/\.?0+$/, ''); // 去掉末尾的 0 和小数点
            }
            reList.push(parseFloat(str));
          }
        }
      }
      return reList;
    }
  }
});
