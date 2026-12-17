<script setup lang="ts">
import { onMounted, computed, ref, watch, reactive, toRefs } from 'vue';
import { useUser } from '@/store';
import { getMatchResultPage } from '@/api/fb';

import { getFbCfb } from '@/api/user';
// import dayjs from 'dayjs'
import { getLangApi, t } from '@/i18n';
import { LanguageTypeJSON } from '@/api/enum';
import recordDetail from './recordDetail.vue';

const props = defineProps({
  sportId: {
    type: Number,
    default: 1
  }
});
const { sportId } = toRefs(props);
const mData = reactive({ Idx: 1, Total: 0 });

const userStore = useUser();
const listData: any = ref([]);
const popupDetail = ref();

// const lang = useCurrentLang();
const getData = () => {
  // 赛果
  getMatchResultPage({
    languageType: LanguageTypeJSON[getLangApi()],
    sportId: sportId.value,
    current: mData.Idx,
    size: 30
  }).then((res) => {
    console.log(res);
    const { code, data } = res.data;
    if (code === 0 && data) {
      const { records = [], total } = data;
      mData.Total = total;
      const obj: any = {};
      const list: any = [];
      records.forEach((item: any) => {
        const key = item.lg?.rid || item.lg.id;
        if (!obj[key]) {
          obj[key] = [item];
        } else {
          obj[key].push(item);
        }
      });
      Object.keys(obj).forEach((key: string) => {
        const tmp = {
          title: obj[key]?.[0]?.lg?.na || t('友谊赛'),
          list: obj[key],
          key
        };
        // tmp.title = t(tmp.title);
        list.push(tmp);
      });
      listData.value = list;
      // console.log('getList', obj, list)
    }
    // if (res.data.data) {
    //   list.value = res.data.data?.records || []
    // }
  });
};

onMounted(() => {
  // TODO 分页
  // console.log(userStore.isLogin, '---------');

  if (userStore.isLogin) {
    const fbToken = uni.getStorageSync('fb-token');
    console.log({ fbToken });

    if (!fbToken) {
      getFbCfb({ PlatForm: 'H5' })
        .then((res) => {
          if (res?.status.Code === 'ES_1000') {
            uni.setStorageSync('fb-token', res.data?.Token);
            uni.setStorageSync('fb-apiurl', res.data?.ApiUrl);
            getData();
          }
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      // 获取记录
      getData();
    }
  }
});
// 切換获取列表数据
const matchResultDetail = ref();
const goToDetail = (item: any) => {
  matchResultDetail.value = item;
  popupDetail.value.open();
  //   localStorage.setItem('matchResultDetail', JSON.stringify(item));
  //   router.push({
  //     name: 'matchResultDetail',
  //     query: {
  //       ...item
  //     }
  //   });
};

watch(sportId, () => {
  getData();
});
</script>

<template>
  <div class="recordContent">
    <!-- 记录 -->
    <div class="record" v-if="listData?.length > 0">
      <div class="record-item" v-for="(item, index) in listData" :key="index" @tap="goToDetail(item)">
        <div class="record-item-title">
          {{ item.title }}
        </div>
      </div>
    </div>
    <div v-else class="empty">
      <nut-empty :description="$t('暂无数据')" />
    </div>
    <div class="py-[10rpx] f-row f-cc p-f bottom-[0] bg-[#fff] w-[100%]">
      <nut-pagination @change="getData" v-model="mData.Idx" :page-count="Math.ceil(mData.Total / 30)" v-if="!(mData.Idx == 1 && mData.Total == 0)" />
    </div>
    <uni-popup ref="popupDetail" type="bottom">
      <scroll-view scroll-y class="h-[68vh] bg-[#fff]">
        <record-detail :matchResultDetail="matchResultDetail" @close="popupDetail.close()" />
      </scroll-view>
    </uni-popup>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .recordContent {
    background-color: #202125;
  }
  .record {
    .record-item {
      background-color: #31343b;
      color: #fff;
    }
  }
  .myTabs {
    background-color: #31343b;

    .tabItem {
      color: rgb(211, 212, 215);
    }
    .active {
      color: rgb(34, 41, 57);
      background-color: rgb(198, 172, 122);
    }
  }
  .empty {
    background-color: #31343b;
  }
}

.dark_green {
  .recordContent {
    background-color: #202125;
  }
  .record {
    .record-item {
      background-color: #31343b;
      color: #fff;
    }
  }
  .myTabs {
    background-color: #31343b;

    .tabItem {
      color: rgb(211, 212, 215);
    }
    .active {
      color: rgb(34, 41, 57);
      background-color: #a4fc01;
    }
  }
  .empty {
    background-color: #31343b;
  }
}
.recordContent {
  background-color: rgb(238, 238, 238);
  padding-bottom: 100rpx;
}
.empty {
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}
.record {
  padding: 20rpx;

  .record-item {
    background-color: #fff;
    height: 38;
    border-radius: 16rpx;
    padding: 24rpx 28rpx;
    margin-bottom: 16rpx;
    color: rgb(51, 51, 51);

    .record-item-title {
      height: 40rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: bold;

      img {
        display: inline;
        margin-right: 16rpx;
      }

      font-size: 28rpx;

      button {
        font-size: 24rpx !important;
        height: 48rpx;
        width: 136rpx;
        background-color: #fff !important;
        border: 2rpx solid rgb(223, 223, 223);
        border-radius: 12rpx;
      }
    }

    .record-item-body {
      margin-top: 24rpx;
      line-height: 40rpx;
      font-size: 24rpx;
    }

    .winLine {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 40rpx;
      font-size: 24rpx;
    }

    .line {
      display: flex;
      align-items: center;
      height: 40rpx;
    }

    .text1 {
      color: rgb(153, 153, 153);
      font-size: 24rpx;
    }

    .coinImg {
      width: 30rpx;
      height: 30rpx;
      margin: 0 12rpx;
      display: inline;
    }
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
      border: 2rpx solid rgb(229, 229, 229);
      background-color: rgb(221, 221, 221);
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

.statusTabs {
  :deep() {
    .van-tabs__line {
      display: none;
    }

    .van-tab--active {
      color: var(--theme-color, #0c186c);
    }
  }
}
</style>
