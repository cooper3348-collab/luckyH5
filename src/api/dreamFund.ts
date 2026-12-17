import { uapi } from './axios';

/** 查询筑梦基金入口，调用失败时由发现页隐藏新入口。 */
export function dreamFundEntry() {
  return uapi({ url: '/v2/dream_fund_entry', method: 'POST' });
}
/** 调用当前会员的基金操作，商户与会员身份由服务端token确定。 */
export function dreamFundRequest(action: string, data: Record<string, unknown> = {}) {
  return uapi({ url: `/v2/dream_fund_${action}`, method: 'POST', data });
}
