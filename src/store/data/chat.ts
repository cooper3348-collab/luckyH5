import { defineStore } from 'pinia';
import {
  getGroupListV2,
  getGroupUserInfoList,
  getPerm,
  delChatGroupMsg,
  delFriendMsg,
  type groupDetail
} from '@/api/im/group';
import { getFriendList, applyFriendList } from '@/api/im/friend';
import type { applyList, friendList } from '@/api/im/friend';
import type { WS } from '@/api/im/ws';
import WsChat from "@/api/im/ws";

const GROUP_INFO_CACHE_KEY = 'GROUP_MSG_INFO_CACHE';

function getCachedGroupInfo(): Record<string, { Msg: any; UnReadCnt: number }> {
  try {
    const data = uni.getStorageSync(GROUP_INFO_CACHE_KEY);
    return (data && typeof data === 'object') ? data : {};
  } catch {
    return {};
  }
}

function setCachedGroupInfo(data: Record<string, { Msg: any; UnReadCnt: number }>) {
  uni.setStorageSync(GROUP_INFO_CACHE_KEY, data);
}

export const useChat = defineStore('chat_data', {
  state() {
    return {
      Counts: {
        friends: { all: 0, idx: 1 },
        applyfriend: { all: 0, idx: 1 },
        groupChat: { all: 0, idx: 1 }
      },
      friends: [],
      applyfriend: [],
      groupChat: [],
      groupMsgChat: [],
      createGroup: false,
      isRead: uni.getStorageSync('number')||0,
      ws: WsChat()
    } as {
      friends: friendList['List'];
      applyfriend: applyList[];
      groupChat: groupDetail[];
      groupMsgChat: groupDetail[];
      Counts: {
        friends: { all: number; idx: number };
        applyfriend: { all: number; idx: number };
        groupChat: { all: number; idx: number };
      };
      createGroup: boolean;
      isRead: number;
      ws?: WS;
    };
  },

  getters: {
    getFriendApply(store) {
      return store.applyfriend || [];
    },
    getFriendLists(store) {
      return store.friends || [];
    },
    getGroupChats(store) {
      return store.groupChat || [];
    },
    getGroupMsgChats(store) {
      return store.groupMsgChat || [];
    }
  },

  actions: {
    init() {
      this.apiApplyFriend().then();
      this.apiGroupList({ Idx: 1 }).then();
    },

    getPerm() {
      getPerm().then((res) => {
        this.createGroup = res.CreateGroupPerm;
      });
    },

    clear() {
      this.groupChat = [];
      this.groupMsgChat = [];
    },
    changeDot(){
      const temp=getCachedGroupInfo()
      let count = 0
      Object.values(temp).map((x)=>{
        count+=x.UnReadCnt
      })
      this.isRead=count
      uni.setStorageSync("number",count)
    },
    async apiFriends(page: { Idx: number; Size?: number; Account?: string }) {
      if (page.Idx === 1) {
        this.friends = [];
      }
      this.Counts.friends.idx = page.Idx;
      page.Size = page.Size || 30;

      const req = await getFriendList(page as { Idx: number; Size: number; Account?: string });
      if (req.status?.Code === 'ES_1000') {
        const { Count = 0, List } = req.data || {};
        this.friends.push(...(List || []));
        this.Counts.friends.all = Count || 0;
      }
    },

    async apiApplyFriend() {
      this.Counts.applyfriend.idx = -1;
      const req = await applyFriendList();
      if (req.status?.Code === 'ES_1000') {
        const { Friends } = req.data || {};
        this.applyfriend = Friends || [];
        this.Counts.applyfriend.all = this.applyfriend.length;
      }
    },

    updateGroupList(targetKey: 'groupMsgChat' | 'groupChat', rows: any[] = []) {
      const merged = [...this[targetKey], ...rows];
      const map = new Map<string, any>();
      for (const item of merged) {
        map.set(item.Code, item); // 后面覆盖前面
      }
      this[targetKey] = Array.from(map.values());
    },

    /**
     * 加载 Msg 和 UnReadCnt，支持本地缓存优先加载，接口刷新，完成后排序
     */
    async loadGroupExtraInfo(rows: any[]) {
      const cache = getCachedGroupInfo();
      const updates: Record<string, { Msg: any; UnReadCnt: number ,Banned:boolean}> = {};

      // 1. 优先使用缓存填充 groupMsgChat
      this.groupMsgChat = this.groupMsgChat.map((item) => {
        const local = cache[item.Code];
        return local ? { ...item, ...local } : item;
      });

      // 2. 发起异步接口请求
      const tasks = rows.map(async (item) => {
        try {
          const res = await getGroupUserInfoList({ GroupCode: item.Code });
          if (res.status?.Code === 'ES_1000') {
            const { Msg, UnReadCnt,Banned } = res.data;
            updates[item.Code] = { Msg, UnReadCnt,Banned };
          }
        } catch (e) {
          console.warn(`加载群组 ${item.Code} 附加信息失败`, e);
        }
      });

      await Promise.all(tasks);

      // 3. 应用更新
      this.groupMsgChat = this.groupMsgChat.map((item) => {
        const update = updates[item.Code];
        return update ? { ...item, ...update } : item;
      });


      // 4. 排序
      this.groupMsgChat.sort((a, b) => {
        const t1 = a?.Msg?.SendAt || 0;
        const t2 = b?.Msg?.SendAt || 0;
        return t2 - t1;
      });

      // 5. 缓存更新
      const temp ={ ...cache, ...updates }
      console.log(this.groupMsgChat)
      setCachedGroupInfo(temp);
      this.changeDot()
    },

    /**
     * 聊天列表专用：包含 Msg 的群组
     */
    async apiGroupMsgList({ Idx, Size = 30 }: { Idx: number; Size?: number }) {
      const req = await getGroupListV2({ Idx, Size});
      if (req?.status?.Code === 'ES_1000') {
        const { Rows = [] } = req.data;
        this.updateGroupList('groupMsgChat', Rows);
        await this.loadGroupExtraInfo(Rows);
      }
    },

    /**
     * 群组管理页面用：不带 Msg 的列表
     */
    async apiGroupList({ Idx, Size = 30 }: { Idx: number; Size?: number }) {
      if (Idx === 1) {
        this.groupChat = [];
      }

      this.Counts.groupChat.idx = Idx;
      const req = await getGroupListV2({ Idx, Size });

      if (req?.status?.Code === 'ES_1000') {
        const { Count = 0, Rows = [] } = req.data;
        this.updateGroupList('groupChat', Rows);
        this.Counts.groupChat.all = Count;
      }
    },

    async delChatGroupMsg(GroupCode: string) {
      const req = await delChatGroupMsg({ GroupCode });
      if (req.status?.Code === 'ES_1000') {
        this.groupChat = this.groupChat.filter((item) => item.Code !== GroupCode);
      }
    },

    async delChatFriendMsg(FriendAccount: string, MsgId: string) {
      await delFriendMsg({ FriendAccount, MsgId });
      // 可补充逻辑：删除后更新 chat 数据
    }
  }
});
