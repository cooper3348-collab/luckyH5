<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { inviteUserList } from '@/api/user';
import { t } from '@/i18n';
import { onLoad } from '@dcloudio/uni-app';

const typeList = [
  {
    name: t('全部会员'),
    value: 0
  },
  {
    name: t('一级会员'),
    value: 1
  },
  {
    name: t('二级会员'),
    value: 2
  }
];

const loading = ref(false);
const finished = ref(false);
const Level = ref(0);
const Idx = ref(1);
const list: any = ref([]);

const getData = () => {
  if (loading.value) {
    return;
  }
  loading.value = true;
  inviteUserList({ Level: Level.value, Size: 20, Idx: Idx.value }).then((res) => {
    if (Idx.value == 1) {
      list.value = res.data?.Rows || [];
    } else {
      list.value = [...list.value, ...(res.data?.Rows || [])];
    }
    if (list.value.length >= res.data?.Total) {
      finished.value = true;
    }
    loading.value = false;
  });
};

// 切換获取列表数据
const changeTab = (val: number) => {
  Idx.value = 1;
  finished.value = false;
  loading.value = false;
  Level.value = val;
  getData();
};

const onLoadCall = () => {
  Idx.value++;
  getData();
};

onLoad(() => {
  getData();
});
</script>

<template>
  <div class="common-content f-col h-[calc(100%-94rpx)]">
    <div class="f-row w-[100%] h-[92rpx] j-s-e px-[20rpx] py-[16rpx] typeTabs">
      <!-- 
          :type="Level === item.value ? 'primary' : 'default'"
           -->
      <div v-for="item in typeList" :title="item.name" class="w-[32%]" :key="item.value" :name="item.value">
        <nut-button
          block
          :custom-color="Level === item.value ? 'var(--theme-color, #0c186c)' : '#aaa9'"
          style="height: 60rpx; border-radius: 30rpx; font-size: 28rpx"
          @tap="changeTab(item.value)"
        >
          {{ item.name }}
        </nut-button>
      </div>
    </div>
    <!-- <van-nav-bar :title="$t('会员列表')" left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <scroll-view scroll-y class="w-[100%] h-[calc(100%-92rpx)]" @scrolltolower="finished ? undefined : onLoadCall()">
      <div v-if="list.length">
        <div class="f-col">
          <div v-for="item in list" :key="item.Account" class="listItem">
            <div class="row1">
              <div class="text1">{{ item.Account }}</div>
              <div class="text2" v-if="item.LowerLevel > 0">{{ item.LowerLevel }}{{ $t('级') }}</div>
            </div>
            <div class="row2">{{ $t('注册时间') }} {{ item.CreatedAt }}</div>
          </div>
        </div>
        <div class="f-row f-a-c f-j-c" v-if="!finished">
          <uni-load-more
            v-if="loading"
            status="loading"
            :contentText="{
              contentrefresh: $t('正在加载...')
            }"
          />
        </div>
        <div class="f-row f-a-c f-j-c" v-else>
          <uni-load-more
            status="noMore"
            :contentText="{
              contentnomore: $t('没有更多数据了')
            }"
          />
        </div>
      </div>
      <nut-empty v-else />
    </scroll-view>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .common-content {
    background-color: #202125;
  }
  .typeTabs {
    background-color: #31343b;
    :deep() {
      .van-tabs__nav {
        background-color: #31343b;
      }
      .van-tab {
        background-color: #31343b;
        color: rgb(211, 212, 215);
      }

      .van-tab--active {
        color: rgb(34, 41, 57);
        background-color: rgb(198, 172, 122);
      }
    }
  }
  .listItem {
    background-color: #31343b;
    color: #fff;
  }
}
.dark_green {
  .common-content {
    background-color: #202125;
  }
  .typeTabs {
    background-color: #31343b;
    :deep() {
      .van-tabs__nav {
        background-color: #31343b;
      }
      .van-tab {
        background-color: #31343b;
        color: rgb(211, 212, 215);
      }

      .van-tab--active {
        color: rgb(34, 41, 57);
        background-color: #c9fc01;
      }
    }
  }
  .listItem {
    background-color: #31343b;
    color: #fff;
  }
}
.typeTabs {
  padding: 16rpx 20rpx;
  background-color: #fff;

  :deep() {
    .van-tabs__line {
      display: none;
    }

    .van-tab {
      color: rgb(102, 102, 102);
      border-radius: 20rpx;
      width: 160rpx;
      height: 56rpx;
      margin-right: 8rpx;
    }

    .van-tab--active {
      background-color: var(--theme-color, #0c186c);
      color: #fff;
      border: 0;
    }

    .van-tabs__wrap {
      height: 56rpx;
    }

    .van-tabs__nav {
      padding: 0;
    }
  }
}
.listItem {
  margin: 20rpx;
  border-radius: 16rpx;
  background-color: #fff;
  padding: 16rpx 30rpx;
  .row1 {
    height: 36rpx;
    display: flex;
    align-items: center;
    .text1 {
      font-size: 32rpx;
      font-weight: bold;
      margin-right: 26rpx;
    }
    .text2 {
      font-size: 24rpx;
      color: #fff;
      background-color: var(--theme-color, #0c186c);
      border-radius: 12rpx;
      display: inline-block;
      height: 36rpx;
      line-height: 36rpx;
      min-width: 72rpx;
      padding: 0 10rpx;
      text-align: center;
    }
  }
  .row2 {
    color: rgb(153, 153, 153);
    line-height: 40rpx;
    margin-top: 8rpx;
    font-weight: bold;
  }
}
</style>
