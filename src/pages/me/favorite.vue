<script setup lang="ts">
import { getFavorList, type IFavorListData, delFavorMatch } from '@/api/user';
import { onMounted, ref } from 'vue';
import { t } from '@/i18n';

defineOptions({
  name: 'me',
  inheritAttrs: false
});

const showToast = (msg: string) => {
  if (msg) uni.showToast({ title: msg, icon: 'none' });
};

const list = ref([] as IFavorListData[]);

const delMatch = (Id: number) => {
  delFavorMatch({ Id }).then((res) => {
    if (res.data?.status?.Code === 'ES_1000') {
      showToast(t('删除成功'));
      getList();
    } else {
      showToast(res.data?.status?.Msg);
    }
  });
};

const getList = () => {
  getFavorList({ Idx: 1, Size: 100 }).then((res) => {
    console.log(res);
    if (res.data?.status?.Code === 'ES_1000') {
      list.value = res.data.data.Rows;
    }
  });
};

onMounted(() => {
  getList();
});
const goDetail = (id: number) => {
  console.log('体育的', id);

  //   router.push({ path: '/sport-detail', query: { id } });
};
</script>

<template>
  <div class="like">
    <!-- <van-nav-bar :title="t('赛事-收藏')" left-arrow @tap-left="() => router.back()" fixed :border="false" /> -->
    <div class="likeList" v-if="list.length">
      <div v-for="item in list" :key="item.Id" class="listItem">
        <umy-img src="@\static\lottery\me\favorite.svg" @tap="delMatch(item.Id)" />
        <div @tap="goDetail(item.MatchId)">{{ item.MatchName }}</div>
      </div>
    </div>
    <nut-empty :description="t('暂无收藏')" />
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .like {
    min-height: calc(100vh);
    background-color: #31343b;

    .listItem {
      border-radius: 8rpx;
      border-color: #b9a37a55;

      div {
        color: #b9a37a;
      }
    }
  }

  img {
    filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
  }
}

.dark_green {
  .like {
    min-height: calc(100vh);
    background-color: #31343b;

    .listItem {
      border-radius: 8rpx;
      border-color: #c9fc0155;

      div {
        color: #c9fc01;
      }
    }
  }

  img {
    filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
  }
}

.likeList {
  padding: 152rpx 40rpx 40rpx;

  .listItem {
    border: 2rpx solid #ccc;
    margin-bottom: 40rpx;
    padding: 40rpx;
  }
}
</style>
