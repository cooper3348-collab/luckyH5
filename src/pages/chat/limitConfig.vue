<script setup lang="ts">
import { ref, onMounted, reactive, computed } from 'vue';
import { type groupUserInfo, groupBanned, delGroupBanned, getGroupState, getGroupUserPage } from '@/api/im/group';
import { t } from '@/i18n';
import viewHead from '@/pages/view/head.vue';

import { useQuery } from '@/utils/useQuery';
const route = useQuery((options) => {});

const list = ref([] as groupUserInfo[]);
const list1 = ref([] as groupUserInfo[]);

// const listAll = ref([] as groupUserInfo[]);
const checked = ref('10');
const checkedAll = ref(false);
const keyword = ref('');
const keyword1 = ref('');
const loading = ref(false);
const minHeight = 100;
const maxHeight = 600;

const startY = ref(0);
const startHeight = ref(0);

const query = reactive({
  Idx: 1,
  Size: 20,
  loading: false,
  f: false
});
const query1 = reactive({
  Idx: 1,
  Size: 20,
  loading: false,
  f: true
});
const getData = (idx: number) => {
  if (query.loading) {
    return;
  }
  query.loading = true;
  query.Idx = idx;
  getGroupUserPage({ GroupCode: `${route.value.Code}`, State: 2, Idx: query.Idx, Size: query.Size, Account: keyword1.value })
    .then((res) => {
      const data = (res.data?.Rows || []) as any[];
      if (idx == 1) {
        list.value = data;
      } else {
        list.value.push(...data);
      }
      if (res.data.Count === list.value.length || data.length < 20) {
        query.f = true;
      }
    })
    .finally(() => {
      query.loading = false;
    });
};
const getData1 = (idx: number) => {
  if (query1.loading) {
    return;
  }
  query1.loading = true;
  query1.Idx = idx;
  getGroupUserPage({ GroupCode: `${route.value.Code}`, State: 1, Idx: query1.Idx, Size: query1.Size, Account: keyword.value })
    .then((res) => {
      const data = (res.data?.Rows || []) as any[];
      if (idx == 1) {
        list1.value = data;
      } else {
        list1.value.push(...data);
      }
      if (res.data.Count === list1.value.length || data.length < 20) {
        query1.f = true;
      }
    })
    .finally(() => {
      query1.loading = false;
    });
};
function onLoad() {
  getData(query.Idx + 1);
}
function onLoad1() {
  getData1(query1.Idx + 1);
}
onMounted(() => {
  getData(1);
  //群状态
  getGroupState({ GropCode: route.value.Code + '' }).then((res) => {
    if (res.status?.Code == 'ES_1000') {
      checkedAll.value = res.data?.State == 2;
    }
  });
});

const limitAll = (val: boolean) => {
  loading.value = true;
  const params: any = {
    GropCode: `${route.value.Code}`,
    Typ: 2
  };
  const fun = val ? groupBanned : delGroupBanned;
  fun(params).then((res: any) => {
    loading.value = false;
    if (res.status.Code === 'ES_1000') {
      uni.showToast({
        title: t('操作成功'),
        icon: 'none'
      });
      checkedAll.value = !checkedAll.value;
    } else {
      uni.showToast({
        title: res.status.Msg,
        icon: 'none'
      });
    }
  });
};

const handleSearch = () => {
  query1.f = false;
  query1.Idx = 1;
  list1.value = [];
  getData1(1);
};
function handleSearch1() {
  query.f = false;
  query.Idx = 1;
  list.value = [];
  getData(1);
}

const handleDeleteBanned = (item: any) => {
  uni.showToast({ type: 'loading', mask: true, message: t('正在解禁...'), duration: 3000 });
  delGroupBanned({ GropCode: `${route.value.Code}`, Typ: 1, UserAccount: item.Account }).then((res) => {
    if (res.status.Code === 'ES_1000') {
      uni.showToast({
        title: t('操作成功'),
        icon: 'none'
      });
      list1.value.push(item);
      list.value.splice(
        list.value.findIndex((x) => x.Account == item.Account),
        1
      );
    } else {
      uni.showToast({
        title: res.status.Msg,
        icon: 'none'
      });
    }
  });
};

function handleGroupBanned(item: groupUserInfo) {
  uni.showToast({ type: 'loading', mask: true, message: t('正在禁言...'), duration: 3000 });
  groupBanned({ GropCode: `${route.value.Code}`, Typ: 1, UserAccount: item.Account }).then((res) => {
    if (res.status.Code === 'ES_1000') {
      uni.showToast({
        type: 'success',
        message: t('操作成功'),
        duration: 2000
      });
      list.value.push(item);
      list1.value.splice(
        list1.value.findIndex((x) => x.Account == item.Account),
        1
      );
    } else {
      uni.showToast({
        type: 'fail',
        message: t('操作失败'),
        duration: 2000
      });
    }
  });
}
const showHeight = ref(100);
// 计算可选列表
const qf = computed(() => query1.f || showHeight.value < 110);
// 拖动相关
const onTouchStart = (e) => {
  startY.value = e.touches[0].clientY;
  startHeight.value = showHeight.value;
};

const onTouchMove = (e) => {
  const deltaY = startY.value - e.touches[0].clientY;
  let newHeight = startHeight.value + deltaY;
  if (newHeight < minHeight) newHeight = minHeight;
  if (newHeight > maxHeight) newHeight = maxHeight;
  showHeight.value = newHeight;
  query1.f = newHeight < 110; // 模拟你的 height-change 回调
};

const onTouchEnd = () => {
  // 可以加吸附/缓动逻辑
};
const pxToRpx = (px) => {
  const screenWidth = uni.getSystemInfoSync().screenWidth;
  return px * (750 / screenWidth);
};
const goBack = () => {
  uni.navigateBack();
};
</script>

<template>
  <umy-theme class="lottery text-[#000]">
    <view-head>
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </view-head>
    <div class="h-[94rpx] f-row f-cc bg-[#eee]">{{ $t('设置') }}</div>
    <!-- class="" -->
    <div style="--nut-cell-padding: 0 10rpx; --nut-cell-border-radius: 0" @tap="showHeight = 100">
      <div class="topBox h-[100%]" style="display: none">
        <div class="title">{{ $t('发言频率限制') }}</div>
        <nut-radio-group v-model="checked">
          <nut-radio name="10">{{ $t('每分钟10条') }}</nut-radio>
          <nut-radio name="5">{{ $t('每分钟5条') }}</nut-radio>
        </nut-radio-group>
        <div class="desc">{{ $t('注：群主和管理员发言不受限制') }}</div>
      </div>

      <div class="listBox h-[calc(100vh-var(--layout-offset-head)-94rpx)]">
        <div class="flex justify-between line1">
          <div class="fz-14">{{ $t('全群禁言') }}</div>
          <nut-switch :modelValue="checkedAll" @tap="limitAll(!checkedAll)" style="transform: scale(0.88)" :loading="loading" />
        </div>
        <div class="py-[22rpx] px-[20rpx] bg-[#fff]">
          <umy-search v-model="keyword1" @change="handleSearch1" class="searchBox f-s" :placeholder="$t('搜索禁言会员')"></umy-search>
        </div>
        <!-- <nut-sticky offset-top="46rpx" class="p-[20rpx] !bg-[var(--theme-n-color-3,#ffffff)]"> -->
        <!-- </nut-sticky> -->
        <div class="boxes h-[calc(100%-236rpx)] pb-[200rpx] over">
          <div class="title1 px-[10rpx]">{{ $t('禁言列表') }}</div>
          <scroll-view scroll-y class="scroll-area px-[10rpx] h-[calc(100%-48rpx)]" @scrolltolower="onLoad" lower-threshold="100">
            <nut-cell v-for="item in list" :key="item.Account" custom-style="margin:0">
              <view class="f-row f-a-c j-s-e w-[100%]">
                <view class="commonItem">
                  <umy-avatar :user="item" width="80rpx" />
                  <view class="text f-col">
                    <text>{{ item.NickName }}</text>
                    <text>{{ item.Account }}</text>
                  </view>
                </view>
                <nut-button size="small" type="primary" class="h-[64rpx]" @tap="handleDeleteBanned(item)">
                  {{ $t('解禁') }}
                </nut-button>
              </view>
            </nut-cell>
            <!-- 加载状态 -->
            <view v-if="query.loading" class="p-[20rpx] fz-12 text-center">
              {{ $t('加载中...') }}
            </view>
            <view v-else-if="query.f" class="p-[20rpx] fz-12 text-center">
              {{ $t('没有更多了') }}
            </view>
          </scroll-view>
        </div>
      </div>
    </div>
    <view class="panel-wrapper">
      <!-- 浮动面板 -->
      <view class="floating-panel" :style="{ height: showHeight + 'px' }" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
        <!-- 拖动条 -->
        <view class="drag-bar"></view>

        <!-- 搜索 -->
        <nut-searchbar v-model="keyword" :placeholder="$t('搜索未禁言会员')" @change="handleSearch" class="searchBox f-s" />

        <!-- 列表 -->
        <scroll-view scroll-y :style="{ height: pxToRpx(showHeight - 60) + 'rpx' }" @scrolltolower="onLoad1">
          <view v-for="item in list1" :key="item.Account" class="list-item">
            <nut-swipe>
              <view class="f-row f-a-c j-s-e p-[20rpx_40rpx]">
                <view class="commonItem f-row f-a-c">
                  <umy-avatar :user="item" width="80rpx" />
                  <view class="text f-col ml-[20rpx]">
                    <text>{{ item.NickName }}</text>
                    <text v-if="item.Account">{{ item.Account }}</text>
                  </view>
                </view>
                <nut-button size="small" type="primary" class="h-[64rpx]" @tap="handleGroupBanned(item)">
                  {{ $t('禁言') }}
                </nut-button>
              </view>
            </nut-swipe>
          </view>

          <!-- 加载更多提示 -->
          <view v-if="query1.loading" class="p-[20rpx] fz-12 text-center">{{ $t('加载中...') }}</view>
          <view v-else-if="qf" class="p-[20rpx] fz-12 text-center">{{ $t('没有更多了') }}</view>
        </scroll-view>

        <!-- 返回顶部 -->
        <nut-backtop :bottom="30" :right="20" @tap="scrollToTop" />
      </view>
    </view>
  </umy-theme>
</template>

<style lang="scss" scoped>
.topBox {
  background-color: #fff;
  margin: 26rpx 26rpx 20rpx;
  border-radius: 16rpx;
  padding: 40rpx 30rpx;

  .title {
    font-size: 36rpx;
    line-height: 40rpx;
    color: rgb(102, 102, 102);
    margin-bottom: 40rpx;
  }

  .van-radio {
    margin-bottom: 40rpx;
  }

  .desc {
    color: rgb(153, 153, 153);
  }
}

.listBox {
  .line1 {
    background-color: #fff;
    font-size: 36rpx;
    align-items: center;
    height: 132rpx;
    padding: 0 30rpx;
    border-radius: 16rpx;
  }

  .boxes {
    background-color: #fff;
    // padding: 0 30rpx;
  }

  .title1 {
    font-size: 32rpx;
    color: rgb(102, 102, 102);
  }

  .commonItem {
    display: flex;
    height: 120rpx;
    align-items: center;

    .text {
      margin-left: 20rpx;
      font-size: 32rpx;
    }
  }
}

.searchBox {
  :deep() {
    .van-field {
      margin-bottom: 0 !important;
    }

    .van-search__content {
      border-radius: 200rpx;
    }
  }
}

.searchContent {
  height: 100vh;
  width: 100%;
  overflow: hidden;
  background-color: rgb(245, 245, 245);

  :deep() {
    .van-field {
      margin-bottom: 0 !important;
    }

    .van-search__content {
      border-radius: 200rpx;
    }

    .van-search {
      flex: 1;
    }
  }

  .searchArea {
    height: 112rpx;
    align-items: center;
    padding: 0 20rpx;
    background-color: #fff;
  }

  .userList {
    max-height: calc(100vh - 348rpx);
    overflow: auto;
  }

  .popItem {
    display: flex;
    height: 120rpx;
    align-items: center;
    padding: 0 30rpx;
    margin-top: 2rpx;
    background-color: #fff;

    .text {
      margin-left: 20rpx;
      font-size: 32rpx;
    }

    :deep() {
      .van-checkbox {
        margin-right: 20rpx;
      }

      .van-checkbox__icon--checked .van-icon {
        background-color: var(--theme-color, #0c186c);
      }
    }
  }
  .btns {
    position: fixed;
    bottom: 70rpx;
    left: 40rpx;
    right: 40rpx;
    z-index: 10;
  }
}
.panel-wrapper {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
}
.floating-panel {
  background: #fff;
  box-shadow: 0rpx 0 12rpx #ccc;
  display: flex;
  flex-direction: column;
  border-top-left-radius: 16rpx;
  border-top-right-radius: 16rpx;
  overflow: hidden;
}
.drag-bar {
  width: 80rpx;
  height: 8rpx;
  background: #ccc;
  border-radius: 4rpx;
  margin: 12rpx auto;
}
</style>
