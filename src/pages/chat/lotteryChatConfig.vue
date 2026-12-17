<script setup lang="ts">
import {ref, onMounted, computed, reactive} from 'vue';
import {
  getGroupUserPage,
  type groupUserInfo,
  UserExitGroup,
  pullUserToGroup,
  removeGroupUser,
  getGroupAdmin,
  imSetGroupUser,
  imSetGroupMsgCnt
} from '@/api/im/group';
import {useChat, useConfig, useUser} from '@/store';
import {t} from '@/i18n';
import {getGroupAddUser} from '@/api/im/friend';
import {goReplace, goRoute} from '@/utils/route';
import {useQuery} from '@/utils/useQuery';
import UmyImg from "@/components/umy-img.vue";
import RuleInfo from "@/pages/chat/components/item/ruleInfo.vue";
import {customerList} from "@/api/user";
import {lotteryLiveWinTipGet, lotteryLiveWinTipSet} from "@/api/lottery";
import {rpxToPx} from "@/utils/rpxtopx";

const query = useQuery((options) => {
});
const list = ref<groupUserInfo[]>([]);
const list1 = ref<groupUserInfo[]>([]);
const userStore = useUser();
const showAll = ref(false);
// 弹窗
const keyword = ref('');
const showRule = ref(false);
const userIdx = ref(1);
const finished2 = ref(false);
const loading2 = ref(false);
const screenWidth = ref(750)
const CntNum = ref(0)
const open = ref(false)
const openOld = ref(false)
const openVoice = ref(false)
const openVoiceOld = ref(false)
const mConfig=useConfig()
const deHead=ref('')
onMounted(() => {
  const sysInfo = uni.getSystemInfoSync()
  deHead.value=mConfig.getSys("LIVE_ROOM_ROBOT_NAME_AVATAR")||''
  screenWidth.value = sysInfo.windowWidth
  if(screenWidth.value>rpxToPx(750)){
    screenWidth.value=rpxToPx(750)
  }
  deHead.value=mConfig.getSys("LIVE_ROOM_ROBOT_NAME_AVATAR")||''
  CntNum.value = Number(uni.getStorageSync('CntNum') || '30')
  getData()
  customerList({IsInternal: true}).then((res) => {
    list1.value = res.map((x) => {
      let head = x.Head
      if(x.Head==""){
        head=deHead.value
      }
      return {
        ...x,
        Head:head,
        Account: x.UserAccount,
        MemberType: 2,
        NickName: x.Name,
        Pinyin: t('客服')
      }
    })
  });
  lotteryLiveWinTipGet().then((res) => {
    openOld.value = res.WinTip
    open.value = res.WinTip
    openVoiceOld.value = res.WinTipVoice
    openVoice.value = res.WinTipVoice
  })
});

const change = (e) => {
  if(e!=openOld.value){
    lotteryLiveWinTipSet({
      WinTip: e
    }).then(()=>{
      openOld.value=e
    })
  }

}

const change1 = (e) => {
  if(e!=openVoiceOld.value){
    lotteryLiveWinTipSet({
      WinTipVoice: e
    }).then(()=>{
      openVoiceOld.value=e
    })
  }
}

// 获取群成员列表
const getData = () => {
  if (loading2.value) {
    return;
  }
  if (userIdx.value == 1) {
    finished2.value = false;
  }
  loading2.value = true;
  getGroupUserPage({
    GroupCode: `${query.value.Group}`,
    Account: keyword.value || undefined,
    Idx: userIdx.value,
    Size: 50
  }).then((res) => {
    loading2.value = false;
    if (res.status?.Code === 'ES_1000') {
      if (userIdx.value == 1) {
        list.value = [];
      }
      const Rows = (res.data?.Rows || [])
      list.value = [...list.value, ...Rows];
      if (list.value?.length >= res.data.Count) {
        finished2.value = true;
      }
    } else {
      finished2.value = true;
    }
  });
};

const handleShowAll = () => {
  goRoute({url: '/pages/chat/lotteryChatUser', query: {...query.value}});
};


const getName = (Account: string) => {
  return Account[0] + '***' + Account[Account?.length - 1];
};
const moreList = [
  {name: '客服', icon: '/static/light_green/chat_service.png', action: 'service'},
  {name: '充值', icon: '/static/light_green/chat_recharge.png', action: 'recharge'},
  {name: '提现', icon: '/static/light_green/chat_withdraw.png', action: 'withdraw'},
  {name: '开奖走势', icon: '/static/light_green/chat_history.png', action: 'history'},
  {name: '追号记录', icon: '/static/light_green/chat_order.png', action: 'order'},
  {name: '玩法规则', icon: '/static/light_green/chat_rule.png', action: 'rule'},
]

function goRecharge() {
  goRoute("/pages/me/menu?name=replenish&title=" + t("充值"))
}

function goWithdraw() {
  goRoute("/pages/me/menu?name=withdraw&title=" + t("提现"))
}

function goRule() {
  showRule.value = true
}

function goOrder() {
  goRoute('/pages/me/menu?name=LotteryOrder&sel1=1&title=' + t('追号记录'));
}

const goHistory = (goTrend: boolean = false) => {
  goRoute({
    url: '/pages/chat/lotteryChatHistory',
    query: {
      TypCode: query.value.TypCode,
      LotteryCode: query.value.LotteryCode,
      showTyp: goTrend ? "trend" : ''
    }
  });
};

function handleClick(item) {
  switch (item.action) {
    case 'service':
      userStore.showService = true
      break
    case 'recharge':
      goRecharge()
      break
    case 'withdraw':
      goWithdraw()
      break
    case 'history':
      goHistory(true)
      break
    case 'order':
      goOrder()
      break;
    case 'rule':
      goRule()
      break
    default:
      console.log('点击按钮:', item.action)
  }
}

const clickCnm = (value) => {
  CntNum.value = value
  uni.setStorageSync('CntNum', value)
}
const clickItem = (item: any) => {
  if (item.MemberType == 2) {
    goRoute({
      url: '/pages/chat/chat',
      query: {Code: item.Account, Name: item.NickName || t('好友'), Type: 'friend'}
    });
  }
}

const newList = computed(() => {
  const arr = [...list1.value, ...list.value];
  return arr.splice(0, 5)
});

const goBack = () => {
  uni.navigateBack();
};
</script>

<template>
  <umy-theme class="lottery text-[#000]" :show="false">
    <view class="h-[calc(101rpx+var(--umy-bar-top))] pt-[var(--umy-bar-top)] f-row f-cc chat_top p-r z-[3002]">
      <view @tap="goBack" class="p-a left-[34rpx]">
        <uni-icons type="left" color="var(--theme-n-color-3) !important" size="40rpx"/>
      </view>
      <view class="f-row text-[var(--theme-n-color-3)] fz-17">
        {{ $t('房间设置') }}
      </view>
    </view>
    <div class="commonContent bg-[var(--theme-n-color-6,#eeeeee)]">
      <div class="flex line1 fz-14" @tap.stop="handleShowAll">
        <div>{{ $t('成员') }}</div>
        <div class="right">
          {{ $t('查看所有成员') }}
          <nut-icon :name="!showAll ? 'rect-right' : 'rect-down'" :class="{ 'nut-icon-am-jump': showAll }"
                    class="nut-icon-am-infinite"/>
        </div>
      </div>
      <div class="p-r bg-[white]">
        <view class="flex f-w pt-[10rpx] pb-[45rpx]">
          <view v-for="item in newList" :key="item.Account" class="userItem f-col f-j-c f-cc p-r"
                :style="{ width: screenWidth / 5 + 'px' }" @tap="clickItem(item)">
            <umy-avatar :user="item" width="40px"/>
            <view class="p-a right-[10rpx] fz-10 text-[white] p-[6rpx] bg-[#ef657d] rounded-[7rpx]"
                  v-if="item.MemberType==2">{{ $t('客服') }}
            </view>
            <view class="fz-10 text-[#33d3d3d] mt-[10rpx]">{{ item.NickName || getName(item.Account) }}</view>
          </view>
        </view>
      </div>
      <view class="bg-[white] mt-[20rpx] f-col">
        <view class="m-[20rpx]">{{ $t('房间应用') }}</view>
        <view class="w-full f-col  fz-12 my-[26rpx] ">
          <view class="flex f-row">
            <view
                v-for="(item, index) in moreList.slice(0,5)"
                :key="index"
                class="f-col f-j-c f-a-c"
                :style="{ width: screenWidth / 5 + 'px' }"
                @tap.stop="handleClick(item)"
            >
              <umy-img :src="item.icon" class="w-[50rpx] h-[50rpx]"/>
              <view class="mt-[16rpx]">{{ $t(item.name) }}</view>
            </view>
          </view>

          <!-- 第二行 -->
          <view class="flex mt-[26rpx]">
            <view
                v-for="(item, index) in moreList.slice(5,6)"
                :key="index"
                class="f-col f-j-c f-a-c"
                :style="{ width: screenWidth / 5 + 'px' }"
                @tap.stop="handleClick(item)"
            >
              <umy-img :src="item.icon" class="w-[50rpx] h-[50rpx]"/>
              <view class="mt-[16rpx]">{{ $t(item.name) }}</view>
            </view>
          </view>
        </view>
      </view>
      <view class="fz-14 m-[20rpx]">{{ $t('聊天设置') }}</view>
      <view class="bg-[white] f-col">
        <view class="f-row j-s-e p-[20rpx] f-a-c">
          <view>{{ $t('中奖提示') }}</view>
          <nut-switch v-model="open" @change="change"/>
        </view>
        <view class="f-row j-s-e p-[20rpx] f-a-c">
          <view>{{ $t('游戏音乐') }}</view>
          <nut-switch v-model="openVoice" @change="change1"/>
        </view>
        <view class="f-row j-s-e p-[20rpx] f-a-c">
          <view>{{ $t('冷热期数统计') }}</view>
          <view class="f-row">
            <view @tap="clickCnm(30)" class="rounded-[10rpx] px-[20rpx] py-[10rpx]"
                  :class="CntNum==30?'text-[white] bg-[#58b7f6] border-[#58b7f6]':'border-1 border-[#d7d8e9] bg-[white] text-[#000]'">
              30
            </view>
            <view @tap="clickCnm(50)" class="rounded-[10rpx] px-[20rpx] py-[10rpx] mx-[20rpx]"
                  :class="CntNum==50?'text-[white] bg-[#58b7f6] border-[#58b7f6]':'border-1 border-[#d7d8e9] bg-[white] text-[#000]'">
              50
            </view>
            <view @tap="clickCnm(100)" class="rounded-[10rpx] px-[20rpx] py-[10rpx]"
                  :class="CntNum==100?'text-[white] bg-[#58b7f6] border-[#58b7f6]':'border-1 border-[#d7d8e9] bg-[white] text-[#000]'">
              100
            </view>
          </view>
        </view>
      </view>
    </div>
    <rule-info :showRule="showRule" @update:show="(e) => (showRule = e)" :Mul="query.Mul"/>
  </umy-theme>
</template>

<style lang="scss" scoped>
:deep(.nut-button--primary) {
  --nut-white: #ffffff;
}

.line1 {
  height: 88rpx;
  align-items: center;
  justify-content: space-between;
  padding: 0 30rpx;
  margin-top: 2rpx;
  background-color: var(--theme-color-n-1, #ffffff);
  color: var(--theme-color-txt, #000);

  .right {
    color: var(--theme-color-txt, rgb(102, 102, 102));
  }

  .anime {
    transform: rotateZ(90deg);
  }
}

.line2 {
  display: flex;
  margin-top: 2rpx;
  margin-bottom: 16rpx;
  min-height: 160rpx;
  max-height: 656rpx;
  background-color: var(--theme-n-color-3, #ffffff);
  padding: 0 30rpx;
  font-size: 12px;
  align-items: center;
  overflow: auto;
  width: 100%;
  .userItem {
    text-align: center;
    width: calc((100% - 60rpx) / 7 - 20rpx);
    margin: 0 10rpx;

    .iconBtn {
      width: 80rpx;
      height: 80rpx;
      text-align: center;
      display: flex;
      border: 2rpx solid rgb(185, 185, 185);
      border-radius: 50%;
    }

    .text {
      font-size: 12px;
      line-height: 44rpx;
      height: 44rpx;
      margin-top: 4rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: center;
    }
  }
}

.but_data {
  .userItem {
    text-align: center;
    width: calc((100% - 60rpx) / 7 - 20rpx);
    margin: 0 10rpx;

    .iconBtn {
      font-size: 13px;
      width: 80rpx;
      height: 80rpx;
      text-align: center;
      border: 2rpx solid rgb(185, 185, 185);
      color: rgb(185, 185, 185);
      border-radius: 50%;
    }
  }
}

.line3 {
  margin-top: 16rpx;
  padding: 20rpx 30rpx;
  background-color: #fff;

  .title {
    font-size: 16px;
    margin-bottom: 20rpx;
  }

  .bottom {
    color: rgb(102, 102, 102);
    justify-content: space-between;
    align-items: center;
    height: 44rpx;
  }
}

.btn {
  position: absolute;
  bottom: 34rpx;
  left: 40rpx;
  right: 40rpx;
}

.searchContent {
  height: var(--layout-view-h);
  width: 100%;
  overflow: hidden;
  background-color: rgb(245, 245, 245);

  .deleteBtn {
    background-color: var(--theme-color, #0c186c);
    color: #fff;
    min-width: 130rpx;
    height: 60rpx;
    padding: 0;
    font-size: 14px;
  }

  .searchArea {
    height: 112rpx;
    align-items: center;
    padding: 0 20rpx;
    background-color: var(--theme-n-color-3, #ffffff);
  }

  .userList {
    // max-height: calc(100vh - 174px);
    overflow: hidden auto;
  }

  .popItem {
    display: flex;
    height: 120rpx;
    align-items: center;
    padding: 0 30rpx;
    margin-top: 2rpx;
    background-color: var(--theme-n-color-3, #ffffff);

    .text {
      margin-left: 20rpx;
      font-size: 16px;
    }
  }

  .btns {
    padding: 40rpx;
    background-color: #fff;
    bottom: 70rpx;
    left: 40rpx;
    right: 40rpx;
    z-index: 10;
  }
}
</style>
