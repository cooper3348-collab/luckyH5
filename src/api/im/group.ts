import { im as imapi } from "../axios";

export interface userInfo {
  Account: string; //账号
  Name: string; //名称
  Head: string; //头像
  NickName: string; //昵称
  Gender: number; //性别
}
export interface friendList {
  Count: number; //总条数
  List: userInfo[]; //好友列表
}

// /v1/im_user_list 会员列表
export function getUserList(page: { Idx: number; Size: number }) {
  return imapi({
    url: "/v1/im_user_list",
    method: "POST",
    data: page,
  });
}
export interface groupInfo {
  Name: string; //群组名称
  AvatarUrl: string; //头像
  Introduction: string; //简介
  UserAccount: string[]; ////会员账号列表，不包含创建者
}

// /v1/im_group_create // 创建群聊
export function createGroup(data: groupInfo) {
  return imapi({
    url: "/v1/im_group_create",
    method: "POST",
    data,
  });
}

export interface pullUserToGroupReq {
  GroupCode: string; //群组编码
  UserAccount: string[]; //会员账号列表
}

// /v1/im_group_pull_user 拉会员进群
export function pullUserToGroup(data: pullUserToGroupReq) {
  return imapi({
    url: "/v1/im_group_pull_user",
    method: "POST",
    data: data,
  });
}
// 移除群成员
export function removeGroupUser(data: pullUserToGroupReq) {
  return imapi({
    url: "/v1/im_group_remove_user",
    method: "POST",
    data,
  });
}

// /v1/im_enter_group 会员进群
export function UserEnterGroup(GroupCode: string) {
  return imapi({
    url: "/v1/im_enter_group",
    method: "POST",
    data: { GroupCode },
  });
}

// /v1/im_enter_group 会员退群
export function UserExitGroup(GroupCode: string) {
  return imapi({
    url: "/v1/im_exit_group",
    method: "POST",
    data: { GroupCode },
  });
}


// 获取群列表V2
export function getGroupListV2(data: groupListReq) {
  return imapi({
    url: '/v2/im_group_list',
    method: 'POST',
    data: data
  });
}

// 获取群列表V2
export function getPerm() {
  return imapi({
    url: '/v2/im_has_create_group',
    method: 'POST',
  });
}

// 获取群列表V2消息
export function getGroupUserInfoList(data:{ GroupCode: string }) {
  return imapi({
    url: '/v2/im_group_user_info',
    method: 'POST',
    data: data
  });
}
// 删除私聊消息记录
export function delFriendMsg(data:{ FriendAccount:String,MsgId:String }) {
  return imapi({
    url: '/v1/im_del_myself_friend_hismsg',
    method: 'post',
    data: data
  });
}
// 设置是否显示群用户数量
export function imSetGroupMsgCnt(data:{ Enable: boolean,GroupCode:String  }) {
  return imapi({
    url: '/v1/im_set_group_usercnt',
    method: 'POST',
    data: data
  });
}
// 设置是否显示群用户
export function imSetGroupUser(data:{ Enable: boolean,GroupCode:String }) {
  return imapi({
    url: '/v1/im_set_group_user',
    method: 'POST',
    data: data
  });
}


// 删除群消息记录
export function delChatGroupMsg(data:{ GroupCode:String }) {
  return imapi({
    url: '/v2/im_del_cur_chat_group',
    method: 'POST',
    data: data
  });
}

export interface groupListReq {
  Idx: number; //分页
  Size: number;
}
export interface groupDetail {
  Code: string; // 群组编码
  Name: string; // 群组名称
  AvatarUrl: string; // 群组头像
  Introduction: string; // 群组简介
  UserNum: number; // 群组人数
  BShare: boolean; // 群组人数
  Background: string;
  Extra: string;
  AnimationLvl: number;
  UnReadCnt: number;
  Banned: boolean;
  ShowGroupUser: boolean;
  ShowGroupUserCnt: boolean;
  Msg: {
    ReqId: string;
    Sender: string;
    Receiver: string;
    AtAccount: string;
    MsgTyp: number;
    ContentType: number;
    UserDefType: number;
    Content: string;
    SendAt: number;
    MctId: number;
  };
}

export interface groupListRsp {
  Count: number; //总条数
  Rows: groupDetail[]; //群信息
}
// 获取群列表
export function getGroupList(data: groupListReq) {
  return imapi({
    url: "/v1/im_group_list",
    method: "POST",
    data: data,
  });
}

export interface groupUserInfo {
  Account: string; //账号
  Pinyin: string; //拼音
  Name: string; //名称
  Head: string; //头像
  NickName: string; //昵称
  Gender: number; //性别
  MemberType: number; //类型 1.群主 2.管理员 3.普通成员
  State: number; //状态 1.正常 2.禁言
}
// /v1/im_group_user_list 获取群成员列表 响应：groupUserInfo[]
export function getGroupUserList(GroupCode: string, State?: number) {
  return imapi({
    url: "/v1/im_group_user_list",
    method: "POST",
    data: { GroupCode, State },
  });
}
// 获取群成员列表分页 int // 0:不区分禁言状态 1:未被禁言 2:已被禁言
export function getGroupUserPage(data: {
  GroupCode: string;
  State?: 0 | 1 | 2;
  Account?: string;
  Idx: number;
  Size: number;
}) {
  return imapi({
    url: "/v1/im_group_user_page",
    method: "POST",
    data,
  });
}
// 获取群管理员
export function getGroupAdmin(data: { GroupCode: string }) {
  return imapi({
    url: "/v1/im_group_admin",
    method: "POST",
    data,
  });
}

// /v1/im_dissolve_group 解散群
export function dissolveGroup(GroupCode: string) {
  return imapi({
    url: "/v1/im_dissolve_group",
    method: "POST",
    data: { GroupCode },
  });
}

export interface bannedReq {
  GropCode: string; //群编码
  Typ: number; // 1.会员禁言 2.全群禁言
  UserAccount?: string; //Typ为1时，禁言的会员账号；Typ为2时，省略
}

export interface queryStateReq {
  GropCode: string; //群编码
  UserAccount: string; //会员账号
}

// /v1/im_group_banned  禁言的接口
export function groupBanned(data: bannedReq) {
  return imapi({
    url: "/v1/im_group_banned",
    method: "POST",
    data: data,
  });
}

// /v1/im_group_del_banned  禁言解禁接口
export function delGroupBanned(data: bannedReq) {
  return imapi({
    url: "/v1/im_group_del_banned",
    method: "POST",
    data: data,
  });
}
// 查询群成员状态
export function getGroupUserState(data: queryStateReq) {
  return imapi({
    url: "/v1/im_group_user_state",
    method: "POST",
    data,
  });
}
// 查询群成员状态
export function getGroupState(data: { GropCode: string }) {
  return imapi({
    url: "/v1/im_group_state",
    method: "POST",
    data,
  });
}

export interface delMsgReq {
  GropCode: string; //群编码
  MsgId: string[]; //消息体的ReqId
}

// /v1/im_group_delmsg 管理员删除指定消息
export function delGroupMsg(data: delMsgReq) {
  return imapi({
    url: "/v1/im_group_delmsg",
    method: "POST",
    data: data,
  });
}
