<script setup lang="ts">
import { computed, ref } from 'vue';
import { getNoticeList, getMessageList, readMessage } from '@/api/user';
import { getLangApi, t } from '@/i18n';
import { useConfig, useTheme, useUser } from '@/store';
import { onShow, onLoad } from '@dcloudio/uni-app';
import { imgSrcReplace, imgSrcReplace1, stripHtml } from '@/utils/imgSrcReplace';
import dayjs from "dayjs";
import { goRoute } from "@/utils/route";
import { noticeSetRead } from "@/api/announcement_g";

// 類型tab
const typeList = [

  {
    name: '<t=平台公告',
    value: 3
  },
  {
    name: '<t=优惠通知',
    value: 2
  },
  {
    name: '<t=收件箱',
    value: 1
  },

];

const userStore = useUser();
const mConfig = useConfig();
const list = ref([] as any[]);
const Typ = ref(1);
const haveMessage = ref(0);

onLoad((opt: any) => {
  Typ.value = parseInt(opt.typ || '1');
  getMessageList().then((messageData) => {
    if (messageData.status?.Code == 'ES_1000') {
      haveMessage.value = (messageData.data || []).filter((x: any) => x.IsRead == false).length;
    } else {
      haveMessage.value = 0
    }
  });
});

const isLogin = computed(() => !!userStore.user.Id);

const getData = () => {
  if (Typ.value === 1) {
    if (userStore.tokens.Token) {
      getMessageList({ IsAll: true }).then((res) => {
        if (res.data) {
          list.value = (res?.data || []).reverse().map((item: any) => {
            return {
              ...item,
              show: false,
              Content: imgSrcReplace1(item.Content)
            };
          });
        }
      });
    }
  } else {
    getNoticeList({
      Typ: Typ.value,
      Idx: 1,
      Size: 100,
      Lang: getLangApi(),
      IsPop: 0
    }).then((res) => {
      console.log(res);
      if (res?.data) {
        list.value = (res.data?.Rows || []).map((item: any) => {
          return {
            ...item,
            show: false,
            Content: imgSrcReplace1(item.Content)
          };
        });
      }
      // list.value.sort((a, b) => {
      //   return new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime();
      // });
    });
  }

};

onShow(() => {
  uni.setNavigationBarTitle({
    title: t('消息中心')
  });
  if (isLogin.value) {
    // 获取记录
    getData();
  }
});
// 切換获取列表数据
const changeTab = (val: number) => {
  Typ.value = val;
  list.value = []
  getData();
};
const clickShow = (item) => {
  if (Typ.value == 3) {
    noticeSetRead(item.Id).then()
  } else if (Typ.value == 1) {
    readMessage({ MessId: item.Id }).then((res) => { });
    haveMessage.value = haveMessage.value - 1
    if (haveMessage.value < 0) {
      haveMessage.value = 0
    }
  }
  mConfig.noticeLastFetchTime = -1
  mConfig.lastFetchTime = -1

  item.IsRead = true
  uni.setStorageSync('noticeDetail', item)
  goRoute({
    url: "/pages/me/menu?name=electricDetail&title=" + t('公告中心')
  })
}

function formatTime(datetime) {
  if (!datetime) return '';

  const date = new Date(datetime);
  const now = new Date();

  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();

  if (
    y === now.getFullYear() &&
    m === now.getMonth() &&
    d === now.getDate()
  ) {
    // 今天 => “今天 HH:mm:ss”
    return t('今天') + ` ${datetime.slice(11, 19)}`;
  }

  // 不是今天直接返回原格式：2025-04-15 09:51:16
  return datetime;
}

</script>

<template>
  <div class="h-[100%]">
    <view class="f-row f-a-c j-s-e w-[100%] px-[20rpx]  bg-[white] border-b-1 border-[#e4e4e4]">
      <view v-for="item in typeList" class="flex-1  rounded-[10rpx] fz-14 mx-[10rpx]  text-center f-cc f-col pt-[20rpx]"
        :class="item.value == Typ ? 'text-[#8f34f5]' : 'text-[#171630]'" @tap="changeTab(item.value)" :key="item.value"
        :title="item.name">
        <view v-if="item.value != 1">{{ $t(item.name) }}</view>
        <view v-else>
          <nut-badge :value="haveMessage" :max="99" custom-color='red'>
            <view>{{ $t(item.name) }}</view>
          </nut-badge>
        </view>
        <view class="w-[80rpx] h-[5rpx] mt-[31rpx]" :class="item.value == Typ ? 'bg-[#8f34f5]' : ''" />
      </view>
    </view>
    <scroll-view class="w-[100%] bg-[#FAFAFF] h-[calc(100%-80rpx)]" scroll-y>
      <div class="px-[20rpx]">
        <view class="empty-content" v-if="list.length == 0">
          <nut-empty></nut-empty>
        </view>
        <view v-else class="pb-[20rpx]">
          <view class="messageCard mb-[20rpx] border-b-1 border-[#e8e8e8]" v-for="item in list" :key="item.Id"
            @tap="clickShow(item)">
            <view class="f-row j-s-e">
              <view class="text-[#888fb1] fz-15 break-all">{{ item.Title }}</view>
              <view class="bg-[#ea0811] rounded-full w-[10rpx] h-[10rpx]"
                v-if="item.IsRead == false && (Typ == 1 || Typ == 3)">
              </view>
            </view>
            <div class="text-[#888fb1] fz-15 mt-[47rpx] line-clamp-2" v-html="stripHtml(item.Content)"></div>
            <view class="text-[#888fb1] fz-15 mt-[28rpx]">{{ formatTime(item.UpdatedAt) }}</view>
          </view>
        </view>
      </div>
    </scroll-view>
  </div>
</template>

<style lang="scss" scoped>
.empty-content {
  height: calc(100vh - 150rpx) !important;
}

.messageCard {

  padding: 24rpx 28rpx;
  border-radius: 16rpx;

  //   margin: 24rpx 20rpx;
  line-height: 40rpx;

  .title {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 26rpx;
  }

  .date {
    font-size: 28rpx;
    color: #999999;
    margin-bottom: 26rpx;
  }

  :deep(img) {
    width: 100% !important;
  }

  :deep(p),
  :deep(span) {
    width: 100% !important;
    text-wrap-mode: wrap !important;
  }
}

.orange {
  .text-\[\#8f34f5\] {
    color: #fc5800 !important;
  }

  .bg-\[\#8f34f5\] {
    background: #fc5800 !important;
  }
}
</style>
