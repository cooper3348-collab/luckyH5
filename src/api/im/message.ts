//消息类型
export enum EMsgTyp {
  MSG_TYP_AUTH = 1,
  MSG_TYP_SYNC = 2, //消息同步
  MSG_TYP_FRIEND = 3, //好友消息
  MSG_TYP_GROUP = 4, //群消息消息
  MSG_TYP_ROOM_SUBSCRIBE = 5, //订阅房间
  MSG_TYP_ROOM_UNSUBSCRIBE = 6, //取消房间订阅
  MSG_TYP_HAS_ARRIVE = 7, //消息送达
  MSG_TYP_HAS_READ = 8, //消息已读
  MSG_TYP_HEARTBEAT = 9, //心跳
  MSG_TYP_GROUP_MSG_HAS_READ = 10, //群消息已读
  MSG_TYP_NOTICE = 11, // 公告
  MSG_TYP_DEL = 12, //删除消息
  MSG_TYP_ENTER_GROUP_NOTICE = 13, //进通告
  MSG_TYP_EXIT_GROUP_NOTICE = 14, //出群通告
  MSG_TYP_SHARE_FRIEND = 15, //分享好友消息
  MSG_TYP_SHARE_GROUP = 16, //分享群消息
  MSG_TYP_FRIEND_DEL = 17 //是好友聊天删除吧
}

//消息内容类型
export enum EMsgContentType {
  MSG_CONTENT_TYP_TEXT = 1, //文本消息
  MSG_CONTENT_TYP_IMG = 2, //图片消息
  MSG_CONTENT_TYP_AUDIO = 3, //语音文件
  MSG_CONTENT_TYP_VIDEO = 4, //视频文件
  MSG_CONTENT_TYP_RED_PACKET = 5 //红包消息
}

// 消息接受状态
export enum EMsgState {
  MSG_STATE_NORMAL = 0, //发成功
  MSG_STATE_NO_AUTH = 1, //未鉴权
  MSG_STATE_INVALID_TOKEN = 2, //Token无效
  MSG_STATE_NO_FRIEND = 3, //不是好友
  MSG_STATE_NO_IN_GROUP = 4, //不在群里
  MSG_STATE_UNSUBSCRIBE_ROOM = 5, //不在群里
  MSG_STATE_SENSITIVE_WORD = 6, //触发敏感词
  MSG_STATE_SYSTEM_ERR = 7, //系统错误
  MSG_STATE_USER_BANNED = 8, //会员禁言
  MSG_STATE_GROUP_USER_BANNED = 9, //群会员禁言
  MSG_STATE_GROUP_BANNED = 10, //群禁言
  MSG_STATE_GROUP_TO_MANY = 11, //达到群消息发送频率
  MSG_STATE_GROUP_RECHANGE_LIMIT = 12, //未达到群单日充值最低额要求
  MSG_STATE_GROUP_LIMIT = 13, //未达到群单日投注最低额要求
  MSG_STATE_USER_NO_MATCH = 14 //ws连接异常
}

export interface Msg {
  ReqId: string; // 请求id，幂等
  Sender: string; // 发送者账号
  Receiver: string; // 接收者账号，好友账号或群编码
  AtAccount?: string; // @账号
  MsgTyp: number; // 消息类型 EMsgTyp
  ContentType?: number; // 消息类型 EMsgContentType
  UserDefType?: number; // 用户自定义类型，用于自定义Content展示方式，例如分享注单
  Content?: string | any; // 消息内容类型
  SendAt: number; //发送时间
  Token?: string;
}
export interface MsgRsp {
  ReqId: string; // 请求id，幂等
  State: number; // EMsgState
}

export interface SyncMsgReq {
  MsgTyp: number; // 消息类型 固定：MSG_TYP_SYNC
  SyncTyp: number; // 1:好友消息 2:群消息
  StartMsgId: number; //开始消息ID,0最后一页开始
  PageIdx: number; //第几页 <0 开始位置往前 >0 开始位置往后
  PageSize: number; //一页大小
  Sender: string;
  Partner: string; //好友账号或群编码
}
export interface SyncMsgRsp {
  PageInfo: SyncMsgReq; //原样返回
  HasMore: boolean; //是否还有消息
  MsgList: Msg[]; //消息列表
}
