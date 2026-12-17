<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { t } from '@/i18n';
import { goBack } from '@/utils/route';
import selecResult from '@/pages/sport/selecResult.vue';
// 弹窗
const keyword = ref('');
const list = [
  { name: '<t=尤文图斯', id: 1 },
  { name: '<t=马德里竞技', id: 2 },
  { name: '<t=利物浦', id: 3 },
  { name: '<t=曼联', id: 4 },
  { name: '<t=国际米兰', id: 5 },
  { name: '<t=拜仁慕尼黑', id: 6 },
  { name: '<t=曼城', id: 7 },
  { name: '<t=皇家马德里', id: 8 },
  { name: '<t=巴黎圣日尔曼', id: 9 },
  { name: '<t=多特蒙德', id: 10 }
];
const popup = ref();
onMounted(() => {});

function onSubKyword(val: any) {
  console.log(val);
  if (!!keyword.value) {
    popup.value.open();
    // router.push({ name: 'searchResult', query: { keyword: keyword.value } });
  }
}

const handleClick = (item: any) => {
  keyword.value = t(item.name);
  setTimeout(() => {
    popup.value.open();
    // goRoute({ url: '/pages//searchResult', query: { keyword: keyword.value } });
  }, 500);
};
</script>

<template>
  <div class="bg-[#eee] h-[100vh]">
    <div class="commonContent">
      <div class="searchContent">
        <div class="flex searchArea text-[#000]">
          <nut-icon name="left" @tap="goBack()" />
          <nut-searchbar v-model="keyword" :placeholder="$t('搜索球队/联赛')" @search="onSubKyword" background="#fff" />
        </div>
        <div class="searchBody">
          <div class="title">
            {{ $t('热门搜索') }}
          </div>
          <nut-row class="hotSearch">
            <nut-col span="12" v-for="item in list" :key="item.id" class="hotItem" @tap="handleClick(item)">
              {{ $t(item.name) }}
            </nut-col>
          </nut-row>
        </div>
      </div>
    </div>
    <uni-popup ref="popup" type="bottom"> <selecResult :keyword="keyword" @close="popup.close()" /> </uni-popup>
  </div>
</template>

<style lang="scss" scoped>
.searchContent {
  width: 100%;
  overflow: hidden;
  background-color: #fff;

  :deep() {
    .van-search {
      height: 60rpx;
    }

    .van-field {
      margin-bottom: 0 !important;
      text-align: center;
      height: 60rpx;
      padding: 0;
    }

    .van-search__content {
      border-radius: 200rpx;
    }

    .van-search {
      flex: 1;
    }
  }

  .searchArea {
    height: 88rpx;
    align-items: center;
    padding: 0 20rpx;
    background-color: #fff;
  }

  .searchBody {
    padding: 18rpx 30rpx;

    .title {
      font-size: 28rpx;
      font-weight: bold;
    }

    .hotSearch {
      margin-top: 26rpx;
      .hotItem {
        color: rgb(102, 102, 102);
        margin-bottom: 14rpx;
        line-height: 44rpx;
      }
    }
  }
}
</style>
