// type EventName = 'onFocusGained' | 'onFocusLost' | 'registerClick' | 'login' | 'logout' | 'register' | 'rechargeClick' | 'recharge' | 'postMessage' | 'openWindow';

import { openWebView } from './openWebView';

interface JSBridge {
  onFocusGained: () => void;
  onFocusLost: () => void;
  registerClick: () => void;
  login: () => void;
  logout: () => void;
  register: () => void;
  rechargeClick: () => void;
  recharge: () => void;
  postMessage: (data: string, val?: string) => void;
  openWindow: () => void;
}

type EventName = keyof JSBridge;

interface EnhanceWindow extends Window {
  jsBridge: JSBridge;
  webkit: {
    messageHandlers: {
      jsBridge: JSBridge;
    };
  };
}

class Bridge {
  isApp: boolean;
  constructor() {
    this.isApp = !!(window as unknown as EnhanceWindow).jsBridge || !!(window as unknown as EnhanceWindow).webkit?.messageHandlers?.jsBridge;
  }

  isIos(): boolean {
    const userAgent = navigator.userAgent;
    const isAppleDevice = /iPad|iPhone|iPod/.test(userAgent);
    const hasIosBridge = !!(window as unknown as EnhanceWindow).webkit?.messageHandlers?.jsBridge;
    return hasIosBridge || isAppleDevice;
  }

  isAndroid(): boolean {
    const userAgent = navigator.userAgent;
    const isAndroidDevice = /Android/i.test(userAgent);
    const hasAndroidBridge = !!(window as unknown as EnhanceWindow).jsBridge;
    return hasAndroidBridge || isAndroidDevice;
  }

  private _invoke(eventName: EventName, params: { domain: string }) {
    console.log('...触发了', eventName, JSON.stringify(params));
    if (this.isApp) {
      // const orgin = location.origin;
      try {
        if (params.domain) {
          if ((window as unknown as EnhanceWindow)?.webkit?.messageHandlers?.jsBridge) {
            return (window as unknown as EnhanceWindow).webkit.messageHandlers.jsBridge.postMessage(JSON.stringify({ eventName, ...params }));
          }
          return (window as unknown as EnhanceWindow)?.jsBridge.postMessage(eventName, JSON.stringify({ ...params }));
        }
      } catch (error) {
        console.log('调用APP外部方法失败');
      }
    }
    return null;
  }

  // public trackEvent(eventName: EventName, params: object) {
  //   return this._invoke(eventName, { params });
  // }

  public openUrl(url: string, call?: Function) {
    try {
      if (plus) {
        return openWebView(url);
      }
    } catch (error) {
      if (this.isApp) {
        this._invoke('openWindow', { domain: url });
        return;
      }
    }
    if (call) {
      return call();
    }
    return window.open(url);
  }

  public openH5Url(url: string, isHtml = false, call?: () => void) {
    // #ifdef APP-PLUS
    openWebView(url, isHtml);
    // #endif

    // #ifdef H5
    try {
      //存在 plus
      if (typeof plus !== 'undefined') {
        return openWebView(url, isHtml);
      } else {
        if (!this.isApp) {
          // h5
          if (isHtml) {
            const bolb = new Blob([url], { type: 'text/html' });
            url = URL.createObjectURL(bolb);
          }
          return window.open(url);
        } else {
          // app 壳
          if (!isHtml) {
            this._invoke('openWindow', { domain: url });
            return;
          }
        }
        // 非uniapp打包 是地址 也是存在埋点
      }
    } catch (error) {}

    if (call) {
      //外面处理
      call();
      return;
    }
    // #endif
  }

  showBut(mWebview: PlusWebviewWebviewObject) {
    // 创建可拖动按钮
    const injectJS = `(function () {
  const close_cus = document.querySelector('#close_cus_0001');
  if (close_cus) {
    return;
  }

  var button = document.createElement('div');
  button.id = 'close_cus_0001';
  button.style.cssText =
    'position: fixed; width: 30px; height: 30px; bottom: 30px; right: 20px; border-radius: 50%;' +
    'display: flex; justify-content: center; align-items: center; font-size: 18px; color: #fff; cursor: pointer; user-select: none; z-index: 999999999';
  button.innerHTML = '<svg t="1739933388169" class="icon" style="width:30px; height:30px" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5152" width="50" height="50"><path d="M512 0c281.6 0 512 230.4 512 512s-230.4 512-512 512-512-230.4-512-512 230.4-512 512-512z m-6.4 467.2L345.6 307.2c-12.8-12.8-32-12.8-44.8 0-12.8 12.8-12.8 32 0 44.8L460.8 512l-160 160c-12.8 12.8-12.8 32 0 44.8 12.8 12.8 32 12.8 44.8 0l160-160 160 160c12.8 12.8 32 12.8 44.8 0 12.8-12.8 12.8-32 0-44.8L550.4 512 704 352c12.8-12.8 12.8-32 0-44.8-12.8-12.8-32-12.8-44.8 0L505.6 467.2z" fill="#17abe3" p-id="5153"></path></svg>';
  document.body.appendChild(button);

  // 监听点击事件 -> 关闭 WebView
  button.addEventListener('click', function () {
    plus.webview.currentWebview().close();
  });

  // 监听拖动事件
  let startX, startY, moveX, moveY;
  let buttonX = window.innerWidth - 70;
  let buttonY = window.innerHeight - 100;

  button.style.right = window.innerWidth - 20 + 'px';
  button.style.bottom = '50px';

  button.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  });

  button.addEventListener('touchmove', function (e) {
    moveX = e.touches[0].clientX - startX;
    moveY = e.touches[0].clientY - startY;

    // 更新按钮的位置
    buttonX += moveX;
    buttonY += moveY;

    // 获取屏幕宽高
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    // 限制按钮的位置，避免被拖到屏幕外
    const buttonWidth = 50;
    const buttonHeight = 50;

    // 限制按钮X轴和Y轴的位置范围
    buttonX = Math.min(Math.max(buttonX, 0), screenWidth - buttonWidth);
    buttonY = Math.min(Math.max(buttonY, 0), screenHeight - buttonHeight);

    // 更新按钮的样式
    button.style.right = screenWidth - buttonX - buttonWidth + 'px';
    button.style.bottom = screenHeight - buttonY - buttonHeight + 'px';

    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  });
})();
    `;

    // 在 WebView 内部执行 JavaScript
    return setInterval(() => {
      mWebview.evalJS(injectJS);
    }, 1000);
  }
  /**
   * @param url 适用plus 打开内置webview
   */
  public openWebview(url: string, isHtml?: boolean) {
    const mWebview = plus.webview.create('', 'game_data_' + Date.now(), {
      top: '0px',
      left: '0px',
      right: '0px',
      bottom: '0px',
      popGesture: 'none'
    });
    if (isHtml) {
      mWebview.loadData(
        `
        <!DOCTYPE html>
          <html lang="en">
          <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title></title>
          </head>
          <body>
              <div id="gamePage"></div>
              <script>
                  (function(){
                      document.getElementById('gamePage').innerHTML = '${url}';
                      const scripts = Array.from(document.getElementsByTagName('script'));
                      scripts.forEach((script) => {
                          const newScript = document.createElement('script');
                          newScript.textContent = script.textContent;
                          script.parentNode.replaceChild(newScript, script);
                      });
                  })();
                </script>
          </body>
        </html>`,
        { mimeType: 'text/html', encoding: 'utf-8' }
      );
    } else {
      mWebview.loadURL(url);
    }
    mWebview.show();
    plus.navigator.setFullscreen(true);
    plus.screen.unlockOrientation();
    const mTime = this.showBut(mWebview);
    mWebview.addEventListener('close', () => {
      plus.screen.lockOrientation('portrait-primary');
      plus.navigator.setFullscreen(false);
      clearInterval(mTime);
    });
  }
}

export default Bridge;
