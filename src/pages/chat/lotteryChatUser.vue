<script setup lang="ts">
import {computed, onMounted, ref} from 'vue';
import {getGroupAdmin, getGroupUserPage, type groupUserInfo} from '@/api/im/group';
import {useConfig, useUser} from '@/store';
import {t} from '@/i18n';
import {useQuery} from '@/utils/useQuery';
import {customerList} from "@/api/user";
import Pinyin from 'tiny-pinyin'
import {goReplace, goRoute} from '@/utils/route';

const query = useQuery((options) => {});
const list = ref<groupUserInfo[]>([]);
const list1 = ref<groupUserInfo[]>([]);
const loading = ref(false)
const noMore = ref(false)
// 弹窗
const userIdx = ref(1);
const finished2 = ref(false);
const loading2 = ref(false);
const screenWidth=ref(750)
const mConfig=useConfig()
const deHead=ref('')
const CntNum=ref(0)
onMounted(() => {
  const sysInfo = uni.getSystemInfoSync()
  screenWidth.value = sysInfo.windowWidth
  deHead.value=mConfig.getSys("LIVE_ROOM_ROBOT_NAME_AVATAR")||''
  CntNum.value = Number(uni.getStorageSync('CntNum')) || 30
  getData()
  customerList({ IsInternal: true}).then((res) => {
    list1.value=res.map((x:any)=>{
      let head = x.Head
      if(x.Head==""){
        head=deHead.value
      }
      return {
        ...x,
        Head:head,
        Account:x.UserAccount,
        NickName:x.Name,
        MemberType:2,
        Pinyin:t('客服')
      }
    })
  });
});

const getName = (Account: string) => {
  return Account[0] + '***' + Account[Account?.length - 1];
};
const onLoad2 = () => {
  userIdx.value++;
  getData();
};
// 获取群成员列表
const getData = () => {
  if (loading2.value) {
    return;
  }
  if (userIdx.value == 1) {
    finished2.value = false;
  }
  loading2.value = true;
  getGroupUserPage({ GroupCode: `${query.value.Group}`, Account: undefined, Idx: userIdx.value, Size: 50 }).then((res) => {
    loading2.value = false;
    if (res.status?.Code === 'ES_1000') {
      if (userIdx.value == 1) {
        list.value = [];
      }
      const Rows = (res.data?.Rows || []).map((x)=>{
        return {
          ...x,
          Service:false,
        }
      });
      list.value = [...list.value, ...Rows];
      if (Pinyin.isSupported()) {
        list.value.map((x)=>{
          const pinyin = Pinyin.convertToPinyin(x.Account, '', true)
          x.Pinyin=pinyin[0]
        })
      }

      if (list.value?.length >= res.data.Count) {
        finished2.value = true;
      }
    } else {
      finished2.value = true;
    }
  });
};

const clickItem=(item:any)=>{
  if(item.MemberType==2){
    goRoute({
      url: '/pages/chat/chat',
      query: { Code: item.Account, Name: item.NickName || t('好友'), Type: 'friend' }
    });
  }
}

const newList = computed(() => {
  const l1 = list1.value || []
  const l2 = list.value || []

  // 1️⃣ 过滤掉 list1 中已存在的项
  const filtered = l2.filter(
      item => !l1.some(x => x.Account === item.Account)
  )

  // 2️⃣ 按拼音排序（兜底）
  const sorted = filtered.sort((a, b) => {
    const p1 = (a.Pinyin || '').toLowerCase()
    const p2 = (b.Pinyin || '').toLowerCase()
    return p1.localeCompare(p2, 'zh-Hans-CN')
  })

  // 3️⃣ 分组
  const statsMap: Record<string, { count: number; items: any[] }> = {}

  // 👉 客服分组（强制存在）
  const SERVICE_KEY = t('客服')
  statsMap[SERVICE_KEY] = {
    count: l1.length,
    items: l1
  }

  sorted.forEach(item => {
    let letter = (item.Pinyin || '').trim().charAt(0).toUpperCase()

    // 不是 A-Z 的，全部归 #
    if (!/^[A-Z]$/.test(letter)) {
      letter = '#'
    }

    if (!statsMap[letter]) {
      statsMap[letter] = {
        count: 0,
        items: []
      }
    }

    statsMap[letter].count++
    statsMap[letter].items.push(item)
  })

  // 4️⃣ 转数组 + 排序（核心修复点）
  const statsList = Object.entries(statsMap)
      .map(([letter, data]) => ({
        letter,
        count: data.count,
        items: data.items
      }))
      .sort((a, b) => {
        // ✅ 1. 客服永远第一
        if (a.letter === SERVICE_KEY) return -1
        if (b.letter === SERVICE_KEY) return 1

        // ✅ 2. # 永远最后
        if (a.letter === '#') return 1
        if (b.letter === '#') return -1

        // ✅ 3. A-Z
        return a.letter.localeCompare(b.letter)
      })

  return {
    total: sorted.length,
    grouped: statsList
  }
})


const goBack = () => {
  uni.navigateBack();
};
</script>

<template>
  <umy-theme class="lottery text-[#000]" :show="false">
    <view class="h-[calc(101rpx+var(--umy-bar-top))] pt-[var(--umy-bar-top)] f-row f-cc chat_top p-r z-[3002]">
      <view  @tap="goBack" class="p-a left-[34rpx]">
        <uni-icons type="left" color="var(--theme-n-color-3) !important" size="40rpx" />
      </view>
      <view class="f-row text-[var(--theme-n-color-3)] fz-17">
        {{$t('房间成员')}}
      </view>
    </view>
    <scroll-view
        :show-scrollbar="false"
        scroll-y
        class="h-[var(--layout-nonav-view-h)] bg-[#f5f5f5]"
        @scrolltolower="onLoad2"
        :lower-threshold="100"
    >
      <view
          v-for="group in newList.grouped"
          :key="group.letter"
          class="f-col"
      >

        <view class="px-[31rpx] py-[25rpx] fz-13 text-[#2d2c29]">{{group.letter+'('+group.count+t('人')+')'}}</view>
        <view  v-for="item in group.items"  class="bg-[white] f-row px-[31rpx] py-[17rpx] f-a-c fz-15 text-[#3d3d3d]"  @tap.stop="clickItem(item)">

          <umy-avatar :user="item" width="40px" />
          <view
              class="fz-10 p-[6rpx] rounded-[7rpx] text-[white] ml-[20rpx]"
              :class="item.MemberType==2 ? 'bg-[#ef657d]' : 'bg-[#9ea3c5]'"
          >
            {{ item.MemberType==2 ? $t('客服') : $t('成员') }}
          </view>
          <view class="text-[#3d3d3d] ml-[22rpx]">
            {{ item.NickName || item.Account }}
          </view>
        </view>
      </view>

      <!-- 加载状态 -->
      <view v-if="loading" class="f-row f-cc py-[20rpx] text-[#999]">
        {{ $t('加载中...') }}
      </view>
      <view v-else-if="noMore" class="f-row f-cc py-[20rpx] text-[#ccc]">
        {{ $t('没有更多了') }}
      </view>
    </scroll-view>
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
