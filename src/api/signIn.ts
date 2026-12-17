import { uapi as request } from './axios';

// 获取签到活动信息
export function getSignInInfoApi() {
	return request({
		url: '/v1/activity_checkin_info',
		method: 'POST'
	});
}
// 用户签到信息
export function getSignInUserApi() {
	return request({
		url: '/v1/activity_checkin_user_info',
		method: 'POST'
	});
}
// 签到记录列表
export function getSignInListApi() {
	return request({
		url: '/v1/activity_checkin_record_list',
		method: 'POST'
	});
}
// 签到
export function signInApi() {
	return request({
		url: '/v1/activity_checkin',
		method: 'POST'
	});
}
// 补签
export function signInMakeUpApi(data) {
	return request({
		url: '/v1/activity_checkin_make_up',
		method: 'POST',
		data
	});
}