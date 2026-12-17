import { useWebview } from '@/store';
import { v4 } from 'uuid';
// #ifdef H5 || WEB

function createWorker() {
  const workerAxios = new Worker(new URL('./webWorker.ts', import.meta.url), { type: 'module' });
  workerAxios.onmessage = function (e) {
    const { uuid, data, error, type } = e.data;
    try {
      switch (type as 'axios' | 'funStr') {
        case 'axios': {
          console.log(data, '[[[[[[[[[[[[[[[[[[[');
          console.log({ uuid });

          uni.$emit(uuid, { uuid, data: !data ? { status: 400 } : data });
        }
        case 'funStr':
          {
            const res = data;
            uni.$emit(uuid, res);
          }
          break;
      }
    } catch (error) {
      console.log(error, '=======');
    }
  };

  return {
    // 仅做计算的
    openFunStr(uuid: string, funStr: string) {
      workerAxios.postMessage({
        type: 'funStr',
        uuid,
        data: funStr
      });
    },
    //做异步请求
    openAxios(uuid: string, config: any) {
      workerAxios.postMessage({
        type: 'axios',
        uuid,
        data: config
      });
    }
  };
}
const { openFunStr, openAxios } = createWorker();

// #endif

function uniToAxios(config: UniApp.RequestOptions) {
  const method = (config.method || 'GET').toUpperCase();

  const axiosConfig: any = {
    url: config.url,
    method,
    headers: config.header || {},
    timeout: config.timeout || 15000,
    responseType: config.responseType || 'json'
  };

  if (method === 'GET') {
    axiosConfig.params = config.data;
  } else {
    axiosConfig.data = config.data;
  }
  const uuid = 'axios_' + v4();
  const res = new Promise((res) => {
    const callback = (data: { uuid: string; data: any; error: any }) => {
      console.log(data, 'data.data.status');
      res({
        statusCode: data.data.status,
        ...(data.data || { data: { Code: 'ES_9999', Msg: 'woker api err' } })
      });
      uni.$off(uuid, callback);
    };
    uni.$on(uuid, callback);
  });
  // #ifdef APP-PLUS
  const wvAll = plus.webview.getWebviewById('wokerAllId');
  const mWebView = useWebview();
  if (mWebView.worker) {
    console.log('axiso_worker  发了');
    wvAll.evalJS(`WVNameMessage("axiso_worker", ${JSON.stringify({ uuid, config: axiosConfig })})`);
    setTimeout(() => {
      uni.$emit(uuid, { uuid, error: '超时了', data: { status: 400 } });
    }, config.timeout || 20000);
  } else {
    uni
      .request(config)
      .then((x) => {
        uni.$emit(uuid, { uuid, data: { ...x } });
      })
      .catch(() => {
        uni.$emit(uuid, { uuid, error: '超时了', data: { status: 400 } });
      });
  }
  // #endif
  // #ifdef H5 || WEB
  openAxios(uuid, axiosConfig);
  // #endif
  return res;
}

export async function workersAxios(config: UniApp.RequestOptions) {
  /* 测试过了网络线程请求接口会更卡一点点 */
  const mWv = useWebview();
  return await uniToAxios(config);
}

export function funStr<T>(str: string) {
  const uuid = 'fun_' + v4();
  const workerFun = new Promise((res) => {
    const callback = (data: T) => {
      res(data);
      uni.$off(uuid, callback);
    };
    uni.$on(uuid, callback);
  });

  // #ifdef APP-ANDROID
  const wvAll = plus.webview.getWebviewById('wokerAllId');
  plus.storage.setItemAsync(
    uuid,
    str,
    () => {
      wvAll.evalJS(`WVNameMessage("fun_worker", ${JSON.stringify({ uuid })})`);
    },
    () => {
      //一般不会有问题
      uni.$emit(uuid, '');
    }
  );
  // #endif

  // #ifdef APP-IOS
  (async () => {
    uni.$emit(uuid, await new Function('()=>' + str)());
  })();
  // #endif

  // #ifdef WEB||H5
  openFunStr(uuid, str);
  // #endif

  return workerFun;
}

export function debounceAsync<F extends (...args: any[]) => Promise<any>>(fn: F, delay = 300) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: Promise<ReturnType<F>> | null = null;

  return function (...args: Parameters<F>) {
    if (timer) clearTimeout(timer);

    pending = new Promise((resolve, reject) => {
      timer = setTimeout(async () => {
        try {
          const result = await fn(...args);
          resolve(result);
        } catch (err) {
          reject(err);
        }
      }, delay);
    });

    return pending;
  };
}
