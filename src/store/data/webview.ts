import { defineStore } from 'pinia';

export const useWebview = defineStore('app-webview', {
  state() {
    return {
      // iframes: {} as { [id in string]: HTMLIFrameElement },
      webviews: {} as { [id in string]: PlusWebviewWebviewObject },
      timers: {} as { [id in string]: any },
      showIds: new Set<string>(),
      globalPopup: new Set<string>(),
      worker: false
    };
  },
  getters: {
    isWv(store) {
      return (id: string) => !!store.webviews[id];
    },
    getPop(store) {
      return (id: string) => store.globalPopup.has(id);
    }
  },
  actions: {
    addPop(name: string) {
      this.globalPopup.add(name);
      this.hideAll();
    },
    subPop(name: string) {
      this.globalPopup.delete(name);
      if (this.globalPopup.size == 0) {
        this.recoverAll();
      }
    },
    createWv(id: string, url: string) {
      if (this.webviews[id] == undefined) {
        this.webviews[id] = plus.webview.create(url, id, { width: '0', height: '0', softinputMode: 'adjustPan' });
        this.webviews[id].hide(); //默认隐藏
      }

      return this.webviews[id];
    },
    createIframe(id: string, url: string, selector: string) {
      let dom = document.querySelector('#iframe_' + id) as HTMLIFrameElement;
      if (!dom) {
        dom = document.createElement('iframe') as HTMLIFrameElement;
        dom.src = url; //默认隐藏
        dom.id = 'iframe_' + id;
        document.body.appendChild(dom);
        dom.style.border = 'none';
        dom.setAttribute('fullscreen', 'false');
        dom.className = 'p-f z-2 w-[100%] h-[0]';
        dom.style.pointerEvents = 'none';
        dom.style.opacity = '0';
      }
      return {
        show() {
          uni
            .createSelectorQuery()
            .select(selector)
            .boundingClientRect()
            .exec((res) => {
              const rect = res[0];
              if (rect) {
                dom.style.top = rect.top + 'px';
                dom.style.left = rect.left + 'px';
                dom.style.width = rect.width + 'px';
                dom.style.height = rect.height + 'px';
                dom.style.pointerEvents = 'auto';
                dom.style.opacity = '1';
              }
            });
        },
        hide() {
          dom.style.pointerEvents = 'none';
          dom.style.opacity = '0';
        },
        del() {
          dom.remove();
        }
      };
    },
    upInfo(id: string, rect: any) {
      if (this.webviews[id]) {
        this.webviews[id].setStyle({
          top: rect.top + 'px',
          left: rect.left + 'px',
          width: rect.width + 'px',
          height: rect.height + 'px'
        });
      }
    },
    show(id: string) {
      this.showIds.add(id);
      if (this.globalPopup.size == 0) {
        this.webviews[id]?.show('slide-in-left', 300);
      } else {
        this.webviews[id]?.hide(
          'slide-out-right', // 动画类型：向右滑出
          300 // 动画时长
        );
      }
    },
    hide(id: string) {
      this.webviews[id]?.hide(
        'slide-out-right', // 动画类型：向右滑出
        300 // 动画时长
      );
      this.showIds.delete(id);
    },
    hideAll() {
      this.showIds.forEach((id) => {
        this.webviews[id]?.hide(
          'slide-out-right', // 动画类型：向右滑出
          300 // 动画时长
        );
      });
    },
    closeAll() {
      this.showIds.forEach((id) => {
        this.webviews[id]?.close(
          'slide-out-right', // 动画类型：向右滑出
          300 // 动画时长
        );
      });
    },
    recoverAll() {
      this.showIds.forEach((id) => {
        this.webviews[id]?.show();
      });
    },
    remove(id: string) {
      this.webviews[id]?.close();
      delete this.webviews[id];
      if (this.timers[id]) {
        clearInterval(this.timers[id]);
        delete this.timers[id];
      }
    },
    init(id: string, selector: string) {
      uni
        .createSelectorQuery()
        .select(selector)
        .boundingClientRect()
        .exec((res) => {
          const rect = res[0];
          console.log(rect);
          if (rect) {
            this.webviews[id].addEventListener('loaded', () => {
              const vhValue = rect.height / 100;
              let jsCode = `document.documentElement.style.setProperty('--umy-vh', '${vhValue}px');`;
              jsCode += `document.documentElement.style.setProperty('--width', '${rect.width}'); window.dispatchEvent(new Event('resize'));`;
              this.webviews[id].evalJS(jsCode);
            });
            this.upInfo(id, rect);
          }
        });
    },
    bindToDom(id: string, selector: string, interval: number = 500) {
      if (this.timers[id]) clearInterval(this.timers[id]);
      let lastRect: { top: any; left: any; width: any; height: any } | null = null;
      this.timers[id] = setInterval(() => {
        uni
          .createSelectorQuery()
          .select(selector)
          .boundingClientRect()
          .exec((res) => {
            console.log(res);

            const rect = res[0];
            if (
              rect &&
              (!lastRect ||
                rect.top !== lastRect.top ||
                rect.left !== lastRect.left ||
                rect.width !== lastRect.width ||
                rect.height !== lastRect.height)
            ) {
              console.log({ rect });
              this.upInfo(id, rect);
              lastRect = rect;
            }
          });
      }, interval);
    }
  }
});
