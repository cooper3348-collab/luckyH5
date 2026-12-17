// utils/useQuery.ts
import { ref } from 'vue';
import { onLoad as uniOnLoad } from '@dcloudio/uni-app';

type QueryParams = Record<string, any>;
type OnLoadCallback = (options: Record<string, any>) => void;

/**
 * 统一获取页面 query 参数，支持 H5（同步）和 App/小程序（onLoad 异步）
 * @param onLoadCallback 可选，在参数获取后执行的回调
 * @returns query 响应式对象
 */
export function useQuery(onLoadCallback?: OnLoadCallback) {
  const query = ref<QueryParams>({ Type: 'friend' });

  uniOnLoad((options?: Record<string, any>) => {
    query.value = options || {};
    if (onLoadCallback) onLoadCallback(options || {});
  });

  return query;
}
