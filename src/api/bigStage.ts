import { uapi as request } from './axios';

let lastGetHomeSelfAt = 0;
let lastGetHomeSelfPromise: ReturnType<typeof request> | null = null;

// 大舞台-自己首页信息
export function getHomeSelf() {
	const now = Date.now();
	if (lastGetHomeSelfPromise && now - lastGetHomeSelfAt < 1000) {
		return lastGetHomeSelfPromise;
	}
	lastGetHomeSelfAt = now;
	lastGetHomeSelfPromise = request({
		url: '/v2/stage_dynamic_home_self',
		method: 'POST'
	});
	return lastGetHomeSelfPromise;
}
// 大舞台-他人首页信息
export function getHomeOther(data: { Uid: number }) {
	return request({
		url: '/v2/stage_dynamic_home_uid',
		method: 'POST',
		data
	});
}
// 大舞台-获取官方背景墙图片
export function getOfficialBgImg() {
	return request({
		url: '/v2/stage_dynamic_official_image/list',
		method: 'POST'
	});
}
// 大舞台-设置背景图
export function setBgImg(data: { Image: string }) {
	return request({
		url: '/v2/stage_user_set_image',
		method: 'POST',
		data
	});
}
// 大舞台-设置个性签名
export function setSignature(data: { Content: string }) {
	return request({
		url: '/v2/stage_user_set_content',
		method: 'POST',
		data
	});
}
// 大舞台-设置对所有人是否可见
export function setVisibility(data: { IsVisible: boolean }) {
	return request({
		url: '/v2/stage_user_set_isVisible',
		method: 'POST',
		data
	});
}
// 大舞台-添加动态
export function addDynamic(data: any) {
	return request({
		url: '/v2/stage_dynamic_add',
		method: 'POST',
		data
	});
}
// 大舞台-自己的动态列表
export function getSelfDynamicList(data: { Idx: number; Size: number }) {
	return request({
		url: '/v2/stage_dynamic_self_page',
		method: 'POST',
		data
	});
}
// 大舞台-他人动态列表
export function getOtherDynamicList(data: { Uid: number; Idx: number; Size: number }) {
	return request({
		url: '/v2/stage_dynamic_uid_page',
		method: 'POST',
		data
	});
}
// 大舞台-消息列表
export function getUnreadList() {
	return request({
		url: '/v2/stage_dynamic_unread_list',
		method: 'POST'
	});
}
// 大舞台-消息清空
export function setReadMsg() {
	return request({
		url: '/v2/stage_dynamic_set_read',
		method: 'POST',
		data: {
			Typ: 0
		}
	});
}
// 动态信息
export function getStageInfoApi() {
	return request({
		url: '/v2/stage_info',
		method: 'POST'
	});
}
// 获取官方动态头像、官方动态背景图、热门图标
export function getStageMaterialApi() {
	return request({
		url: 'v2/stage_material',
		method: 'POST'
	});
}
// 获取打赏规则
export function getStageDynamicRewardCfgApi(data) {
	return request({
		url: 'v2/stage_dynamic_reward_cfg',
		method: 'POST',
		data
	});
}
