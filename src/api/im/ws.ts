import { useUser } from '@/store';
import { v4 as uuidv4 } from 'uuid';
import * as message from './message';
import { t } from '@/i18n';
import { WsUrls } from '@/api/axios';
import UniWebSocketClient from "@/utils/socket";


const msgtyp: any = {
  2: '消息同步',
  3: '好友消息',
  4: '群消息消息',
  5: '订阅房间',
  6: '取消房间订阅',
  7: '消息送达',
  8: '消息已读',
  9: '心跳',
  10: '群消息已读',
  11: '公告',
  12: '删除消息',
  13: '进通告',
  14: '出群通告',
  15: '分享好友消息',
  16: '分享群消息'
};

export interface WS {
  init: (recvMsg: (ws: string) => void) => void;
  open: (fun: any) => void;
  close: () => void;
  re: () => void;
  sendSyncReq: (msg: message.SyncMsgReq) => void;
  sendMsg: (msg: message.Msg) => void;
  setInfo: (fun: (data: { state: -1 | 0 | 1 | 2 | 3; msg: string }) => void) => void;
}
// const delChatWs = () => {
//   () => {
//     const mChat = useChat();
//     mChat.ws = undefined as any;
//   };
// };

export default function WsChat(): WS {
  let onMessage: any = null;

  let openFun: any = null;
  let stateInfo: any;

  function onopen() {
    // let myuuid = uuidv4();
    // let authReq = {
    //   ReqId: myuuid,
    //   Token: mUser.token,
    //   MsgTyp: 1,
    //   SendAt: new Date().getTime()
    // };
    // socket.send(authReq);
    // setTimeout(() => {
    let curGroup = uni.getStorageSync('groupId');
    if (curGroup) {
      let myuuid = uuidv4();
      const mUser = useUser();
      let subScribeGroup = {
        ReqId: myuuid,
        Sender: mUser.user.Account, // 发送者账号
        Receiver: curGroup, // 接收者账号，好友账号或群编码
        MsgTyp: 5, // 消息类型 EMsgTyp
        SendAt: new Date().getTime()
      };
      socket.send(subScribeGroup);
    }
    if (openFun) {
      openFun();
    }
    // }, 100);
  }

  function onmessage(e: any) {

    if (onMessage) {
      onMessage(e.data);
    }
  }

  function onstateInfo(e: any) {
    if (stateInfo) {
      stateInfo(e);
    }
  }

  let lastSocketToken = '';
  async function getToken() {
    const mUser = useUser();
    const token= await mUser.apiToken()
    // 复用统一续期结果更新IM连接，不再让连接一直持有登录时的旧令牌。
    if (token && lastSocketToken && token !== lastSocketToken) {
      socket?.send({ ReqId: uuidv4(), MsgTyp: 1, Sender: mUser.user.Account, Token: token, SendAt: Date.now() });
    }
    lastSocketToken = token;
    const url = WsUrls.imWs + '/v1/ws?token=' + token;
    return { url, token: token };
  }

  let socket = new UniWebSocketClient(onopen, onmessage, getToken, onstateInfo);

  //注册消息回调
  function init(recvMsg: any) {
    function infomsg(wsData: string) {
      try {
        const json = JSON.parse(wsData) as { ReqId: string; State?: message.EMsgState; MsgTyp: message.EMsgTyp };
        let infoMsg = '';
        switch (json.State) {
          case message.EMsgState.MSG_STATE_NORMAL:
            console.log('ws-接收成功');
            break;
          case message.EMsgState.MSG_STATE_NO_AUTH:
            infoMsg = '未鉴权';
            break;
          case message.EMsgState.MSG_STATE_INVALID_TOKEN:
            infoMsg = 'Token无效';
            break;
          case message.EMsgState.MSG_STATE_NO_FRIEND:
            infoMsg = '不是好友';
            break;
          case message.EMsgState.MSG_STATE_NO_IN_GROUP:
            infoMsg = '不在群里';
            break;
          case message.EMsgState.MSG_STATE_UNSUBSCRIBE_ROOM:
            infoMsg = '不在群里';
            break;
          case message.EMsgState.MSG_STATE_SENSITIVE_WORD:
            infoMsg = '触发敏感词';
            break;
          case message.EMsgState.MSG_STATE_SYSTEM_ERR:
            infoMsg = '系统错误';
            break;
          case message.EMsgState.MSG_STATE_USER_BANNED:
            infoMsg = '会员禁言';
            break;
          case message.EMsgState.MSG_STATE_GROUP_USER_BANNED:
            infoMsg = '群会员禁言';
            break;
          case message.EMsgState.MSG_STATE_GROUP_BANNED:
            infoMsg = '群禁言';
            break;
          case message.EMsgState.MSG_STATE_GROUP_TO_MANY:
            infoMsg = '达到群消息发送频率';
            break;
          case message.EMsgState.MSG_STATE_GROUP_RECHANGE_LIMIT:
            infoMsg = '未达到群单日充值最低额要求';
            break;
          case message.EMsgState.MSG_STATE_GROUP_LIMIT:
            infoMsg = '未达到群单日投注最低额要求';
            break;
          case message.EMsgState.MSG_STATE_USER_NO_MATCH:
            close();
            // socket.open();
            break;
          default: {
            console.log(t('suc MsgTyp:'), t(msgtyp[json.MsgTyp]));
          }
        }
        if (infoMsg) {
          uni.showToast({
            title: t(infoMsg),
            position: 'bottom'
          })
        }
      } catch (error) {
        console.log('no json');
      }

      recvMsg(wsData);
    }
    onMessage = infomsg;
  }
  // 打开ws连接
  function open(fun: any) {
    openFun = fun;
    socket.open();
  }

  function re(){
    // socket.handleDisconnect()
    console.log(23)
    socket?.simulatePingTimeout()
  }

  function setInfo(call: (data: { state: -1 | 0 | 1 | 2 | 3; msg: string }) => void) {
    stateInfo = call;
    console.log(123456)
    //showInfo
  }
  // 关闭ws连接
  function close() {
    uni.removeStorageSync('groupId');
    socket?.close(true);
  }

  // 消息同步请求
  function sendSyncReq(msg: message.SyncMsgReq) {
    socket.send(msg);
  }

  // 发送消息 包括好友消息和群消息
  function sendMsg(msg: message.Msg) {
    let message = { ...msg };
    // message.ReqId = myuuid
    if (msg.MsgTyp == 5) {
      uni.setStorageSync('groupId',msg.Receiver);
    }
    socket.send(message);
  }
  return {
    init,
    open,
    close,
    sendSyncReq,
    sendMsg,
    setInfo,
    re,
  };
}
// let onMessage: any = null;

// let openFun: any = null;

// function onopen() {
//   let myuuid = uuidv4();
//   const mUser = useUserStore();
//   let authReq = {
//     ReqId: myuuid,
//     Token: mUser.token,
//     MsgTyp: 1,
//     SendAt: new Date().getTime()
//   };
//   socket.send(authReq);
//   setTimeout(() => {
//     let curGroup = window.localStorage.getItem('groupId');
//     if (curGroup) {
//       let myuuid = uuidv4();
//       let subScribeGroup = {
//         ReqId: myuuid,
//         Sender: mUser.user.Account, // 发送者账号
//         Receiver: curGroup, // 接收者账号，好友账号或群编码
//         MsgTyp: 5, // 消息类型 EMsgTyp
//         SendAt: new Date().getTime()
//       };
//       socket.send(subScribeGroup);
//     }
//     if (openFun) {
//       openFun();
//     }
//   }, 100);
// }

// function onmessage(e: any) {
//   if (onMessage) {
//     onMessage(e.data);
//   }
// }

// let socket = createSocket(WsUrls.imWs + '/v1/ws', onopen, onmessage);

// //注册消息回调
// export function init(recvMsg: any) {
//   onMessage = recvMsg;
// }
// // 打开ws连接
// export function open(fun: any) {
//   socket.open({ heart_time: 0 });
//   openFun = fun;
// }
// // 关闭ws连接
// export function close() {
//   window.localStorage.removeItem('groupId');
//   socket.stop();
// }

// // 消息同步请求
// export function sendSyncReq(msg: message.SyncMsgReq) {
//   socket.send(msg);
// }

// // 发送消息 包括好友消息和群消息
// export function sendMsg(msg: message.Msg) {
//   let message = { ...msg };
//   // message.ReqId = myuuid
//   if (msg.MsgTyp == 5) {
//     window.localStorage.setItem('groupId', msg.Receiver);
//   }
//   socket.send(message);
// }

/**
 * 使用例子
 import * as ws  from '@/api/im/ws'

ws.init((data:any)=>{
  console.log(data)
})
ws.open()
 */
