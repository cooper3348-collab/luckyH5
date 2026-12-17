import { defineStore } from 'pinia';
import { useUser } from './user';
import { useConfig } from './config';
import { useOther } from './other';
import { goBack, goRoute } from '@/utils/route';
import { getLangApi, t } from '@/i18n';
import { baseUrl } from '@/api/axios';
import { useWebview } from './webview';
import sharePopup from '@/pages/view/share/popup.vue';
import { nextTick } from 'vue';
import { VisitAdd } from '@/api/user';
import { getPageKey } from '@/store/data/page';

export const useMsg = defineStore('message', {
  state: () => {
    const bindMsgs = {} as {
      [name in string]: (ev: Record<string, string | number | boolean>) => void;
    };
    return { bindMsgs, uptoken: false };
  },
  actions: {
    delMsg(name: string) {
      delete this.bindMsgs[name];
    },
    addMsg(call: (ev: Record<string, string | number | boolean>) => void, name: string) {
      this.bindMsgs[name] = call;
    },
    rMsg(ev: Record<string, string | number | boolean>) {
      console.log(ev, '来自webview');
      const mUser = useUser();
      const mConfig = useConfig();
      const mOther = useOther();

      const sendToken = () => {
        const { Token, RefreshToken } = mUser.tokens;
        //更新到嵌入
        this.send({ typ: 'update-token', token: Token, rToken: RefreshToken });
      };
      const noTokenSendToken = () => {
        if (mUser.isLogin) {
          sendToken();
        } else {
          mUser.popupSign('in', sendToken, () => {
            uni.showToast({ title: t('登录失败,请登陆后获取更多使用权限!'), icon: 'none' }).then((x) => {
              goBack(1);
            });
          });
        }
      };
      //发送绑定消息
      const names = Object.keys(this.bindMsgs);
      names.forEach((v) => {
        if (typeof this.bindMsgs[v] === 'function') this.bindMsgs[v](ev);
        if (/^one/.test(v)) {
          this.delMsg(v);
        }
      });

      //路由控制
      switch (ev.rtyp) {
        case 'chat-back-home':
          console.log(mConfig.isNavName);
          uni.navigateBack().then(() => {});
          // nextTick(()=>{
          //  setTimeout(()=>{
          //    // #ifdef APP
          //    uni.reLaunch({ url: '/pages/view/index?nav='+mConfig.isNavName });
          //    // #endif
          //    // #ifdef H5
          //    uni.redirectTo({ url: '/pages/view/index?nav='+mConfig.isNavName });
          //    // #endif
          //  },500)
          // })
          break;
        case 'back-home':
          const pages = getCurrentPages();
          let reLa = true;
          if (pages.length > 1) {
            const current = pages[pages.length - 2] as any;
            if (current.route != 'pages/h5page/index') {
              uni.navigateBack().then((r) => {});
              reLa = false;
            }
          }

          if (reLa) {
            // #ifdef APP

            uni.reLaunch({ url: '/pages/view/index?nav=' + mConfig.isNavName });

            // #endif
            // #ifdef H5
            uni.redirectTo({ url: '/pages/view/index?nav=' + mConfig.isNavName });
            // #endif
          }
          break;
        case 'go-city': //娱乐城
          // #ifdef APP
          uni.reLaunch({ url: '/pages/view/index?nav=TAB5' });
          // #endif
          // #ifdef H5
          uni.redirectTo({ url: '/pages/view/index?nav=TAB5' });
          // #endif
          break;
        case 'go-login':
          mUser.popupSign('in', sendToken);
          break;
        case 'go-register':
          mUser.popupSign('up', sendToken);
          break;
        case 'go-service':
          mUser.showService = true;
          break;
        case 'go-lottery':
          goRoute({ url: '/pages/view/lottery', query: { ShowName: t('彩票') } });
          break;
        case 'go-url':
          // #ifdef APP-PLUS
          plus.runtime.openURL(<string>(ev.data || ''), (err) => {
            if (err) {
            }
          });
          // #endif
          break;
        case 'go-activity':
          let nav = '';
          if (mConfig.getNav.some((x) => x.routeId == 'TAB8')) {
            nav = 'TAB8';
          } else if (mConfig.getNav.some((x) => x.routeId == 'TAB3')) {
            nav = 'TAB3';
          }
          // #ifdef APP
          console.log(mConfig.getNav);
          uni.reLaunch({ url: '/pages/view/index?nav=' + nav });
          // #endif
          // #ifdef H5
          uni.redirectTo({ url: '/pages/view/index?nav=' + nav });
          // #endif
          break;
        case 'pop-share':
          const mOthre = useOther();
          mOthre.openPop('themePopPage', {
            message: sharePopup,
            closeClick() {}
          });
          break;
        case 'logout':
          mUser.logout().then();
          break;
        case 'router-change':
          let type = 'H5';
          if (uni.getStorageSync('from')) {
            type = 'TGM';
          }
          // #ifdef APP
          if (uni.getSystemInfoSync().platform == 'IOS') {
            type = 'IAPP';
          } else {
            type = 'APP';
          }
          // #endif
          VisitAdd({
            TraceId: uni.getStorageSync('uuid'),
            FrontPage: getPageKey(ev.data || ''),
            SrcTyp: type
          }).then(() => {});
          break;
      }

      switch (ev.typ) {
        // case 'alert-no-token' /* 嵌入token失败 */:
        case 'no-token' /* 嵌入没有token */:
        case 'time-token' /* 嵌入token过期 */:
          if (this.uptoken) {
            return;
          }
          this.uptoken = true;
          mUser
            .apiToken()
            .then((token) => {
              if (token) {
                sendToken();
              } else {
                mUser.clearUser();
                uni.showToast({ title: t('您当前未登录或登录已过期，请重新登录后继续使用！'), icon: 'none' });
                mUser.popupSign('in', sendToken, () => {
                  if (ev.backHome) {
                    // #ifdef APP
                    uni.reLaunch({ url: '/pages/view/index' });
                    // #endif
                    // #ifdef H5
                    uni.redirectTo({ url: '/pages/view/index' });
                    // #endif
                  }
                });
              }
            })
            .finally(() => {
              this.uptoken = false;
            });
          break;
        case 'refres-token':
          {
            mUser.apiToken().then((res) => {
              this.send({
                typ: 'refres-token',
                data: {
                  status: { Code: res ? 'ES_1000' : 'ES_1003', Msg: t('无效token') },
                  data: {
                    Token: res,
                    RefreshToken: uni.getStorageSync('app-refresh-token'),
                    saveTime: mUser.saveTime
                  }
                }
              });
            });
          }
          break;
        case 'insert-init' /* 初始化埋点 */:
          const { Token, RefreshToken } = mUser.tokens;
          this.send({
            typ: 'init',
            base: baseUrl,
            token: Token,
            rToken: RefreshToken,
            currency: mUser.user.Currency,
            themeColor: '#1bc870',
            filterValue: ' invert(51%) sepia(91%) saturate(417%) hue-rotate(97deg) brightness(104%) contrast(87%)',
            themeRgb: '27, 200, 112',
            saveTime: mUser.saveTime,
            lang: getLangApi()
          });
          break;
        case 'route-token' /* 响应回馈 */:
          if (mUser.isLogin) {
            const { Token, RefreshToken } = mUser.tokens;
            this.send({ typ: 'route-token', token: Token, rToken: RefreshToken, saveTime: mUser.saveTime });
          } else {
            mUser.popupSign('in', undefined, () => {
              this.send({ typ: 'route-token', noToken: true });
            });
          }
          break;
        case 'update-token' /* 来自嵌入更新token */:
          mUser.setUser({
            ...mUser.tokens,
            Token: (ev.token || ev.Token) as string,
            RefreshToken: (ev.rToken || ev.RefreshToken) as string
          });
          break;
      }
    },
    send(msg: Record<string, string | number | boolean>) {
      // #ifdef APP-PLUS
      const mWv = useWebview();
      // #endif
      console.log('send-plus', msg);
      // #ifdef APP-PLUS
      mWv.showIds.forEach((id) => {
        mWv.webviews[id]?.evalJS(`
          try {
            var data = ${JSON.stringify(msg)};
            WVMessage(data);
          } catch (error) { 
            console.log({error});
          }
        `);
      });
      // #endif
      // #ifdef H5
      const iframes = document.querySelectorAll('iframe');
      iframes.forEach((x: any) => {
        try {
          const iframeWin = x.contentWindow as Window;
          iframeWin.postMessage({ type: 'umyInfo', data: msg }, '*');
        } catch (err) {
          console.log(err);
        }
      });
      // #endif
    }
  }
});
