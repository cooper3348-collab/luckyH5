<script setup lang="ts">
import { computed, ref } from 'vue';
import { getNoticeList, getMessageList, readMessage } from '@/api/user';
import { getLangApi, t } from '@/i18n';
import { useTheme, useUser } from '@/store';
import { onShow, onLoad } from '@dcloudio/uni-app';
import { imgSrcReplace,showTableHtml } from '@/utils/imgSrcReplace';

// 類型tab
const typeList = [
  {
    name: '<t=优惠通知',
    value: 2
  },
  {
    name: '<t=平台公告',
    value: 3
  },
  {
    name: '<t=收件箱',
    value: 1
  }
];

const userStore = useUser();
const list = ref([] as any[]);
const Typ = ref(1);

onLoad((opt: any) => {
  Typ.value = typeList[opt.typ || 2]?.value || 1;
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
              Content: imgSrcReplace(item.Content)
            };
          });
          list.value
            .filter((r) => !r.IsRead)
            .map((item: any) => {
              readMessage({ MessId: item.Id }).then((res) => {});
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
          console.log(item.Content);

          return {
            ...item,
            Content: imgSrcReplace(item.Content)
          };
        });
      }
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
  getData();
};
const theme = useTheme();
</script>

<template>
  <div :class="[theme.isElectricFamily ? 'h-[100%] ' : 'h-[calc(100%-94rpx)] bg-[#eee]']">
    <view class="f-row f-a-c j-s-e w-[100%] px-[20rpx] pb-[20rpx] h-[80rpx]">
      <view
        v-for="item in typeList"
        class="flex-1 p-[10rpx] rounded-[10rpx] fz-14 mx-[10rpx] bg-[#ccc] text-[#000] text-center"
        :class="{ 'bg-[var(--theme-color)] text-[#fff]': item.value == Typ }"
        @tap="changeTab(item.value)"
        :key="item.value"
        :title="item.name"
      >
        {{ $t(item.name) }}
      </view>
    </view>
    <scroll-view class="w-[100%] h-[calc(100%-80rpx)]" scroll-y>
      <div class="px-[20rpx]">
        <view class="empty-content" v-if="list.length == 0">
          <nut-empty></nut-empty>
        </view>
        <view v-else class="pb-[20rpx]">
          <view class="messageCard mb-[20rpx]" v-for="item in list" :key="item.Id">
            <view class="title">{{ $t(item.Title) }}</view>
            <div v-html="showTableHtml(item.Content)"></div>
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
  box-shadow: 0 4rpx 12rpx rgba(106, 106, 106, 0.25);
  padding: 24rpx 28rpx;
  border-radius: 16rpx;
  background-color: #fff;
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
</style>
