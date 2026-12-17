<script setup lang="ts">
import { lotteryImgbgs } from '../view/casino/component';
import viewHead from '@/pages/view/head.vue';
import WsChat from '@/api/im/ws';
import { goReplace, goRoute } from '@/utils/route';
import { useNotify } from 'nutui-uniapp/composables';
// import chatEmoji from './chat_emoji.json';
import {
  Empty,
  Basket,
  WinInfo,
  readList,
  redDetail,
  chatPlan,
  CollectPhoto,
  TextMessage,
  ImgMessage,
  OrderMessage,
  Lottery
} from '../chat/components';
import { EMsgTyp, EMsgState, type Msg } from '@/api/im/message';
import { getGroupUserPage, type groupUserInfo, groupBanned, delGroupMsg, delGroupBanned, getGroupUserState, getGroupAdmin } from '@/api/im/group';
import { lotteryBetList, lotteryBetCancel } from '@/api/lottery';
import { getShowPropList, setUserInfo, ShowPropListCode } from '@/api/user';
import { delFriendMsg, setUserRemark } from '@/api/im/friend';
import { isRedPacketList, openRedPacket, StateDrawRed } from '@/api/im/redPacket';
import { t } from '@/i18n';
import {ref, computed, nextTick, watch, reactive, watchEffect, onMounted, onUnmounted} from 'vue';
import { v4 as uuidv4 } from 'uuid';
import { useChat, useUser, useLotteryData as useLottery, usePlan, useConfig } from '@/store';
import dayjs from 'dayjs';
import 'emoji-mart-vue-fast/css/emoji-mart.css';
import { Picker, EmojiIndex } from 'emoji-mart-vue-fast/src';
import { pasteConten, startUpload } from '@/utils/pasteImg';
import { orderBetReverse } from '../chat/components/chatItem/batReverse';
import { imgSrc, imImagSrc } from '@/api/axios';
import { showHtml } from '@/utils/imgSrcReplace';
import { getImgUrl } from '@/utils/staticimg';
import LastOpen from '@/pages/lottery/page/lastOpen.vue';
import { onLoad as pageLoad } from '@dcloudio/uni-app';
import { onBeforeUnmount } from 'vue';
import UmySliderCaptcha from "@/components/umy-sliderCaptcha.vue";
import { applyCaptcha } from "@/utils/captcha";
import Captaha from "@/pages/view/sign/captaha.vue";
const notify = useNotify();
const quoteItem = ref<any>();
const isApp = ref(true);
const showBasket = ref(false);
const delItemIds = reactive<{ sels: string[]; showDels: boolean }>({
  sels: [],
  showDels: false
});
// #ifdef H5
isApp.value = false;
// #endif

const mConfig = useConfig();
const goBack = () => {
  // const last = uni.getStorageSync('last-home-page');
  // mConfig.setNavName('TAB1');
  // goReplace(`/pages/view/index`);
  uni.navigateBack(); //默认回到上一页就行
};

// use
const showVideo = reactive({
  src: '',
  bool: false
});
const mChat = useChat();
const pasteTyp = ref<'img' | 'video'>('img');
// 我是中奖播报
const readListRef = ref<{ update: () => void }>();
const pasteIMG = ref<{ src: string; type: 'img' | 'video'; uid: string }[]>([]);
const mWinInfo = ref<{
  addAnime: (data: {
    LotteryName: string;
    Amount: string;
    Currency: string;
    Id: string;
    // slot?: (data: { LotteryName: string; Amount: string; Currency: string; Id: string }) => string;
  }) => void;
}>();
// 我是欢迎播报
const mWelcome = ref<{ addAnime: (data: { name: string; lv?: any }, typ?: 'add' | 'sub') => void }>();
// const EditInfo = defineAsyncComponent(() => import('@/components/Dialog/EditInfo.vue'));
const detailItem = ref({} as any);
const CollectPhotoRef = ref(null);
const userStore = useUser();
const showFace = ref(false);
const emojiIndex = ref<typeof EmojiIndex>();
const showMsgDialog = ref(false);

// 假设外部传入 item 对象
const item = ref({} as Msg);
const mLottery = useLottery();

mLottery.apiLotteryList();
const loading = ref(false);
const finished = ref(false);
const Idx = ref(1);
const userIdx = ref(1);
const finished2 = ref(false);
const loading2 = ref(false);

const messageList = ref([] as Msg[]);
const list = ref([] as groupUserInfo[]); // 群成员列表
const adminList = ref([] as groupUserInfo[]); // 群管理员列表
const userName = ref(userStore.user?.NickName || '');
const show = ref(false);
const orderList = ref([] as OLotteryBetList[]);
const msg = ref('');
const visible = ref(false);
const atVisible = ref(false);
const orderVisible = ref(false);
const orderContent = ref('');
const orderId = ref('');
const disabled = ref(false);
const Receiver = ref('PdcDEvAzbl');
let MsgType = 4;
const query = ref<any>({});
const shareOrder = ref(false);
// watch(
//   () => messageList.value, // 监听源
//   () => {
//     Receiver.value = query.value.Code || 'PdcDEvAzbl';
//     MsgType = query.value.Type === 'friend' ? 3 : 4;
//     if (mChat.groupChat.length == 0) {
//       mChat.init();
//     }
//     if (query.value.Type !== 'friend' && (list.value.length == 0 || adminList.value.length == 0)) {
//       getUserList();
//       getGroupAdmin({ GroupCode: Receiver.value }).then((res) => {
//         adminList.value = res.data;
//       });
//     }
//     shareOrder.value = mChat.groupChat.find((x) => x.Code === query.value.Code)?.BShare;
//   },
//   { immediate: true } // 立刻执行一次
// );

const selectIndex = ref(-1);
const atItemList = ref([] as groupUserInfo[]);
const showLike = ref(false); // 显示收藏
const showMore = ref(false);
const showMoreInput = ref(false);
const showRemarkDialog = ref(false);
const bName = ref('');
const enterInput = ref(false);
const showDiabled = ref(false);
const isMute = ref(false);
const redItem = ref({} as Msg);
const showPopover = ref<{ [uuid in string]: boolean }>({});
const HasMore = ref(false);
const HasNew = ref(false);
const PageIdx = ref(1);
const showRed = ref(false);
const mPlan = usePlan();

const showCaptcha = ref(false)
function updateShowCaptcha(value: boolean) {
  showCaptcha.value = value
}
const loginData = reactive({
  ID: "",
  PuzzleCaptchaKey: "",
  X: 0,
  Y: 0,
  Answer: "",
  NickName: "",
});
const platformEnterInput = computed(() => {
  return true;
});

const isMe = (item: any) => {
  return item.Sender === userStore.user?.Account || item?.Content?.user?.Account === userStore.user?.Account;
};

const getData = async () => {
  if (loading.value) {
    return;
  }
  loading.value = true;
  return lotteryBetList({
    Page: { Idx: Idx.value, Size: 10 },
    State: 1,
    LotteryCode: ''
  }).then((res) => {
    loading.value = false;
    if (res.status?.Code === 'ES_1000') {
      if (Idx.value == 1) {
        orderList.value = [];
      }
      const Rows = res.data?.Rows || [];
      orderList.value = [...orderList.value, ...Rows];
      console.log(orderList.value);
      if (orderList.value?.length === res.data.Total) {
        console.log('finished', finished.value);
        finished.value = true;
      }
    } else {
      finished.value = true;
    }
  });
};

const onLoad = () => {
  Idx.value++;
  getData();
};

function chageValue(e) {
  try {
    console.log("12312312312",msg.value,e)
    const json = JSON.parse(msg.value);

    if (json[0] == 'SENDIMG') {
      msg.value = '';
      uni.showToast({ icon: 'loading', title: t('图片地址检测'), duration: 10000 });
      uni.request({
        url: imgSrc(json[1]),
        method: 'HEAD',
        success: (res) => {
          // 状态码在 200-399 范围内认为是成功
          if (res.statusCode >= 200 && res.statusCode < 400) {
            sendPhotoMsg(json[1]);
            uni.showToast({ icon: 'none',title: t('手动分享图片成功') });
          } else {
            uni.showToast({ icon: 'none', title: t('分享失败，图片地址不可用！') });
          }
        },
        fail: () => {
          uni.showToast({ icon: 'none', title: t('分享失败，图片地址不可用！') });
        }
      });
      return;
    } else if (json[0] == 'SENDVIDEO') {
      msg.value = '';
      uni.showToast({ icon: 'loading', title: t('视频地址检测'), duration: 10000 });
      uni.request({
        url: imgSrc(json[1]),
        method: 'HEAD',
        success: (res) => {
          // 状态码在 200-399 范围内认为是成功
          if (res.statusCode >= 200 && res.statusCode < 400) {
            sendPhotoMsgVideo(json[1]);
            uni.showToast({ icon: 'none',title: t('手动分享视频成功') });
          } else {
            uni.showToast({ icon: 'none', title: t('分享失败，视频地址不可用！') });
          }
        },
        fail: () => {
          uni.showToast({ icon: 'none', title: t('分享失败，视频地址不可用！') });
        }
      });
    } else if (json[0] == 'SHAREITEM_ORDERITEM_' + userStore.user.Account) {
      if (json[1].result?.SuccessList?.[0]?.PeriodNo || json[0]?.PeriodNum) {
        sendMessage();
      }
    }
  } catch {
    const val = e.detail.value;
    console.log(val, '12312312312312312312312312312');
    const lastChar = val.slice(-1);

    if (lastChar === '@') {
      if (isManager.value) {
        showMore.value = false;
        uni.hideKeyboard();
        atVisible.value = true;
      }
    }
  }
}

const transData = (content: string) => {
  let obj: any = {};
  try {
    obj = JSON.parse(content);
  } catch (error) {
    console.log(error);
  }
  if (Object.keys(obj)?.length === 0) {
    return content;
  }

  if (obj?.shareItem && typeof obj.shareItem == 'string') {
    try {
      obj.shareItem = JSON.parse(obj.shareItem);
    } catch (error) {
      console.log(error, obj.shareItem);
    }
  }

  if (typeof obj.message !== 'string') {
    obj.message = '';
  }

  return obj;
};

const noShowInputs = ref<any[]>([]);
async function getShowProp() {
  getData().then();
  await getShowPropList().then((X) => {
    if (X.status.Code == 'ES_1000') {
      noShowInputs.value = (X.data || [])
        .filter((x) => x.RepeatUpdateFlag)
        .map((c) => {
          const data = ShowPropListCode.find((u) => u.Code == c.PropertyCode);
          if (data) {
            return { ...c, RName: data.RName };
          } else {
            return c;
          }
        });
      console.log(noShowInputs.value);
    }
  });
}


const onNickNameConfirm = async () => {
  if (!userName.value.trim()) {
    uni.showToast({ type: 'none', title: t('请输入新昵称') });
    return false;
  }
  if (mConfig.showPuzzleCaptchaKey) {
    showCaptcha.value = true
  } else {
    goSet()
  }
};
function startSet(data: { x: number; y: number }){
  applyCaptcha(loginData, data)
  loginData.ID = ''
  goSet()
}
const goSet =async () => {
  loginData.NickName=userName.value;
  const res = await setUserInfo(loginData);
  if (res.status?.Code === 'ES_1000') {
    uni.showToast({title: t('设置成功')});
    userStore.apiUser().then();
    show.value = false;
  }else  if(res.status.Code === 'ES_1006'){
    if(loginData.PuzzleCaptchaKey!=''){
      loginData.PuzzleCaptchaKey = ''
    }else{
      loginData.ID = '';
    }
    return
  } else {
    uni.showToast({title: res.status.Msg || t('设置失败')});
    return false;
  }
  if(loginData.PuzzleCaptchaKey!=''){
    showCaptcha.value = false
  }else{
    loginData.ID = '';
  }
}

function popupNickname() {
  if (!userStore.user?.NickName || noShowInputs.value.find((x) => x.PropertyCode == 7 && x.RepeatUpdateFlag)) {
    userName.value = userStore.user?.NickName || '';
    show.value = true;
  } else {
    console.log('昵称不能二次修改');
  }
}

const onLoad2 = () => {
  userIdx.value++;
  getUserList();
};

const getUserList = () => {
  if (loading2.value) {
    return;
  }
  loading2.value = true;
  getGroupUserPage({ GroupCode: Receiver.value, Idx: userIdx.value, Size: 20 }).then((res) => {
    loading2.value = false;
    if (res?.status?.Code === 'ES_1000') {
      if (userIdx.value == 1) {
        list.value = [];
      }
      const Rows = res.data?.Rows || [];
      list.value = [...list.value, ...Rows];
      if (list.value?.length >= res.data.Count) {
        finished2.value = true;
      }
    } else {
      finished2.value = true;
    }
  });
};
const pasteUpload = (d: { file: Blob | File }, type: 'img' | 'video' = 'img') => {
  if (!disabled.value) {
    const uid = uuidv4();
    pasteIMG.value.push({ type, uid, src: '' });
    //上传
    // startUploadFile(, (s?: string) => {
    //   if (s) {
    //     const data = pasteIMG.value.find((X) => X.uid === uid);
    //     if (data) {
    //       data.src = s;
    //     }
    //   } else {
    //     const cindex = pasteIMG.value.findIndex((X) => X.uid === uid);
    //     if (cindex > -1) {
    //       pasteIMG.value.splice(cindex, 1);
    //     }
    //   }
    // });
  } else {
    console.log('禁言中');
  }
};
const initLoadMsg = ref('<t=正在发起聊天...');
const init = async () => {
  getShowProp();
  userStore.apiUser().then(() => {
    if (userStore.isLogin && !userStore.user?.NickName) {
      popupNickname();
    }
  });
  if (!mChat.ws) {
    mChat.ws = WsChat();
  }

  mChat.ws?.setInfo((infoData) => {
    if (infoData.state == 0) {
      notify.warning(t(infoData.msg), {
        position: 'bottom',
        className: 'BInfoNotify'
      });
    } else if (infoData.state == 1) {
      notify.success(t(infoData.msg), {
        position: 'bottom',
        className: 'BInfoNotify'
      });
    } else {
      notify.hide();
    }
  });

  // 重置聊天页面接收消息重置
  mChat.ws?.init((data: any) => {
    let obj: any = {};
    try {
      obj = JSON.parse(data);
    } catch (error) {
      console.log(obj, 'error');
    }
    switch (obj.MsgTyp as EMsgTyp) {
      case EMsgTyp.MSG_TYP_FRIEND_DEL: //好友消息删除
      case EMsgTyp.MSG_TYP_DEL: //群消息删除
        const keys = obj.ReqId?.split(',');
        messageList.value = messageList.value.filter((item) => !keys.includes(item.ReqId));
        break;
      case EMsgTyp.MSG_TYP_NOTICE: //公告消息
        console.log(obj, '公告消息');
        try {
          if (mWinInfo.value) {
            mWinInfo.value?.addAnime({
              Id: obj.ReqId,
              ...(JSON.parse(obj.Content) as { LotteryName: string; Amount: string; Currency: string })
            });
          }
        } catch (error: any) {
          console.warn('错误消息公告：', error.message);
        }
        break;
      case EMsgTyp.MSG_TYP_ENTER_GROUP_NOTICE: //进入群聊
        {
          if (mWelcome.value && obj.Sender && !(userStore.user.Account == obj.Sender || userStore.user.NickName == obj.Sender)) {
            mWelcome.value.addAnime({ name: obj.Sender, lv: 1 }); //obj.UserDefType });
          }
        }
        break;
      case EMsgTyp.MSG_TYP_EXIT_GROUP_NOTICE: //离开群聊
        {
          // if (mWelcome.value && obj.Sender && !(userStore.user.Account == obj.Sender || userStore.user.NickName == obj.Sender)) {
          //   mWelcome.value.addAnime(obj.Sender, 'sub');
          // }
        }
        break;
    }

    if ([4, 8, 9, 10].includes(obj?.State)) {
      disabled.value = true;
      pasteIMG.value = [];
      uni.showToast({ icon: 'none', title: obj?.State === 4 ? t('不在群里') : t('已禁言') });
      if (obj?.State === 4) {
        goBack();
        return;
      }
    }
    if (obj?.State === EMsgState.MSG_STATE_GROUP_TO_MANY) {
      uni.showToast({ icon: 'none', title: t('发言太频繁，请稍后重试') });
    }

    // 收到新消息
    if (obj && [MsgType].includes(obj?.MsgTyp) && obj?.ContentType > 0) {
      if (MsgType === 3 && obj.Sender !== Receiver.value && obj.Sender !== userStore.user.Account) {
        return;
      }
      if (obj.MsgTyp == 4 && obj.UserDefType == 5) {
        readListRef.value?.update?.(); //新加红包
      }
      if (
        !messageList.value.find((x) => x.ReqId == obj.ReqId) &&
        ((MsgType == 3 && (obj.Sender == Receiver.value || obj.Sender === userStore.user.Account)) ||
          (MsgType == 4 && obj.Receiver == Receiver.value))
      ) {
        messageList.value.push({
          ...obj,
          Content: transData(obj.Content)
        });
      }
      // uni
      //   .createSelectorQuery()
      //   .select('#chatList')
      //   .scrollOffset((res) => {
      //     console.log(
      //       'scroll',
      //       res.scrollTop,
      //       res.scrollHeight,
      //       res.scrollHeight - res.scrollTop,
      //       res.scrollHeight - res.scrollTop === res.scrollHeight
      //     );
      //     if (!HasNew.value && (res.scrollHeight - Math.floor(res.scrollTop) === res.scrollHeight || isMe(obj))) {
      //       // setTimeout(() => {
      //       //   goBottom();
      //       //   HasNew.value = false;
      //       // }, 1500);
      //       nextTick(() => {
      //         goBottom();
      //       });
      //     } else {
      //       HasNew.value = true;
      //     }
      //   })
      //   .exec();

      //自己发送的不需要发送
      if(!isMe(obj)){
        mChat.ws?.sendMsg({
          ReqId: uuidv4(),
          Sender: userStore.user.Account,
          Receiver: Receiver.value,
          MsgTyp: query.value.Type === 'friend' ? EMsgTyp.MSG_TYP_HAS_READ : EMsgTyp.MSG_TYP_GROUP_MSG_HAS_READ,
          SendAt: Date.now()
        });
        mChat.groupMsgChat.map((x)=>{
          if(x.Code== Receiver.value){
            if(x.UnReadCnt!=0){
              mChat.loadGroupExtraInfo([{
                Code: Receiver.value
              }])
            }
          }
        })
      }
      nextTick(() => {
        goBottom();
      });
    }

    // 拉取历史消息
    if (obj && obj.MsgList) {
      // const element: any = document.querySelector('#chatList');
      HasMore.value = obj?.HasMore;
      // const boolPlus = PageIdx.value != 1;
      // if (PageIdx.value === 1) {
      // messageList.value = [];
      // }
      // 首次加载消息完成
      const mMsgList = [
        ...obj.MsgList.map((item: any) => ({
          ...item,
          Content: transData(item.Content)
        })).sort((a: any, b: any) => a.SendAt - b.SendAt)
      ];

      const redPackets = mMsgList.filter((x) => x.MsgTyp == 4 && x.UserDefType == 5);
      messageList.value = PageIdx.value === 1 ? mMsgList : [...messageList.value, ...mMsgList];
      initLoadMsg.value = '';

      if (redPackets.length) {
        isRedPacketList({ ImRedPacketIdAs: redPackets.map((x) => +x.Content.ImRedPacketId), GroupId: redPackets[0]?.Content?.GroupId }).then(
          (res) => {
            if (res.status?.Code === 'ES_1000') {
              const ImRedPacketIds = (res?.data || []) as { ImRedPacketId: number; Status: StateDrawRed; Seconds: number }[];
              ImRedPacketIds.forEach((m) => {
                messageList.value.forEach((c) => {
                  if (c.Content?.ImRedPacketId == m.ImRedPacketId) {
                    c.Content.open = m.Status;
                    c.Content.endTime = m.Seconds;
                    c.Content.saveTime = Date.now();
                  }
                });
              });
            }
          }
        );
      }
      // 推送删除消息过滤消息
      const seen = new Set();
      messageList.value = messageList.value.filter((item) => {
        if (seen.has(item.ReqId)) {
          return false;
        } else {
          seen.add(item.ReqId);
          return true;
        }
      });

      // uni.hideLoading();
      // if (PageIdx.value === 1) {

      // }
      setTimeout(() => {
        nextTick(() => {
          goBottom();
        });
      }, 500);
      PageIdx.value += 1;
      messageList.value.sort((x) => x.SendAt)
      mChat.ws?.sendMsg({
        ReqId: uuidv4(),
        Sender: userStore.user.Account,
        Receiver: Receiver.value,
        MsgTyp: query.value.Type === 'friend' ? EMsgTyp.MSG_TYP_HAS_READ : EMsgTyp.MSG_TYP_GROUP_MSG_HAS_READ,
        SendAt: new Date().getTime()
      });
    } else {
      initLoadMsg.value = '';
    }
    const plantList = messageList.value
      .filter((x) => x.MsgTyp == 4 && x.UserDefType == 6 && x.Content.LastPeriodResult == '')
      .map((x) => x.Content.RecordId);
    if (plantList.length > 0) {
      mPlan.apiPlanGetPeriod(plantList).then((res) => {
        plantList.forEach((recordId, index) => {
          // Find the corresponding message in messageList
          const messageIndex = messageList.value.findIndex((x) => x.Content.RecordId === recordId);

          if (messageIndex !== -1) {
            // Update the LastPeriodResult with the API response
            // Note: Adjust this based on the actual structure of res
            messageList.value[messageIndex].Content.LastPeriodResult = mPlan.periodInfo(recordId, 'Result') || '';
          }
        });
      });
    }
  });

  mChat.ws?.open(() => {
    // 群订阅房间
    Receiver.value = query.value.Code;
    console.log(query.value);
    if (query.value.Type !== 'friend') {
      mChat.ws?.sendMsg({
        ReqId: uuidv4(),
        // Token: userStore.token,
        Receiver: Receiver.value,
        Sender: userStore.user.Account,
        MsgTyp: EMsgTyp.MSG_TYP_ROOM_SUBSCRIBE,
        ContentType: 0,
        UserDefType: 0,
        Content: msg.value,
        SendAt: new Date().getTime()
      });
    }
    // messageList.value = [];
    PageIdx.value = 1;
    initLoadMsg.value = '<t=正在获取信息列表中...';
    // uni.showLoading({ title: '获取聊天信息中...' });
    mChat.ws?.sendSyncReq({
      MsgTyp: 2,
      SyncTyp: query.value.Type !== 'friend' ? 2 : 1,
      StartMsgId: 0,
      PageIdx: PageIdx.value,
      Sender: userStore.user.Account,
      PageSize: 50,
      Partner: Receiver.value
    });
    if( query.value.Type !== 'friend'){
      mChat.ws?.sendSyncReq({
        MsgTyp: 2,
        SyncTyp: 3,
        StartMsgId: 0,
        PageIdx: PageIdx.value,
        Sender: userStore.user.Account,
        PageSize: 50,
        Partner: Receiver.value
      });
    }


    if (query.value.oneShare) {
      msg.value = query.value.oneShare;
      sendMessage();
      delete query.value.oneShare;
    }
  });
};

const closePage = () => {
  console.log('销毁聊天室');
  if (query.value.Type !== 'friend') {
    mChat.ws?.sendMsg({
      ReqId: uuidv4(),
      // Token: userStore.token,
      Receiver: Receiver.value,
      Sender: userStore.user.Account,
      MsgTyp: EMsgTyp.MSG_TYP_ROOM_UNSUBSCRIBE,
      ContentType: 0,
      UserDefType: 0,
      Content: '',
      SendAt: new Date().getTime()
    });
    uni.removeStorageSync('groupId');
  }
  notify.hide();
};
const pageHeight = ref(0);
/* 基础高度 */
let basePageHeight = 0;
pageLoad((option?: AnyObject) => {
  if (typeof option == 'object') {
    const info = uni.getSystemInfoSync();
    basePageHeight = info.windowHeight;
    pageHeight.value = basePageHeight;

    // ★ APP 真机监听键盘高度
    if (process.env.UNI_PLATFORM === "app") {
      uni.onKeyboardHeightChange(e => {

        const h = e.height;

        if (h > 0) {
          showMore.value = false
          pageHeight.value = basePageHeight - h;
          scrollIntoViewId.value = ''; // 先清空，确保触发更新
          nextTick(() => {
            scrollIntoViewId.value = 'chatPIdEnd';
          });
        } else {
          pageHeight.value = basePageHeight;
        }
      })
    }
    query.value = option as any;
    Receiver.value = query.value.Code || 'PdcDEvAzbl';
    MsgType = query.value.Type === 'friend' ? 3 : 4;
    if (mChat.groupChat.length == 0) {
      mChat.init();
    }
    disabled.value = (mChat.groupMsgChat.find((x) => x.Code === query.value.Code)?.Banned||false)
    if (query.value.Type !== 'friend' && (list.value.length == 0 || adminList.value.length == 0)) {
      getUserList();
      getGroupAdmin({ GroupCode: Receiver.value }).then((res) => {
        adminList.value = res.data;
      });
    }
    shareOrder.value = query.value.Type !== 'friend'&&mChat.groupChat.find((x) => x.Code === query.value.Code)?.BShare||query.value.Type === 'friend';
  } else {
    uni.showModal({ title: t('聊天异常'), content: t('非法进入，请离开聊天室！'), showCancel: false, confirmText: t('聊天首页') }).then(() => {
      mConfig.setNavName('TAB1');
      goReplace(`/pages/view/index`);
    });
    return;
  }
  messageList.value = [];
  init();
});

onBeforeUnmount(() => {
  console.log('页面销毁');

  closePage();
});

/**
 * 把 message 拆分成纯文本 + at 部分
 */
function splitMessage(message = '') {
  const regex = /<span class="at">.*?<\/span>/g
  const result = []
  let lastIndex = 0
  let match

  while ((match = regex.exec(message)) !== null) {
    // 普通文本
    if (match.index > lastIndex) {
      result.push({ isAt: false, text: message.slice(lastIndex, match.index) })
    }
    // at 部分
    result.push({ isAt: true, text: match[0] })
    lastIndex = regex.lastIndex
  }

  // 结尾剩余部分
  if (lastIndex < message.length) {
    result.push({ isAt: false, text: message.slice(lastIndex) })
  }

  return result
}

const getImageStatic = (src: string) => {
  return getImgUrl(`/src/static/chat/head/${+src || 1}.png`);
};

const getVipImageUrl = (lv: string) => {
  return `/src/static/chat/vip/vip${lv || 0}.png`;
};

const sendMessage = (sendMsg?: string) => {
  let bool = true;

  if (pasteIMG.value.length) {
    bool = false;
    pasteIMG.value.forEach((x) => {
      if (x.src) {
        if (x.type == 'video') {
          sendPhotoMsgVideo(x.src);
        } else {
          sendPhotoMsg(x.src);
        }
      }
    });
    pasteIMG.value = [];
  }
  if (msg.value?.trim() === '' && sendMsg == undefined) {
    return bool && uni.showToast({ icon: 'none', title: t('请输入聊天内容') });
  }
  let sendContent = msg.value;
  if (sendMsg != undefined) {
    sendContent = sendMsg;
  }
  msg.value = '';
  try {
    const json = JSON.parse(sendContent);
    if (json[0] == 'SENDIMG') {
      sendPhotoMsg(json[1]);
      return;
    }
    if (json[0] == 'SENDVIDEO') {
      sendPhotoMsgVideo(json[1]);
      return;
    }
    console.log(json)
    if (json[0] == 'SHAREITEM_ORDERITEM_' + userStore.user.Account) {
      mChat.ws?.sendMsg({
        ReqId: uuidv4(),
        Sender: userStore.user.Account,
        // Token: userStore.token,
        Receiver: Receiver.value,
        MsgTyp: MsgType,
        ContentType: 1,
        UserDefType: 1, // 注单
        Content: JSON.stringify({ shareItem: json[1], user: userStore.user }),
        SendAt: new Date().getTime()
      });
      return;
    }
  } catch {}

  showFace.value = false;
  if (quoteItem.value?.Content?.quote) {
    delete quoteItem.value.Content.quote;
  }
  let content = {
    user: userStore.user,
    message: sendContent,
    quote: quoteItem.value
  };
  const params: any = {
    ReqId: uuidv4(),
    Sender: userStore.user.Account,
    // Token: userStore.token,
    Receiver: Receiver.value,
    MsgTyp: MsgType,
    ContentType: 1,
    UserDefType: 0,
    SendAt: new Date().getTime()
  };
  if (atItemList.value.length > 0) {
    params.AtAccount = atItemList.value.map((item) => item.Account).join();
    atItemList.value.forEach((item: groupUserInfo) => {
      content.message = content.message.replace('@' + item.NickName, `<span class="at">@${item.NickName}</span>`);
    });
  }
  params.Content = JSON.stringify(content);
  mChat.ws?.sendMsg(params);
  mChat.getGroupMsgChats.map((x) => {
    if (x.Code == Receiver.value) {
      x.Msg = params;
    }
  });
  // mChat.getF.map((x) => {
  //   if (x.Code == Receiver.value) {
  //     x.Msg = params
  //   }
  // })
  quoteItem.value = undefined;
  if (sendMsg == undefined) {
    msg.value = '';
  }
  atItemList.value = [];
  setTimeout(() => {
    goBottom();
  }, 500);
};

const send = (e: KeyboardEvent) => {
  if (e.key === '@' && isManager.value) {
    atVisible.value = true;
  }
  if (e.key === 'Enter' && msg.value) {
    sendMessage(msg.value);
    msg.value = '';
  }
};
const sendBet = () => {
  if (selectIndex.value > -1) {
    const data = { ...orderList.value[selectIndex.value] };
    data.PlayTyp = data.PlayTyp + ',' + data.PlaySubTyp;
    const content = {
      user: userStore.user,
      shareItem: data
      //   message: msg.value
    };
    mChat.ws?.sendMsg({
      ReqId: uuidv4(),
      Sender: userStore.user.Account,
      // Token: userStore.token,
      Receiver: Receiver.value,
      MsgTyp: MsgType,
      ContentType: 1,
      UserDefType: 1, // 注单
      Content: JSON.stringify(content),
      SendAt: new Date().getTime()
    });
    visible.value = false;
    showMore.value = false;
  } else {
    uni.showToast({ title: t('请选择注单'), icon: 'none' });
  }
};
const basketRef = ref<{ open: (data: any) => void }>();
function betOrder(msg: Msg, reverse = false) {
  if (msg.Content?.shareItem?.result?.SuccessList) {
    const item = msg.Content.shareItem;
    const TypCode = mLottery.getLotteryItem(item.bet.List?.[0]?.LotteryCode || item?.LotteryCode)?.TypCode || item.TypCode;
    const LotteryCode = mLottery.getLotteryItem(item.bet.List?.[0]?.LotteryCode || item?.LotteryCode)?.Code || item?.LotteryCode;

    if (reverse) {
      orderBetReverse({ TypCode, LotteryCode }, item.bet, item.result, (data: ILotteryBetAdd, mapData: OLotteryBetAdd) => {
        basketRef.value?.open({
          typCode: TypCode,
          lotteryCode: LotteryCode,
          data,
          mapData
        });
      });
      return;
    }
    basketRef.value?.open({
      typCode: TypCode,
      lotteryCode: LotteryCode,
      data: item.bet,
      mapData: item.result
    });
  } else {
    const item = msg.Content?.orderItem || msg.Content?.shareItem;
    const LotteryCode = item.LotteryCode;
    const TypCode = item.TypCode;
    const mapData: OLotteryBetAdd = {
      SuccessList: [
        {
          PeriodNo: item.PeriodNum,
          PlayTypName: item.PlayTypName,
          PlaySubTypName: item.PlaySubTypName,
          PlayName: item.BetDetail,
          BetNum: item.OrderNum || 1,
          Amount: item.Amount
        }
      ],
      Currency: '',
      BetAmount: item.BetAmount || '',
      TotalAmount: '',
      Balance: ''
    };
    const data: ILotteryBetAdd = {
      Currency: item.Currency,
      List: [
        {
          PlayCode: item.PlayTyp,
          Amount: item.Amount,
          LotteryCode: LotteryCode,
          Bets: item.Bets || [],
          Odd: item.Odd
        }
      ]
    };
    if (reverse) {
      orderBetReverse({ TypCode, LotteryCode }, data, mapData, (data: ILotteryBetAdd, mapData: OLotteryBetAdd) => {
        console.log(data, item);
        basketRef.value?.open({
          typCode: TypCode,
          lotteryCode: LotteryCode,
          data,
          mapData
        });
      });
      return;
    }

    basketRef.value?.open({
      typCode: TypCode,
      lotteryCode: LotteryCode,
      data,
      mapData
    });
  }
}

const lotteryVisible = ref(false);
const lotteryOpenVisible = ref(false);
const handleShowList = (typ: string) => {
  switch (typ) {
    case 'lotteryOpen': {
      lotteryOpenVisible.value = true;
      showFace.value = false;
      return;
    }
    case 'lottery': {
      lotteryVisible.value = true;
      showFace.value = false;
      nextTick(() => {
        // messageList.value = [...messageList.value];
        goBottom();
        // setTimeout(() => {
        // }, 500);
      });
      return;
    }
  }

  if (!disabled.value) {
    Idx.value = 1;
    getData().finally(() => {
      visible.value = true;
    });
    showFace.value = false;
  }
};
const CDN_URL = 'https://unpkg.com/emoji-mart-vue-fast@15.0.4/data/all.json';
const showEmoji = (e: Event) => {
  e.stopPropagation();
  e.preventDefault();

  if (!emojiIndex.value) {
    console.log(111111);
    uni.showLoading({
      icon: 'loading',
      title: t('正在加载表情中...'),
      duration: 0
    });

    uni.request({
      url: CDN_URL,
      success: async (res) => {
        emojiIndex.value = new EmojiIndex(res.data);

        // 等待 DOM 更新
        await nextTick();
        showFace.value = true;

        // 再等一次，让 Picker 完全挂载
        await nextTick();
        console.log('Picker 已经完全渲染完成');

        uni.hideLoading();
      },
      fail() {
        uni.showToast({ icon: 'fail', title: t('加载表情失败') });
      }
    });
    return;
  }

  if (!disabled.value) {
    showFace.value = !showFace.value;
  }
};

const selectEmoji = (emoji: any) => {
  if (!disabled.value) {
    showFace.value = false;
    // msg.value = emoji.native;
    sendMessage(emoji.native);
  }
};
const hideSome = () => {
  for (const key in showPopover.value) {
    if (Object.prototype.hasOwnProperty.call(showPopover.value, key)) {
      showPopover.value[key] = false;
    }
  }
  showLike.value = false;
  showFace.value = false;
  showMore.value = false;
};

const goToPage = () => {
  if (MsgType === 4) {
    goRoute({ url: '/pages/chat/config', query: { ...query.value } });
  } else {
    const Account = query.value.Code as string;
    if (Account) {
      bName.value = Account || '';
      showRemarkDialog.value = true;
    }
  }
};

const onConfirmRemark = async () => {
  if (!bName.value.trim()) {
    uni.showToast({ title: t('请输入备注'), icon: 'none' });
    return false;
  }

  const res = await setUserRemark(query.value.Code as string, bName.value);
  if (res.status?.Code === 'ES_1000') {
    uni.showToast({ title: t('设置成功') });
    // 更新地址栏参数 Name（如果你是这样传的）
    query.value.Name = bName.value;
    showRemarkDialog.value = false;
  } else {
    uni.showToast({ icon: 'none', title: res.status?.Msg || t('设置失败') });
    return false;
  }
};

const isManager = computed(() => {
  if (query.value.Type == 'friend') {
    return false;
  }
  if (adminList.value?.length > 0) {
    return !!adminList.value.find((item: groupUserInfo) => item.Account === userStore.user.Account && [1, 2].includes(item.MemberType));
  }
  return false;
});

const changeMute = (val: boolean) => {
  const fun = val ? groupBanned : delGroupBanned;
  // 禁言
  fun({ GropCode: Receiver.value, Typ: 1, UserAccount: detailItem.value?.Account }).then((res: any) => {
    if (res.status.Code === 'ES_1000') {
      uni.showToast({ title: t('操作成功') });
      isMute.value = !isMute.value;
      getUserList();
    } else {
      uni.showToast({ title: res.status.Msg, icon: 'none' });
    }
  });
};

const onConfirm = () => {
  const MsgId = messageList.value.filter((child) => child.Content?.user?.Account === detailItem.value.Account).map((child) => child.ReqId);
  // 删除消息
  delItemInfo(MsgId);
};

function delItemInfo(MsgId: string[]) {
  if (query.value.Type == 'friend') {
    delFriendMsg({ FriendAccount: Receiver.value, MsgId }).then((res2: any) => {
      if (res2.status.Code === 'ES_1000') {
        showDiabled.value = false;
        uni.showToast({ title: t('操作成功') });
        // const delRIds = messageList.value.filter((child) => MsgId.includes(child.ReqId));
        messageList.value = messageList.value.filter((child) => !MsgId.includes(child.ReqId));
      } else {
        uni.showToast({ icon: 'none', title: t('操作失败') });
      }
    });
  } else {
    delGroupMsg({ GropCode: Receiver.value, MsgId }).then((res2: any) => {
      if (res2.status.Code === 'ES_1000') {
        showDiabled.value = false;
        uni.showToast({ title: t('操作成功') });
        // const delRIds = messageList.value.filter((child) => MsgId.includes(child.ReqId));
        messageList.value = messageList.value.filter((child) => !MsgId.includes(child.ReqId));
      } else {
        uni.showToast({ icon: 'none', title: t('操作失败') });
      }
    });
  }
}

// 点击头像禁言
const handleClickHead = (item: any) => {
  if (query.value.Type == 'friend') {
    return console.log('没必要操作');
  }
  if (isManager.value && item.Account !== userStore.user.Account) {
    getGroupUserState({ GropCode: Receiver.value, UserAccount: item.Account }).then((res: any) => {
      if (res.status.Code === 'ES_1000') {
        isMute.value = res.data?.State === 2;
        detailItem.value = item;
        showDiabled.value = true;
      }
    });
  }
};

function viewQuote(txtItem: any) {
  if (txtItem?.Content?.messageType == 'img') {
    uni.previewImage({ urls: [imgSrc(txtItem?.Content?.message)], current: 0, closeable: true });
  } else if (txtItem?.Content?.messageType == 'video') {
    showVideo.src = imgSrc(txtItem?.Content?.message);
    showVideo.bool = true;
  } else if (txtItem?.Content?.message) {
    item.value = { ...txtItem };
    showMsgDialog.value = true;
  }
}

// 点击名称@
const handleClickName = (item: any) => {
  if (item.Account !== userStore.user.Account && MsgType === 4) {
    msg.value += '@';
    handleSelectAt(item);
  }
};

// 发送图片
const sendPhotoMsg = (FilePath: string) => {
  console.log(FilePath);
  if (quoteItem.value?.Content?.quote) {
    delete quoteItem.value.Content.quote;
  }
  const content = {
    user: userStore.user,
    message: FilePath,
    messageType: 'img',
    quote: quoteItem.value
  };
  mChat.ws?.sendMsg({
    ReqId: uuidv4(),
    Sender: userStore.user.Account,
    // Token: userStore.token,
    Receiver: Receiver.value,
    MsgTyp: MsgType,
    ContentType: 2,
    UserDefType: 0,
    Content: JSON.stringify(content),
    SendAt: new Date().getTime()
  });

  quoteItem.value = undefined;
  showLike.value = false;
  showMore.value = false;
};

const sendPhotoMsgVideo = (FilePath: string) => {
  if (quoteItem.value?.Content?.quote) {
    delete quoteItem.value.Content.quote;
  }
  const content = {
    user: userStore.user,
    message: FilePath,
    messageType: 'video',
    quote: quoteItem.value
  };
  mChat.ws?.sendMsg({
    ReqId: uuidv4(),
    Sender: userStore.user.Account,
    // Token: userStore.token,
    Receiver: Receiver.value,
    MsgTyp: MsgType,
    ContentType: 2,
    UserDefType: 0,
    Content: JSON.stringify(content),
    SendAt: new Date().getTime()
  });
  showLike.value = false;
  showMore.value = false;
  quoteItem.value = undefined;
};

const handleUploadResult = (res: any, paste?: (s?: string) => void, isImage = true) => {
  if (res?.status?.Code === 'ES_1000') {
    const path = res.data?.FilePath;
    if (paste) {
      paste(path);
    } else {
      isImage ? sendPhotoMsg(path) : sendPhotoMsgVideo(path);
      showMore.value = false;
    }
  } else {
    uni.showToast({ icon: 'none', title: res.status?.Msg || '上传失败' });
    if (paste) paste();
  }
};

const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const file = res.tempFiles[0];
      console.log(res);
      let max = 10 * 1024 * 1024;
      // #ifdef APP
      max = 10 * 1024 * 1024;
      // #endif
      if (file.size > max) {
        onOversizeImg();
        return;
      }
      pasteTyp.value = 'img';
      let fileName = '';
      // #ifdef H5
      fileName = file.name.split('.').pop();
      // #endif
      // #ifdef APP
      fileName = file.path.split('.').pop();
      // #endif
      startUploadFile({
        tempFile: res.tempFiles[0],
        tempFilePath: res.tempFilePaths[0],
        name: Date.now() + '.' + fileName,
        size: file.size
      });
    }
  });
};

const chooseVideo = () => {
  uni.chooseVideo({
    sourceType: ['album', 'camera'],
    compressed: false,
    success: (res) => {
      let max = 50 * 1024 * 1024;
      // #ifdef APP
      max = 50 * 1024 * 1024;
      // #endif
      if (res.size > max) {
        onOversizeVideo();
        return;
      }


      pasteTyp.value = 'video';
      const fileName = res.tempFilePath.split('/').pop();
      const { tempFile, tempFilePath, name = Date.now() + '.' + fileName, size } = res;
      startUploadFile({ tempFile, tempFilePath, name, size });
    }
  });
};
const startUploadFile = async (
  target: {
    tempFile?: File;
    tempFilePath: string;
    name: string;
    size: number;
  },
  paste?: (s?: string) => void
) => {
  const isImage = pasteTyp.value === 'img';
  console.log(target);

  await startUpload(target, {
    start: () => {
      uni.showLoading({
        mask: true,
        duration: 0,
        title: t(isImage ? '正在上传图片' : '正在上传视频')
      });
    },
    end: (e) => {
      handleUploadResult(e, paste, isImage);
      uni.hideLoading();
    }
  });
};

// 选中@的人
const handleSelectAt = (item: groupUserInfo) => {
  // atItem.value = item;
  atItemList.value.push(item);
  atVisible.value = false;
  msg.value += item.NickName + ' ';
  setTimeout(() => {
    document.getElementById('messageInput')?.focus();
  }, 500);
};
const copy = (s: string, info = { suc: '复制成功', err: '复制失败' }) => {
  uni.setClipboardData({
    data: s,
    success: function () {
      uni.showToast({
        icon: 'none',
        title: t(info.suc)
      });
    },
    fail: function () {
      uni.showToast({
        icon: 'none',
        title: t(info.err)
      });
    }
  });
};
const handlePreview = async (img: string, typ: 'star' | 'send' | 'view' | 'sendCopy' | 'byteCopy') => {
  switch (typ) {
    case 'star': {
      try {
        uni.showToast({ title: '正在收藏中...', icon: 'loading', duration: 10000 });
        uni.downloadFile({
          url: imImagSrc(img),
          success: async (res) => {
            if (res.statusCode !== 200) {
              uni.showToast({ title: '下载失败', icon: 'error' });
              return;
            }
            if (!CollectPhotoRef?.value) return;

            let fileName = img.split('.').pop();

            // 上传统一方法
            const upload = (fileObj) => {
              CollectPhotoRef.value.uploadFile(fileObj, {
                start: () => {},
                end: () => {
                  uni.showToast({ title: '收藏成功' });
                }
              });
            };

            // #ifdef H5
            fileName = Date.now() + '.png';
            const blobUrl = res.tempFilePath;
            fetch(blobUrl)
              .then((r) => r.blob())
              .then((blob) => {
                const file = new File([blob], Date.now() + '.' + fileName, { type: blob.type });
                upload({
                  tempFile: file,
                  tempFilePath: blobUrl,
                  name: fileName,
                  size: blob.size
                });
              })
              .catch((err) => console.error('H5 fetch blob失败', err));
            // #endif

            // #ifdef APP
            console.log(res);
            const tempPath = res.tempFilePath;
            fileName = tempPath.split('.').pop();
            uni.getFileInfo({
              filePath: tempPath,
              success: (info) => {
                upload({
                  tempFile: tempPath,
                  tempFilePath: tempPath,
                  name: Date.now() + '.' + fileName,
                  size: info.size
                });
              },
              fail: (err) => console.error('getFileInfo 失败', err)
            });
            // #endif
          },
          fail: (err) => {
            uni.showToast({ title: '下载失败', icon: 'error' });
            console.error(err);
          }
        });
      } catch (error) {
        uni.showToast({ title: t('收藏失败'), icon: 'fail', duration: 1000 });
      }
      break;
    }
    case 'send': {
      if (pasteTyp.value == 'video') {
        sendPhotoMsgVideo(img);
      } else {
        sendPhotoMsg(img);
      }
      break;
    }
    case 'view': {
      if (pasteTyp.value == 'video') {
        showVideo.src = imImagSrc(img);
        showVideo.bool = true;
      } else {
        const images = messageList.value.filter((x) => x.ContentType == 2).map((x) => imImagSrc(x.Content.message));
        uni.previewImage({
          urls: images,
          current: images.findIndex((x) => x.includes(img))
        });
      }
      break;
    }
    case 'sendCopy':
      let msg = '';
      if (pasteTyp.value == 'video') {
        // copy(JSON.stringify(['SENDVIDEO', img]), { suc: '视频复制成功，可以要其他聊天室输入框，进行粘贴转发。', err: '操作失败' });
        msg = JSON.stringify(['SENDVIDEO', img]);
      } else {
        // copy(JSON.stringify(['SENDIMG', img]), { suc: '图片复制成功，可以要其他聊天室输入框，进行粘贴转发。', err: '操作失败' });
        msg = JSON.stringify(['SENDIMG', img]);
      }
      goRoute({
        url: '/pages/chat/share',
        query: { oneShare: msg }
      });
      break;
    case 'byteCopy':
      {
        if (pasteTyp.value == 'video') {
          copy(JSON.stringify(['SENDVIDEO', img]), { suc: '视频复制成功，可以要其他聊天室输入框，进行粘贴转发。', err: '操作失败' });
        } else {
          copy(JSON.stringify(['SENDIMG', img]), { suc: '图片复制成功，可以要其他聊天室输入框，进行粘贴转发。', err: '操作失败' });
        }
      }
      break;
  }
};

const chatRoomName = computed(() => query.value?.Name || t('聊天室'));

// const ts = gsap.timeline();
const scrollIntoViewId = ref('');

function goBottom() {
  // if (!messageList.value.length) return;
  // if (messageList.value.length < 10) {
  //   return;
  // }
  scrollIntoViewId.value = ''; // 先清空，确保触发更新
  nextTick(() => {
    scrollIntoViewId.value = 'chatPIdEnd';
    // scrollIntoViewId.value = 'chatItem-' + messageList.value[messageList.value.length - 1].ReqId;
  });
}
const infoSys = uni.getSystemInfoSync();
function chatListScroll(e) {
  const scrollTop = e.detail.scrollTop;
  const scrollHeight = e.detail.scrollHeight;
  scrollIntoViewId.value = ''; //滚动就重置
  HasNew.value = scrollHeight - scrollTop - infoSys.windowHeight > 200;
}

function betCancel(item: OLotteryBetList) {
  orderVisible.value = true;
  orderContent.value = t('确认取消订单') + item.OrderId;
  orderId.value = item.Id;
}
function handleOk() {
  lotteryBetCancel(orderId.value).then((x) => {
    if (x?.status?.Code == 'ES_1000') {
      visible.value = false;
      orderVisible.value = false;
      uni.showToast({ title: t('撤单成功') });
      Idx.value = 1;
      getData();
    }
  });
}
const redDetailShow = ref(false);
const showReadRule = ref<OOpenRedPacket>();

const openRed = (item: any) => {
  showReadRule.value = undefined;
  redItem.value = item;
  console.log(item);

  if (item?.Content?.open === StateDrawRed.ALREADY_RECEIVED) {
    redDetailShow.value = true;
  } else if (item?.Content?.open !== StateDrawRed.BECAME_INVALID) {
    showRed.value = true;
  }
};
const goToRedDetail = async () => {
  try {
    uni.showToast({ icon: 'loading', duration: 5e3 });
    const data = {
      ImRedPacketId: redItem.value.Content.ImRedPacketId,
      GroupId: redItem.value.Content.GroupId
    };
    openRedPacket(data).then((x) => {
      uni.hideToast();
      console.log(x);
      if (x.status?.Code == 'ES_1000') {
        if (x.data?.IsShowRule) {
          showReadRule.value = x.data;
          return;
        }
        const index = messageList.value.findIndex((x) => x.Content?.ImRedPacketId == data.ImRedPacketId);
        if (messageList.value[index]) {
          messageList.value[index]!.Content.open = StateDrawRed.ALREADY_RECEIVED;
        }
        //成功了
        redDetailShow.value = true;
      } else {
        uni.showToast({ title: x.data?.status.Msg });
      }
      showRed.value = false;
      readListRef.value?.update?.();
    });
  } catch (error) {}
};

function loseEfficacy(item: any) {
  const index = messageList.value.findIndex((x) => x.Content?.ImRedPacketId == item.ImRedPacketId);
  if (messageList.value[index]) {
    messageList.value[index]!.Content.open = StateDrawRed.BECAME_INVALID;
  }
}

function onOversizeImg() {
  uni.showToast({ icon: 'none', title: t('图片文件大小不能超过 10Mb') });
}
function onOversizeVideo() {
  uni.showToast({ icon: 'none', title: t('视频文件大小不能超过 50Mb') });
}

watch(
  () => showMore.value,
  (val) => {
    if (val) {
      messageList.value = [...messageList.value];
      goBottom();
    }
  }
);
const adjustOnFocus = () => {
  // 延迟滚动，确保键盘弹出
  nextTick(() => {
    setTimeout(() => {
      enterInput.value = true;
      if (showMore.value) {
        showMoreInput.value = true;
      }
      showMore.value = false;
    }, 300);
  });
};
const menuConfig = {
  text: [
    { label: t('复制'), icon: '@/static/chat/svg/fuzi.svg', show: true, action: copyText },
    { label: t('删除'), icon: '@/static/chat/svg/sanc.svg', show: (item: Msg) => isManager || isMe(item), action: deleteItem },
    { label: t('引用'), icon: '@/static/chat/svg/yinyong.svg', show: true, action: clickQuoteItem }
  ],
  image: [
    { label: t('收藏'), icon: '@/static/chat/svg/shouc.svg', show: (item: Msg) => item.Content.messageType != 'video', action: starImage },
    { label: t('查看'), icon: '@/static/chat/svg/cakan.svg', show: true, action: viewImage },
    { label: t('发送'), icon: '@/static/chat/svg/fasong.svg', show: true, action: sendImage },
    { label: t('转发'), icon: '@/static/chat/svg/zhuanfa.svg', show: true, action: forwardImage },
    { label: t('复制'), icon: '@/static/chat/svg/fuzi.svg', show: true, action: copyImage },
    { label: t('删除'), icon: '@/static/chat/svg/sanc.svg', show: (item: Msg) => isManager.value || isMe(item), action: deleteItem },
    { label: t('引用'), icon: '@/static/chat/svg/yinyong.svg', show: true, action: clickQuoteItem }
  ],
  order: [
    { label: t('复制'), icon: '@/static/chat/svg/fuzi.svg', show: (item: Msg) => isMe(item), action: copyOrder },
    { label: t('删除'), icon: '@/static/chat/svg/sanc.svg', show: (item: Msg) => isManager.value || isMe(item), action: deleteItem },
    { label: t('批量'), icon: '@/static/chat/svg/sanc.svg', show: (item: Msg) => isManager.value, action: deleteItems }
  ]
};
// 点击菜单按钮
function handleMenuClick(btn: any, item: Msg) {
  pasteTyp.value = item.Content.messageType;
  btn.action(item);
  showPopover.value[item.ReqId] = false;
}
function getMenu(item: any) {
  if (item.ContentType === 2)
    return menuConfig.image.filter((x) => {
      return typeof x.show === 'function' ? x.show(item) : x.show;
    });
  if (item.UserDefType === 1 || item.UserDefType === 2)
    return menuConfig.order.filter((x) => {
      return typeof x.show === 'function' ? x.show(item) : x.show;
    });
  return menuConfig.text;
}

// 按钮行为
function copyText(item: Msg) {
  copy(item.Content?.message || '');
}
function deleteItem(item: Msg) {
  delItemInfo([item.ReqId]);
}
function deleteItems(item: Msg) {
  delItemIds.showDels = true;
}
function clickQuoteItem(item: Msg) {
  quoteItem.value = item;
}
function starImage(item: Msg) {
  handlePreview(item.Content.message, 'star');
}
function viewImage(item: Msg) {
  handlePreview(item.Content.message, 'view');
}
function sendImage(item: Msg) {
  handlePreview(item.Content.message, 'send');
}
function forwardImage(item: Msg) {
  handlePreview(item.Content.message, 'sendCopy');
}
function copyImage(item: Msg) {
  handlePreview(item.Content.message, 'byteCopy');
}
function copyOrder(item: Msg) {
  copy(JSON.stringify(['SHAREITEM_ORDERITEM_' + userStore.user.Account, item.Content?.orderItem || item.Content.shareItem]), {
    suc: '注单复制成功，可以要其他聊天室输入框，进行粘贴转发。',
    err: '操作失败'
  });
}

function getMessageComponent(item: Msg) {
  if (item.ContentType === 2) return ImgMessage;
  if (item.UserDefType === 1 || item.UserDefType === 2) return OrderMessage;
  return TextMessage;
}

function changeInput({ data }: { data: boolean }) {
  console.log(data);
  showBasket.value = data;
}
onMounted(() => {
  uni.$on('basket-open', changeInput);
});

onUnmounted(() => {
  // mChat.ws?.close();
  uni.$off('basket-open', changeInput);
});
</script>

<template>
  <umy-theme class="lottery text-[#000]" :style="{ height: pageHeight + 'px' }">
    <view-head />
    <div class="chatRoom w-[100%]" id="chatRoom">
      <WinInfo ref="mWinInfo" />
      <nut-notify />
      <readList
        :GroupCode="query.Code"
        v-if="query.Type != 'friend'"
        ref="readListRef"
        @loseEfficacy="loseEfficacy"
        @tapItem="(item) => openRed({ Content: item })"
      />
      <nut-navbar fixed placeholder custom-color="#000" :z-index="9">
        <template #left>
          <div class="f-row f-a-c text-[#000]" @tap="goBack">
            <nut-icon name="left" />
            {{ chatRoomName }}
          </div>
        </template>
        <template #right>
          <umy-img src="@/static/chat/svg/more.svg" @tap.stop="goToPage" class="w-[40rpx]" />
        </template>
      </nut-navbar>
      <scroll-view scroll-y class="w-[100%] scrollBoxHeight"  :scroll-into-view="scrollIntoViewId" @scroll="chatListScroll" id="scrollView">
        <div
          v-show="query.Background"
          :style="{ backgroundImage: `url(${imgSrc(query.Background)})` }"
          class="p-f z-0 w-[100%] scrollBoxHeight bg-size-[100%_100%]"
        ></div>
        <div class="chatList p-r z-8" id="chatList">
          <div v-if="messageList?.length > 0">
            <nut-checkbox-group v-model="delItemIds.sels">
              <div
                v-for="(item, index) in messageList"
                :key="item.ReqId"
                :id="'chatItem-' + item.ReqId"
                :data-reqid="item.ReqId"
                class="chatItem"
                :class="isMe(item) && 'chatItem2'"
                @tap="hideSome"
              >
                <div v-if="delItemIds.showDels" class="h-[60rpx] w-[6r0rpx] p-r">
                  <div class="w-[40rpx] h-[40rpx] p-a" style="left: 50%; top: 50%; transform: translate(-50%, -50%)">
                    <nut-checkbox :label="item.ReqId"></nut-checkbox>
                  </div>
                </div>
                <umy-loadingimg
                  class="w-[60rpx] h-[60rpx] f-s f-row f-a-c"
                  :class="isMe(item) ? 'ml-[12rpx]' : 'mr-[12rpx]'"
                  @tap="handleClickHead(item.Content?.user)"
                  style="background-color: #fff0"
                  mode="object-fit:scale-down"
                  :src="item.UserDefType == 5 ? getImgUrl('/src/static/chat/smallRed.png') : imgSrc(item.Content?.user?.Head || '')"
                  fit="objectFit:scale-down"
                >
                  <template #loading>
                    <img :src="getImageStatic('1')" class="w-[60rpx] h-[60rpx]" />
                  </template>
                  <template #error>
                    <img :src="getImageStatic(item.Content?.user?.Head || '1')" class="w-[60rpx] h-[60rpx]" />
                  </template>
                </umy-loadingimg>
                <div v-if="item.UserDefType == 6">
                  <div class="line1">
                    <div class="name">{{ $t('计划') }}</div>
                    <div class="date">
                      {{ dayjs.unix(item.SendAt / 1000).format('MM-DD HH:mm') }}
                    </div>
                  </div>
                  <chat-plan :plan="item.Content" />
                </div>
                <div v-else-if="item.UserDefType == 5">
                  <div class="line1">
                    <div class="name">{{ $t('福利红包') }}</div>
                    <div class="date">
                      {{ dayjs.unix(item.SendAt / 1000).format('MM-DD HH:mm') }}
                    </div>
                  </div>
                  <div
                    class="redBox"
                    :class="
                      (item?.Content?.open === StateDrawRed.ALREADY_RECEIVED || item?.Content?.open === StateDrawRed.BECAME_INVALID) && 'opened'
                    "
                  >
                    <div class="redContent" @tap="openRed(item)">
                      <umy-img
                        class="h-[72rpx] max-w-[80rpx]"
                        src="@/static/chat/smallRedOpened.png"
                        v-if="item?.Content?.open === StateDrawRed.ALREADY_RECEIVED"
                      />
                      <umy-img class="h-[72rpx] max-w-[80rpx]" src="@/static/chat/smallRed.png" v-else />
                      <div class="boxRight">
                        <div class="text1 fz-14 line-clamp-2 text-ellipsis break-all">{{ item.Content?.Title || $t('恭喜发财，大吉大利') }}</div>
                        <div class="text2 fz-12" v-if="item?.Content?.open === StateDrawRed.ALREADY_RECEIVED">{{ $t('已领取') }}</div>
                        <div class="text2 fz-12" v-else-if="item?.Content?.open === StateDrawRed.BECAME_INVALID">{{ $t('已失效') }}</div>
                      </div>
                    </div>
                    <div class="tipText">{{ $t('微聊红包') }}</div>
                  </div>
                </div>
                <div class="right" v-else>
                  <div class="line1">
                    <umy-img class="vipImg" :src="getVipImageUrl(item.Content?.user?.Level?.Level)" />
                    <div class="name" @tap.stop="isMe(item) ? popupNickname() : handleClickName(item.Content?.user)">
                      {{ isMe(item) ? userStore.user.NickName || '--' : item.Content?.user?.NickName || '--' }}
                    </div>
                    <div class="date">
                      {{ dayjs.unix(item.SendAt / 1000).format('MM-DD HH:mm') }}
                    </div>
                  </div>
                  <nut-popover
                    v-model:visible="showPopover[item.ReqId]"
                    :offset="[isMe(item) ? 0 : 0, 0]"
                    :custom-class="[
                      isMe(item) ? 'app-popover  !fixed z-[500]' : 'app-popover !fixed  z-[500]',
                      isApp && isMe(item) ? 'me_popover' : ''
                    ]"
                    :location="index == 0 ? (isMe(item) ? 'bottom-end' : 'bottom-start') : isMe(item) ? 'top-end' : 'top-start'"
                    theme="dark"
                  >
                    <template #reference>
                      <component
                        :is="getMessageComponent(item)"
                        :item="item"
                        :isMe="isMe(item)"
                        @tap.stop="
                          hideSome();
                          showPopover[item.ReqId] = true;
                        "
                        @betOrder="betOrder"
                        @viewQuote="viewQuote"
                      />
                    </template>
                    <template #content>
                      <div class="f-row flex-wrap max-w-[560rpx]" :style="{ width: getMenu(item).length * 140 + 'rpx' }">
                        <div
                          v-for="btn in getMenu(item)"
                          :key="btn.label"
                          class="f-col f-cc p-[20rpx] w-[140rpx] fz-12"
                          @tap.stop="() => handleMenuClick(btn, item)"
                        >
                          <img class="w-[40rpx]" :src="getImgUrl(btn.icon)" />
                          <span>{{ btn.label }}</span>
                        </div>
                      </div>
                    </template>
                  </nut-popover>
                </div>
              </div>
            </nut-checkbox-group>
          </div>
          <Empty :des="$t('暂时没有对话')" v-else-if="!initLoadMsg" />
          <uni-load-more status="loading" v-else :contentText="{ contentrefresh: $t(initLoadMsg) }" />
          <view id="chatPIdEnd" class="h-[10rpx] pb-[225rpx]" ></view>
        </div>
      </scroll-view>
      <div class="messageBox" :class="[platformEnterInput ? 'enterInput' : '', isApp && enterInput && showMoreInput ? '' : '',!showBasket ? '' : 'hidden']">
        <transition name="slide-up">
          <div v-show="pasteIMG.length" class="p-a right-[0rpx] top-[-240rpx] w-[100%] h-[240rpx] bg-[#fff]" style="overflow: auto hidden">
            <div class="f-row f-a-c h-[216rpx]">
              <div class="p-r w-[180rpx] ml-[20rpx] h-[200rpx]" v-for="(imgsrc, index) in pasteIMG" :key="imgsrc.uid" :id="imgsrc.uid">
                <div v-if="imgsrc.type == 'video'" class="f-s f-row f-cc w-[180rpx] h-[180rpx] bg-[#222]">
                  <umy-loading v-if="!imgsrc.src" />
                  <video v-else :src="imgSrc(imgsrc.src)" class="w-[180rpx] h-[180rpx]"></video>
                </div>
                <div
                  class="f-s w-[180rpx] h-[180rpx] f-row f-cc"
                  v-else
                  :style="{
                    backgroundImage: `url(${imgSrc(imgsrc.src)})`,
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center'
                  }"
                >
                  <umy-loading v-if="!imgsrc.src" />
                </div>
                <nut-button
                  type="primary"
                  class="p-a w-[100%] h-[56rpx] bottom-[0rpx] left-[0rpx]"
                  @tap="() => pasteIMG.splice(index, 1)"
                  style="scale: 0.8"
                >
                  {{ $t('取消') }}
                </nut-button>
              </div>
            </div>
          </div>
        </transition>
        <transition name="slide-up">
          <div
            v-show="!!quoteItem"
            class="p-a right-[0rpx] top-[-120rpx] w-[100%] h-[120rpx] bg-[#fff] pl-[20rpx] f-row f-a-c j-s-e"
            style="overflow: hidden"
          >
            <p class="f-s">{{ quoteItem?.Content?.user?.NickName }}：</p>
            <div class="f-g over text-n-e">
              <div v-if="quoteItem?.Content?.messageType == 'video'" class="w-[100rpx] h-[100rpx] rounded-[20rpx] bg-[#aaa5] f-col f-cc">
                <umy-img src="@/static/chat/video.svg" class="w-[40rpx] h-[40rpx]" />
              </div>
              <div v-else-if="quoteItem?.Content?.messageType == 'img'" class="f-row f-cc w-[100rpx] h-[100rpx] over">
                <umy-loadingimg
                  lazy-load
                  fit="contain"
                  position="right"
                  :src="imgSrc(quoteItem?.Content?.message)"
                  class="w-[80rpx] h-[80rpx] rounded-[20rpx] f-s"
                >
                  <template #loading>
                    <div class="f-row f-cc w-[100%] h-[100%]">
                      <umy-loading />
                    </div>
                  </template>
                </umy-loadingimg>
              </div>
              <div class="htmlMsg" v-else>
                <!-- 主消息 -->
                <template v-for="(part, i) in splitMessage(quoteItem?.Content?.message)" :key="'main-' + i">
                  <span v-if="part.isAt" v-html="part.text"></span>
                  <span v-else>{{ part.text }}</span>
                </template>
              </div>
            </div>
            <nut-icon name="close" class="text-[#000] top-[0] left-[0] fz-24 f-s px-[20rpx_40rpx]" @click="() => (quoteItem = undefined)" />
          </div>
        </transition>

        <div class="f-row f-s f-w line2 inputBox">
          <view v-if="!delItemIds.showDels" class="f-row f-a-c w-[100%]">
            <view class="imgBox">
              <div style="position: relative">
                <umy-img src="@/static/chat/svg/smile.svg" alt="" srcset="" @tap="showEmoji" class="smile" />
                <Picker
                  :data="emojiIndex"
                  v-if="emojiIndex"
                  @select="selectEmoji"
                  v-show="showFace"
                  class="picker"
                  set="twitter"
                  :i18n="{
                    search: $t('搜索'),
                    categories: {
                      recent: $t('最近使用'),
                      people: $t('人物'),
                      smileys: $t('表情'),
                      nature: $t('自然'),
                      foods: $t('食物'),
                      activity: $t('活动'),
                      places: $t('地点'),
                      objects: $t('物品'),
                      symbols: $t('符号'),
                      flags: $t('旗帜'),
                      custom: $t('自定义'),
                      search: $t('搜索'),
                      searchPlaceholder: $t('搜索表情'),
                      noResults: $t('没有结果'),
                      backspace: $t('删除'),
                      clear: $t('清除'),
                      done: $t('完成'),
                      cancel: $t('取消'),
                      loading: $t('加载中'),
                      loadMore: $t('加载更多'),
                      loadMoreError: $t('加载更多失败'),
                      loadMoreEmpty: $t('没有更多了')
                    }
                  }"
                />
              </div>
            </view>
            <input
              v-model="msg"
              @input="chageValue"
              :placeholder="disabled ? $t('已禁言') : $t('输入聊天内容')"
              @keypress="send"
              :disabled="disabled"
              id="messageInput"
              maxlength="-1"
              @focus="adjustOnFocus"
              @blur="
                enterInput = false;
                showMoreInput = false;
              "
              @paste="
                (e) => {
                  pasteConten(e, pasteUpload);
                }
              "
            />
            <umy-img
              src="@/static/home/send.png"
              @tap="
                () => {
                  sendMessage();
                }
              "
              class="sendBtn"
              v-show="!disabled"
            />
            <uni-icons
              type="plus"
              size="30"
              @tap="
                showMore = !showMore;
                showLike = false;
              "
              class="sendRightBtn"
            />
          </view>
          <div v-else class="h-[92rpx] w-[100%] px-[20rpx] f-row f-a-c j-s-e">
            <span>{{ $t('已选') }} {{ delItemIds.sels.length }}</span>
            <div>
              <nut-button type="primary" @tap="delItemInfo(delItemIds.sels), (delItemIds.showDels = false)">
                {{ $t('批量删除') }}
              </nut-button>
              <nut-button class="pl-[28rpx]" @tap="(delItemIds.sels = []), (delItemIds.showDels = false)">
                {{ $t('取消') }}
              </nut-button>
            </div>
          </div>
        </div>
        <CollectPhoto v-show="showLike" ref="CollectPhotoRef" :sendPhotoMsg="sendPhotoMsg" />
        <nut-row v-if="showMore" gutter="28" class="moreArea">
          <!-- 投注 -->
          <nut-col span="6" class="cell !pl-[28rpx]" @tap="handleShowList('lottery')">
            <div class="iconBox">
              <umy-img src="/static/chat/bet.png" alt="" />
            </div>
            <div class="text">{{ $t('投注') }}</div>
          </nut-col>

          <!-- 图片上传 -->
          <nut-col span="6" class="cell" @tap="chooseImage">
            <div class="iconBox">
              <umy-img src="@/static/chat/image.png" class="img" alt="" />
            </div>
            <div class="text">{{ $t('图片') }}</div>
          </nut-col>

          <!-- 视频上传 -->
          <nut-col span="6" class="cell" @tap="chooseVideo">
            <div class="iconBox">
              <umy-img src="@/static/chat/video.svg" class="img" alt="" />
            </div>
            <div class="text">{{ $t('视频') }}</div>
          </nut-col>

          <!-- 注单 -->
          <nut-col span="6" class="cell" @tap="handleShowList('follow')">
            <div class="iconBox">
              <umy-img src="@/static/chat/order.png" class="img" alt="" />
            </div>
            <div class="text">{{ $t('注单') }}</div>
          </nut-col>

          <!-- 收藏 -->
          <nut-col
            span="6"
            class="cell"
            @tap="
              showLike = !showLike;
              showMore = false;
            "
          >
            <div class="iconBox">
              <umy-img src="@/static/chat/star.png" class="img" alt="" />
            </div>
            <div class="text">{{ $t('收藏') }}</div>
          </nut-col>

          <!-- 开奖 -->
          <nut-col span="6" class="cell" @tap="handleShowList('lotteryOpen')">
            <div class="iconBox">
              <umy-img src="@/static/chat/fram.png" class="img" style="height: 48rpx" alt="" />
            </div>
            <div class="text">{{ $t('开奖') }}</div>
          </nut-col>

          <nut-col span="6" class="cell"></nut-col>
          <nut-col span="6" class="cell"></nut-col>
        </nut-row>

        <div class="goToBottom" v-if="HasNew" @tap="goBottom()">
          <umy-img src="@/static/chat/chevronUp.png" alt="回到底部" />
        </div>
      </div>

      <nut-popup v-model:visible="visible" position="bottom" round pop-class="chatBet bg-nut-popup" teleport="body">
        <nut-sticky>
          <div class="betHead">
            <div @tap="visible = false">{{ $t('返回') }}</div>
            <div @tap="sendBet" style="color: var(--theme-color, #0c186c)" v-if="shareOrder">{{ $t('发送') }}</div>
          </div>
        </nut-sticky>
        <scroll-view class="listArea h-[80vh] pt-[20rpx] bg-[var(--theme-n-color-3,#ffffff)]" scroll-y @scrolltolower="onLoad">
          <view v-if="orderList?.length > 0" class="list">
            <view
              v-for="(item, index) in orderList"
              :key="item.OrderId"
              class="f-col p-r"
              :class="['bg-theme', 'rounded-[8rpx]', selectIndex === index ? 'active' : '']"
              style="margin-bottom: 8rpx"
              @tap="selectIndex = index"
            >
              <view class="f-row text-center items-center">
                <umy-img class="w-[80rpx] h-[80rpx] icon" :src="'@/static/lottery/typeicon/' + lotteryImgbgs[item.LotteryCode]" />
                <view class="f-col p-a left-1/2 -translate-x-1/2">
                  <view class="title fz-14">{{ item.LotteryCodeName }}</view>
                  <text class="rightText fz-12">{{ $t('第') }}{{ item.PeriodNum }}{{ $t('期') }}</text>
                </view>
                <view class="f-col ml-auto">
                  <view class="line-clamp-2 max-w-[160rpx] text-ellipsis fz-12 break-all">{{ item.Amount + item.Currency }} </view>
                  <nut-button v-show="item?.State == 1" size="mini" type="primary" color="#e9e9e9" round @tap.stop="betCancel(item)">
                    <text class="text-[#0c176c] text-[24rpx] px-2">{{ $t('撤单') }}</text>
                  </nut-button>
                </view>
              </view>
              <view class="middleText my-[20rpx] content-center">
                <view class="text1 !fz-14">
                  {{ item.PlayTypName }}-{{ item.PlaySubTypName }}-
                  <text v-for="it in item.BetDetail" :key="it" class="inline-block">{{ it }}</text>
                </view>
              </view>
            </view>
          </view>

          <Empty v-else :des="$t('暂时无数据')" />
          <uni-load-more
            v-show="loading"
            status="loading"
            :contentText="{
              contentdown: $t('点击更多'),
              contentrefresh: $t('正在加载...'),
              contentnomore: $t('没有更多了')
            }"
          />
        </scroll-view>
      </nut-popup>
      <nut-popup v-model:visible="lotteryVisible" position="bottom" round pop-class="chatBet  bg-nut-popup" teleport="body">
        <nut-sticky>
          <div class="betHead f-s">
            <div @tap.stop="lotteryVisible = false">{{ $t('返回') }}</div>
          </div>
        </nut-sticky>
        <Lottery />
      </nut-popup>
      <nut-popup v-model:visible="lotteryOpenVisible" position="bottom" round pop-class="chatBet h-[88dvh] bg-nut-popup" teleport="body">
        <nut-sticky>
          <div class="betHead f-s">
            <div @tap.stop="lotteryOpenVisible = false">{{ $t('返回') }}</div>
          </div>
        </nut-sticky>
        <last-open :show-title="false" />
      </nut-popup>
      <nut-popup v-model:visible="atVisible" position="bottom" round pop-class="chatBet bg-nut-popup">
        <nut-sticky>
          <div class="betHead">
            <div @tap="atVisible = false">{{ $t('返回') }}</div>
            <div
              @tap="
                () => {
                  sendMessage();
                }
              "
              style="color: var(--theme-color, #0c186c)"
            >
              {{ $t('发送') }}
            </div>
          </div>
        </nut-sticky>
        <scroll-view class="listArea bg-[white]" scroll-y :lower-threshold="50" @scrolltolower="onLoad2" :style="{ height: '80vh' }">
          <view v-if="list && list.length > 0" class="atUserList">
            <view v-for="item in list" :key="item.Account" class="userItem" @tap="handleSelectAt(item)">
              <umy-img v-if="item.Head" :src="getImageStatic(item.Head)" class="head" />
              <umy-img v-else src="/static/chat/head/1.png" class="head" />
              <view class="middleText">
                {{ item.NickName || '--' }}
              </view>
            </view>
          </view>

          <Empty v-else :des="$t('暂时数据')" />
          <uni-load-more
            v-show="loading2"
            status="loading"
            :contentText="{
              contentdown: $t('点击更多'),
              contentrefresh: $t('正在加载...'),
              contentnomore: $t('没有更多了')
            }"
          />
        </scroll-view>
      </nut-popup>
    </div>
    <Basket ref="basketRef" />
    <nut-popup v-model:visible="showDiabled" pop-class="muteModal">
      <div class="flex modalLine1">
        <div>
          <umy-img :src="getImageStatic(detailItem?.Head)" class="head" v-if="detailItem?.Head" />
          <umy-img class="head" src="@/static/chat/head/1.png" v-else />
        </div>
        <div class="right">
          <div>{{ detailItem.NickName || '--' }}</div>
          <div>{{ $t('账号') }} {{ detailItem.Account }}</div>
        </div>
      </div>
      <div class="muteModalBody">
        <div class="flex modalLine2">
          <div>{{ $t('会员禁言') }}</div>
          <nut-switch style="transform: scale(0.88)" :modelValue="isMute" @tap="changeMute(!isMute)" />
        </div>
        <div class="btns">
          <nut-button type="primary" block @tap="onConfirm">{{ $t('删除聊天记录') }}</nut-button>
          <nut-button @tap="showDiabled = false" type="default" block>{{ $t('取消') }}</nut-button>
        </div>
      </div>
    </nut-popup>
    <nut-popup v-model:visible="showRed" pop-class="redPop" :close-on-click-overlay="false">
      <div class="redContent">
        <div
          v-if="showReadRule?.IsShowRule"
          class="bg-[#f65959] py-[56rpx] fz-16 w-[540rpx] h-[690rpx] rounded-[40rpx] f-col f-a-c text-[var(--theme-n-color-2,#ffffff)]"
        >
          <b>{{ $t('领取规则') }}</b>
          <p class="fz-14 mt-[20rpx]">{{ $t('1、昨天充值金额达') }} {{ showReadRule.YesterdayTotalRchg }}</p>
          <p class="fz-14 mt-[20rpx]">{{ $t('2、昨天投注金额达') }} {{ showReadRule.YesterdayTotalBet }}</p>
          <p class="fz-14 mt-[20rpx] text-[#eee]">{{ $t('满足以上两个条件，可领取福利红包') }}</p>
        </div>
        <div @tap.stop="goToRedDetail" v-else class="bg-[#0001] rounded-[40rpx]">
          <umy-loadingimg :src="imgSrc(redItem.Content.Url)" class="bgImg w-[540rpx] h-[690rpx]">
            <template #loading>
              <div class="f-row f-cc w-[100%] h-[100%]">
                <umy-loading />
              </div>
            </template>
            <template #error>
              <div class="f-row f-cc w-[100%] h-[100%]">
                <umy-img src="@/static/chat/redBack2.png" class="w-[540rpx] h-[690rpx]" />
              </div>
            </template>
          </umy-loadingimg>
          <div class="redTexts">
            <div class="text1">{{ $t('福利红包') }}</div>
            <div class="text2">{{ redItem?.Content?.Title || $t('恭喜发财，大吉大利') }}</div>
          </div>
        </div>
        <div class="closeIcon">
          <nut-icon name="close" @tap="showRed = false" />
        </div>
      </div>
    </nut-popup>
    <nut-popup v-model:visible="redDetailShow" closeable pop-class="w-[100%]" position="bottom" :close-on-click-overlay="false">
      <red-detail :item="redItem" @close="redDetailShow = false" />
    </nut-popup>
    <nut-popup v-model:visible="showVideo.bool" pop-class="w-[100%]" closeable>
      <video class="w-[100%] max-h-[2640rpx]" :src="showVideo.src" controls></video>
    </nut-popup>

    <nut-dialog
      teleport="#app"
      v-model:visible="show"
      :title="t('设置我的昵称')"
      :ok-text="t('设置')"
      :cancel-text="t('取消')"
      @ok="onNickNameConfirm"
    >
      <view class="dialog-body">
        <nut-input v-model="userName" input-style="border:2rpx solid #eaeaea; border-radius: 16rpx; padding: 20rpx;" :placeholder="t('请输入昵称')" />
        <div class="pt-[20rpx]" v-if="!mConfig.showPuzzleCaptchaKey">
          <captaha v-model:Answer="loginData.Answer" v-model:ID="loginData.ID"/>
        </div>
        <umy-slider-captcha v-else :modelValue="showCaptcha" @update:modelValue="updateShowCaptcha"
                            @success="startSet" v-model:ID="loginData.PuzzleCaptchaKey" />
      </view>
    </nut-dialog>
    <nut-dialog
      teleport="#app"
      v-model:visible="showRemarkDialog"
      :title="t('好友备注')"
      :ok-text="t('备注')"
      :cancel-text="t('取消')"
      @ok="onConfirmRemark"
    >
      <view class="dialog-body">
        <nut-input v-model="bName" input-style="border:2rpx solid #eaeaea; border-radius: 16rpx; padding: 20rpx;" :placeholder="t('请输入备注')" />
      </view>
    </nut-dialog>
    <nut-dialog no-cancel-btn teleport="#app" v-model:visible="showMsgDialog" :title="item?.Content?.user?.NickName" :ok-text="t('确认')">
      <div class="custom-html-content" v-html="item?.Content?.message || ''"></div>
    </nut-dialog>
    <nut-dialog v-model:visible="orderVisible" :title="t('撤单提醒')" :content="orderContent" @ok="handleOk" class="PBOX" />
  </umy-theme>
</template>

<style lang="scss" scoped>
:deep() {
  .nut-navbar__title {
    font-size: 36rpx;
    margin-left: 16rpx;
  }

  .nut-navbar {
    background-color: rgba(237, 237, 237, 0.9);
    border-bottom: 2rpx solid rgb(213, 213, 213);
  }
}

.dark {
  #chatRoom {
    img.img {
      filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
    }

    .sendBtn {
      filter: invert(75%) sepia(40%) saturate(248%) hue-rotate(1deg) brightness(81%) contrast(88%);
    }

    background-color: #202125;

    .vip {
      background: linear-gradient(90deg, #b9a37a 0%, #928160 100%);
    }

    .line3 {
      background-color: #31343b;
      border-radius: 16rpx;
      color: #fff;
      // & > img {
      //   filter: invert(78%) sepia(19%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
      // }
      $_thmem_back4: #b9a37a;

      .title {
        color: $_thmem_back4;
      }

      .btn {
        button {
          background-color: $_thmem_back4 !important;
          border-color: $_thmem_back4 !important;
          color: #fff;
        }
      }
    }

    .moreArea {
      background-color: #31343b;

      .iconBox {
        background-color: rgb(63, 66, 75);

        .img {
          filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(255%) contrast(86%);
        }
      }
    }
  }

  .betHead {
    background-color: #31343b !important;
    color: #fff !important;
  }
}

.dark_green {
  #chatRoom {
    img.img {
      filter: invert(97%) sepia(75%) saturate(7287%) hue-rotate(13deg) brightness(99%) contrast(106%);
    }

    background-color: #202125;

    // min-height: 100vh;
    .name {
      color: rgba($color: #fff, $alpha: 0.9);
    }

    .vip {
      background: linear-gradient(90deg, #c9fc01 0%, #a4fc01 100%);
      color: #222939;
    }

    .line3 {
      background-color: #31343b;
      border-radius: 16rpx;
      color: #fff;
      // & > img {
      //   filter: invert(78%) sepia(19%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
      // }
      $_thmem_back4: #c9fc01;

      .title {
        color: $_thmem_back4;
      }

      .btn {
        button {
          background-color: $_thmem_back4 !important;
          border-color: $_thmem_back4 !important;
          color: #222939;
        }
      }
    }

    .moreArea {
      background-color: #31343b;

      .iconBox {
        background-color: rgb(63, 66, 75);

        .img {
          filter: invert(97%) sepia(75%) saturate(7287%) hue-rotate(13deg) brightness(99%) contrast(106%);
        }
      }
    }
  }

  .betHead {
    background-color: #31343b !important;
    color: #fff !important;
  }
}

.chatRoom {
  // margin-top: 100rpx;
  // height: calc(100vh - 200rpx - env(safe-area-inset-bottom));
  // height: max(100%, 100vh);
  background-color: rgb(237, 237, 237);
  display: flex;
  overflow: hidden;
  flex-direction: column;

  .chatList {
    overflow: auto;
    padding: 20rpx 30rpx 20rpx;
    -webkit-overflow-scrolling: touch;
    flex: 1;
    background-size: 100% 100%;
    background-position: center;
  }

  .filter {
    filter: grayscale(80%);
    scale: 1.2;
  }

  .chatItem {
    display: flex;
    clear: both;
    margin-bottom: 32rpx;

    .head {
      border-radius: 50%;
      width: 60rpx;
      height: 60rpx;
      margin-right: 16rpx;
    }

    .line1 {
      display: flex;
      font-size: 24rpx;
      height: 44rpx;
      align-items: center;
      margin-bottom: 4rpx;

      .vip {
        line-height: 32rpx;
        // padding: 4rpx 6rpx;
        border-radius: 20rpx;
        background: linear-gradient(90deg, rgb(75, 88, 240) 0%, rgb(16, 31, 112) 100%);
        margin-right: 16rpx;
        color: #fff;
        font-size: 22rpx;
        text-align: center;
        min-width: 64rpx;
        height: 32rpx;
      }

      .vipImg {
        height: 32rpx;
        margin-right: 16rpx;
      }

      .name {
        color: #0c186c;
        margin-right: 16rpx;
      }

      .date {
        color: rgb(153, 153, 153);
        margin-right: 16rpx;
      }
    }
  }

  .chatItem2 {
    flex-direction: row-reverse;

    :deep(.nut-popover-wrapper) {
      float: right;
    }

    .line1 {
      flex-direction: row-reverse;

      .vip {
        margin-right: 0;
      }
    }

    .line2 {
      float: right;
    }

    .linePhoto {
      justify-content: flex-end;
    }

    .head {
      margin-left: 15rpx;
      margin-right: 0;
    }
  }

  .redBox {
    background: linear-gradient(90deg, rgb(237, 160, 80) 0%, rgb(246, 97, 42) 100%);
    width: 480rpx;
    padding: 22rpx 44rpx 0;
    border-radius: 12rpx;
    height: 160rpx;

    .redContent {
      display: flex;
      align-items: center;
      color: #fff;
      margin-bottom: 16rpx;

      .boxRight {
        margin-left: 20rpx;
      }
    }

    .tipText {
      color: #fff;
      font-size: 24rpx;
      border-top: 1rpx solid rgba($color: #fff, $alpha: 0.5);
    }
  }

  .opened {
    background: linear-gradient(90deg, rgba(237, 160, 80, 0.7) 0%, rgba(246, 97, 42, 0.7) 100%);
  }
}

.messageBox {
  color: rgb(153, 153, 153);
  position: fixed;
  bottom: 0;
  z-index:8;
  left: 0;
  width: 100%;
  border-top: 4rpx solid #ccc6;
  box-shadow: 0 2rpx 12rpx rgba(177, 177, 177, 0.18);
  background-color: rgb(245, 245, 245);

  // padding-bottom: 36rpx;
  &.enterInput {
    /* #ifdef H5 */
    padding-bottom: 0rpx;
    /* #endif */
    /* #ifdef APP */
    padding-bottom: 36rpx;
    /* #endif */
  }

  .line1 {
    height: 80rpx;
    align-items: center;
    padding: 0 20rpx;

    img {
      width: 48rpx;
      margin-right: 40rpx;
    }

    .likeBox {
      width: 68rpx;
      height: 68rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 40rpx;
      margin-left: -10rpx;
      border-radius: 12rpx;
    }
  }

  .line2 {
    background-color: rgb(246, 246, 246);
    height: 100rpx;
    align-items: center;
    border-bottom: 4rpx solid rgb(236, 236, 236);
  }

  .nut-input {
    // padding: 0;
    padding-left: 0 !important;
    padding-right: 0 !important;
    margin-left: 80rpx;
    // margin-right: 20rpx;
    background-color: rgb(245, 245, 245);
    margin-bottom: 0 !important;
    border-radius: 2000rpx !important;
    height: 92rpx;
    border: 0 !important;
  }

  .sendBtn {
    width: 52rpx;
    margin: 20rpx;
  }

  .smile {
    margin-right: 40rpx;
    font-size: 48rpx;
  }

  .sendRightBtn {
    // width: 48rpx;
    font-size: 48rpx;
    margin-right: 20rpx;
    font-weight: bold;
  }

  .imgBox {
    position: absolute;
    left: 20rpx;
    // top: 82rpx;
    height: 96rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;

    img {
      width: 48rpx;
      height: 48rpx;
      margin-right: 12rpx;
    }
  }

  .moreArea {
    background-color: rgb(246, 246, 246);
    padding: 20rpx;
    padding-top: 58rpx;
    padding-bottom: 58rpx;
    .iconBox {
      width: 116rpx;
      height: 116rpx;
      border-radius: 24rpx;
      background-color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .text {
      text-align: center;
      margin-top: 10rpx;
      line-height: 44rpx;
      font-size: 26rpx;
      color: rgb(102, 102, 102);
    }
  }
}

.chatBet {
  .betHead {
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: rgb(245, 245, 245);
    padding: 0 30rpx;
    font-weight: bold;
    color: rgb(102, 102, 102);
  }

  .list {
    padding: 0 30rpx;
    background-color: #fff;

    .active {
      border: 2rpx solid #0c176c9a;
      border-radius: 16rpx;
      --theme-rgb: 12, 24, 108;
      background-color: rgba(var(--theme-color-rgb, var(--theme-rgb)), 0.1);
    }

    .middleText {
      margin-left: 20rpx;
      line-height: 40rpx;

      .title {
        font-weight: bold;
      }

      .text1 {
        font-size: 22rpx;
        font-weight: bold;
        color: rgb(153, 153, 153);
      }
    }

    .rightText {
      color: rgb(102, 102, 102);
      font-size: 24rpx;
      line-height: 40rpx;
      text-align: right;

      .text2 {
        font-size: 22rpx;
      }
    }
  }
}

.picker {
  position: absolute;
  // top: -880rpx;
}

.atUserList {
  padding: 20rpx;

  .userItem {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;

    .head {
      border-radius: 50%;
      width: 60rpx;
      height: 60rpx;
      margin-right: 16rpx;
    }
  }
}

.modalLine1 {
  padding: 38rpx 30rpx;
  border-bottom: 2rpx solid rgb(238, 238, 238);

  .head {
    width: 100rpx;
    height: 100rpx;
  }

  align-items: center;

  .right {
    margin-left: 30rpx;
  }
}

.muteModalBody {
  width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  position: relative;
  padding: 0 20rpx 20rpx;

  .modalLine2 {
    justify-content: space-between;
    align-items: center;
    height: 90rpx;
    font-size: 32rpx;
    padding: 0 20rpx;
    margin-bottom: 16rpx;
  }
}

.goToBottom {
  position: fixed;
  top: 300rpx;
  right: 0;
}

.redPop {
  background-color: inherit;

  .closeIcon {
    color: #fff;
    margin: 68rpx auto 0;
    font-size: 84rpx;
    text-align: center;
  }

  .redContent {
    position: relative;

    .bgImg {
      width: 540rpx;
    }

    .redTexts {
      position: absolute;
      text-align: center;
      top: 140rpx;
      left: 0;
      right: 0;
      line-height: 44rpx;

      .text1 {
        color: rgb(255 161 130);
        margin-bottom: 24rpx;
        font-size: 36rpx;
      }

      .text2 {
        color: rgb(255 243 206);
        font-size: 42rpx;
        margin-bottom: 134rpx;
      }

      .openImg {
        width: 192rpx;
        margin: 0 auto;
      }
    }
  }
}

:deep(.emoji-mart-bar-preview) {
  display: none;
}

:deep(.nut-dialog) {
  background: var(--theme-n-color-2, #ffffff) !important;
}

:deep(.nut-button--primary) {
  color: var(--theme-txt-color-1, #000000) !important;
}

:deep(.nut-notify) {
  color: var(--theme-n-color-2, #ffffff) !important;
  padding: 4rpx 20rpx;
  min-height: 44rpx;
}

.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 166rpx;
}

.text {
  text-align: center;
  font-size: 24rpx;
  margin-top: 12rpx;
  color: #333;
}

.bg-nut-popup {
  --nut-white: var(--theme-n-color-2, #ffffff) !important;
}

:deep(.nut-navbar) {
  top: var(--layout-offset-head) !important;
}

:deep(.app-popover .nut-popover-content) {
  overflow-y: unset !important;
}

:deep(.me_popover .nut-popover-content) {
  transform: translateX(-100%) !important;
}

:deep(#messageInput) {
  //--nut-input-padding: 0 0;
  width: 100%;
  height: 100rpx;
  padding-left: 88rpx;

  input {
    height: 100%;
  }
}

:deep(.emoji-mart.emoji-mart-static.picker) {
  top: auto;
  bottom: 120rpx;
}

.scrollBoxHeight {
  height: calc(var(--layout-nonav-view-h) );

  /* #ifdef APP */
  height: calc(var(--layout-nonav-view-h));

  /* #endif */

}

:deep(.emoji-mart-bar) {
  display: none !important;
}
.nut-row > .nut-col:first-child {
  padding-left: 28rpx !important;
}
</style>
