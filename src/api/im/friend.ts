import { im as imapi } from "../axios";

export interface userInfo {
  Account: string; //账号
  Name: string; //名称
  Head: string; //头像
  NickName: string; //昵称
  Gender: number; //性别
  Remark: string;
  IsUp: boolean;
}
export interface friendList {
  Count: number; //总条数
  List: userInfo[]; //好友列表
}

// /v1/im_friend_list // 好友列表
export function getFriendList(page: {
  Idx: number;
  Size: number;
  Account?: string;
}) {
  return imapi({
    url: "/v1/im_friend_list",
    method: "POST",
    data: page,
  });
}
// 群筛选好友入群
export function getGroupAddUser(data: {
  Key?: string;
  State?: 1 | 2;
  GropCode: string;
  Page: { Idx: number; Size: number };
}) {
  return imapi({
    url: "/v1/im_user_page",
    method: "POST",
    data,
  });
}

// 好友消息
export function getMsgFriendlist(page: { Idx: number; Size: number }) {
  return imapi({
    url: "/v1/im_has_msg_friend_list",
    method: "POST",
    data: page,
  });
}

// /v1/im_add_friend 添加好友申请
export function addFriend(user: { Uid: number; Account: string }) {
  return imapi({
    url: "/v1/im_add_friend",
    method: "POST",
    data: user,
  });
}

export interface applyList {
  Id: number; //会员ID
  Account: string; //账号
  Name: string; //名称
  Head: string; //头像
  NickName: string; //昵称
  Gender: number; //性别
}

// /v1/im_friend_apply_list 好友申请列表
export function applyFriendList() {
  return imapi({
    url: "/v1/im_friend_apply_list",
    method: "POST",
  });
}

// /v1/im_agree_friend 同意成为好友
export function agreeFriendApply(id: number) {
  return imapi({
    url: "/v1/im_agree_friend",
    method: "POST",
    data: { Uid: id },
  });
}

// /v1/im_refuse_friend 拒绝成为好友
export function refuseFriendApply(id: number) {
  return imapi({
    url: "/v1/im_refuse_friend",
    method: "POST",
    data: { Uid: id },
  });
}

// /v1/im_del_friend 删除好友
export function delFriend(Account: string) {
  return imapi({
    url: "/v1/im_del_friend",
    method: "POST",
    data: { Account },
  });
}

// /v1/im_set_friend_remark 设置好友备注
export function setUserRemark(Account: string, Remark: string) {
  return imapi({
    url: "/v1/im_set_friend_remark",
    method: "POST",
    data: { Account, Remark },
  });
}

export function delFriendMsg(data: { FriendAccount: string; MsgId: string[] }) {
  return imapi({
    method: "POST",
    url: "/v1/im_friend_msg_recall",
    data,
  }) as Promise<{
    data: ReqData<ORedPacketList[]>;
  }>;
}

export function authFriendMsg() {
  return imapi({
    method: "POST",
    url: "/v1/im_friend_msg_recall_auth",
  }) as Promise<{
    data: ReqData<{ IsAuth: boolean /* IsAuth 可撤回 */ }>;
  }>;
}
