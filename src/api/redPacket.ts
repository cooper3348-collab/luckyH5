import { uapi as request } from './axios';

// 获取抢红包活动列表
export function getRedPagketListApi() {
	return request({
		url: '/v2/grab_rp_cfg/list',
		method: 'POST'
	});
}
// 获取抢红包活动规则
export function getRedPagketRuleApi() {
	return request({
		url: '/v2/grab_rp_cfg/desc',
		method: 'POST'
	});
}
// 获取红包详情
export function getRedPagketDetailApi(data: { Id: number }) {
	return request({
		url: '/v2/grab_rp_cfg/info',
		method: 'POST',
		data
	});
}
// 抢红包
export function grabRedPagketApi(data: { Id: number }) {
	return request({
		url: '/v2/grab_rp_cfg/grab',
		method: 'POST',
		data
	});
}
