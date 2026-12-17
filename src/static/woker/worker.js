// 注意：Worker 内无法直接引用外部 axios CDN，所以要用 importScripts
importScripts('./axios.min.js');

self.onmessage = async function (e) {
  const { type, id, config } = e.data;
  if (type === 'axios') {
    try {
      const response = await axios(config);
      // 返回数据给主线程
      self.postMessage({
        data: JSON.stringify({
          success: true,
          id,
          data: {
            data: response.data,
            status: response.status,
            headers: response.headers
          }
        })
      });
    } catch (err) {
      self.postMessage({ data: JSON.stringify({ success: false, id, error: err.message }) });
    }
  }
};
