import { uapi } from './axios';

// export function coopHome(data: { TypAs: CoopHomeData }) {
//   return uapi({ method: 'POST', url: '/v2/notice_un_read', data });
// }
export function coopHome(data: any[]) {
  return uapi({ method: 'POST', url: '/v2/notice_un_read', data: { TypAs: data } });
}

export function noticeSetRead(data: any) {
  return uapi({ method: 'POST', url: '/v2/notice_set_read', data: { Id: data } });
}
// export function coopHome_list() {
//   return uapi({ method: 'POST', url: '/v1/notice_list', data: {  } });
// }

export function promotContact() {
  return uapi({ method: 'POST', url: '/v1/get_promot_contact', data: {} });
}
export function coopIntro() {
  return uapi({ method: 'POST', url: '/v2/coop_intro', data: {} });
}
