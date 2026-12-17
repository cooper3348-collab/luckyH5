export const getWebView = (
  condition: (webview: { __uniapp_route: string }) => boolean
) => {
  // #ifdef APP-PLUS
  let num = 0;
  return new Promise<PlusWebviewWebviewObject[]>((res) => {
    const getWv = (inter: any) => {

      const cwvs = plus.webview.all() as any;

      if (num++ > 20) {
        clearInterval(inter);
        res(cwvs);
        return;
      }
      const pages = getCurrentPages();
      const AppWebview = pages[pages.length - 1] as any;
      const wvId = AppWebview.$getAppWebview().id || AppWebview.$page.id;
      const mFWv = plus.webview.getWebviewById(wvId);
      if (mFWv) {
        clearInterval(inter);
        res([mFWv]);
      }
    };
    const inter = setInterval(() => {
      getWv(inter);
    }, 500);
    getWv(inter);
  });
  // #endif
};
