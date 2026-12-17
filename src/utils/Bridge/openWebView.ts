import { t } from '@/i18n';
import { Injecting } from '../Injecting';

export function openWebView(conten: string, isHtml = false) {
  // #ifdef APP-PLUS
  const pages = getCurrentPages();
  const AppWebview = pages[pages.length - 1] as any;
  const wvId = AppWebview.$getAppWebview().id || AppWebview.$page.id;
  const mFWv = plus.webview.getWebviewById(wvId);
  const mWv = plus.webview.create('', 'webview_' + Date.now(), {
    top: '0px',
    bottom: '0px',
    width: '100%',
    height: '100%'
  });
  mFWv.append(mWv);
  if (isHtml) {
    mWv.loadData(conten, {
      mimeType: 'text/html',
      encoding: 'utf-8'
    });
  } else {
    mWv.loadURL(conten);
  }
  mWv.show();

  mWv.addEventListener('titleUpdate', ({ title }) => {
    try {
      if (title.indexOf('UMY_APP_GAME_EXIT') > -1) {
        uni
          .showModal({
            title: t('关闭提醒'),
            content: t('是否关闭当前页面'),
            showCancel: true,
            confirmText: t('关闭')
          })
          .then((res) => {
            if (res.confirm) {
              mWv.close();
            }
          });
      } else {
        mWv.evalJS(`(${Injecting.toString()})()`);
      }
    } catch (error) {}
  });
  mWv.evalJS(`(${Injecting.toString()})()`);
  plus.navigator.setFullscreen(true);
  plus.screen.unlockOrientation();
  mWv.addEventListener('close', () => {
    plus.screen.lockOrientation('portrait-primary');
    plus.navigator.setFullscreen(false);
  });
  // #endif
}
