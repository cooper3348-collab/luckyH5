import { uapi as request, imfile as imfileapi } from './axios';

// 获取短信场景配置
export async function getSmsCfgApi() {
    return await request({
        url: '/v1/sms_scene_cfg',
        method: 'GET'
    });
}
// 发送短信验证码

export async function sendSms(data) {
    return await request({
        url: '/v1/sms_send_code',
        method: 'POST',
		data
    });
}
