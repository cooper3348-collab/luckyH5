// #ifdef H5 ||WEB

import axios from 'axios';
self.onmessage = async (e: MessageEvent<{ data: any; uuid: string; type: 'axios' | 'funStr' }>) => {
  const { data, uuid, type } = e.data;

  switch (type) {
    case 'axios':
      try {
        const res = await axios(data);
        self.postMessage({
          uuid,
          type,
          data: {
            status: res.status,
            data: res.data,
            headers: res.headers
          }
        });
      } catch (err) {
        self.postMessage({ uuid, type, error: String(err) });
      }
      break;
    case 'funStr':
      {
        try {
          const result = await new Function('return ' + data)();
          self.postMessage({
            uuid,
            type,
            data: result
          });
        } catch (error) {
          console.error(data, '[data]');
          self.postMessage({
            uuid,
            type,
            error: 'js执行失败001'
          });
        }
      }
      break;
  }
};
// #endif
