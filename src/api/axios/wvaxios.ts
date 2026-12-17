// import  { AxiosRequestConfig } from 'axios';

function uniToAxiosConfig(config: UniApp.RequestOptions): any {
  const axiosConfig: any = {
    url: config.url,
    method: (config.method || 'GET') as any,
    headers: config.header || {},
    timeout: config.timeout || 15000,
    responseType: (config.responseType as any) || 'json'
  };

  // GET 请求用 params，其他用 data
  if ((config.method || 'GET').toUpperCase() === 'GET') {
    axiosConfig.params = config.data;
  } else {
    axiosConfig.data = config.data;
  }

  return axiosConfig;
}
