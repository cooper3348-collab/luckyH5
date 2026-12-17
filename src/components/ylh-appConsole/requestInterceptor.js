// utils/requestInterceptor.js
import { ref, readonly } from 'vue';
const _apiLogs = ref([]); // 响应式数组
export const apiLogs = readonly(_apiLogs); // 只读暴露，防止外部修改

export function hijackRequest() {
  uni.addInterceptor("request", {
    invoke: (args) => {
      const start = Date.now();
      const originalComplete = args.complete;
      args.complete = (res) => {
        if(args.url.includes('v2/add')) return;
        _apiLogs.value.push({
          url: args.url,
          method: args.method,
          header: args.header,
          data: args.data,
          time: new Date().toLocaleTimeString(),
          duration: Date.now() - start,
          response: {
            statusCode: res.statusCode,
            data: res.data,
          },
          showAll: false
        });
        originalComplete?.(res);
      };
    },
  });
}

export function clearLogs() {
  _apiLogs.value = [];
}

export function expandPutaway(index) {
    _apiLogs.value[index].showAll = !_apiLogs.value[index].showAll;
}