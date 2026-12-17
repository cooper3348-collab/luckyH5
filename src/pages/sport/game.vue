<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, onActivated, watch } from 'vue';
// import { useRoute, useRouter } from 'vue-router';
import { getList, type ListItem, getMatchCount, statistical } from '@/api/fb';
import { getFbCfb, favorMatch } from '@/api/user';
// import Avatar from '@/components/User/Avatar.vue';
import { useUser, useBetCart, useConfig, sportTypeName, showToast } from '@/store';
// import WalletInfoBar from '@/components/User/WalletInfoBar.vue';
import TimeMeter from './components/TimeMeter.vue';
// import NoLogin from '@/components/NoLogin.vue';
import { getLangApi, t } from '@/i18n';
// import { findItemFun } from '@/views/Sport/util';
// const route = useRoute();
// const router = useRouter();
defineOptions({ name: 'gamePage' });
// import dayjs from 'dayjs';
// import { useCurrentLang } from 'vant';
import { findItemFun, oddTypeName2 } from './olympic';
import { LanguageTypeJSON } from '@/api/enum';
import { onHide, onLoad } from '@dcloudio/uni-app';
import BetCartButton from './components/BetCartButton.vue';
import BetCart from './components/BetCart.vue';
import { goRoute } from '@/utils/route';

const dataArr = [1, 3, 5, 7, 14];

const gamesType = [
  // {
  //   icon: "mic",
  //   value: 0,
  // },
  {
    icon: 'football',
    value: 1
  },
  {
    icon: 'basketball',
    value: 3
  },
  {
    icon: 'tennis',
    value: 5
  },
  {
    icon: 'baseball',
    value: 7
  },
  {
    icon: 'cricket',
    value: 14
  },
  {
    icon: 'poker',
    value: 93
  },
  {
    icon: 'game7',
    value: 95
  },
  {
    icon: 'game8',
    value: 100
  },
  {
    icon: 'game9',
    value: 101
  }
];

// 賽事類型tab
const typeList = computed(() => [
  {
    name: t('滚球'),
    dName: t('滚球'),
    value: 1
  },
  {
    name: t('即將'),
    dName: t('即將'),
    value: 6
  },
  {
    name: t('今日'),
    dName: t('今日'),
    value: 3
  },
  {
    name: t('早盤'),
    dName: t('早盤'),
    value: 4
  },
  {
    name: t('串場'),
    dName: t('滾球'),
    value: 2
  },
  {
    name: t('冠军'),
    dName: t('冠军'),
    value: 7
  }
]);

const option1 = computed(() => [
  { text: t('时间'), value: 0 },
  { text: t('联赛'), value: 1 }
]);

interface IListParent {
  title: string;
  key: string;
  matchList: ListItem[];
}

interface IListData {
  list: IListParent[];
  title: string;
  key: string;
}

const userStore = useUser();
const betCartStore = useBetCart();
const { checkHasItem } = betCartStore;

const pageSize = ref(6); // 每页显示的游戏数量
const listData = ref([] as IListData[]); // 數據列表
const activeNames = ref({ data: ['1'], start: false });
const oldRecords = ref([] as any);
// const activeNames2 = ref(['1']);
const matchType = ref(1);
const sportId = ref(1);
const loading = ref(false);
const refreshLoading = ref(false);
const timer = ref();
const current = ref(1);
const Total = ref(0);
const finished = ref(false);
const statisticalData = ref();
const orderBy = ref(1);
const showSearch = ref(false);
const mConfig = useConfig();

const onRefresh = () => {
  refreshLoading.value = true;
  loading.value = true;
  mid = 10;
  activeNames.value.data = ['1'];
  activeNames.value.start = false;
  getListData();
};

function getGameImageUrl(game: string) {
  return `src/static/lottery/icons/game/${game}.png`;
}

function getGameIconUrl(sid: number) {
  const game = gamesType.find((item) => item.value === sid);
  if (!game) return;
  return `src/static/lottery/icons/game/${game.icon}.png`;
}
let mid = 10;

const onLoader = () => {
  current.value++;
  getListData('more');
};

// const lang = useCurrentLang();
const getListData = (loadType = ''): void => {
  if (timer.value) {
    clearTimeout(timer.value);
  }
  if (!dataArr.includes(sportId.value)) {
    return;
  }

  const payload = {
    current: loadType === 'more' ? current.value : 1,
    languageType: LanguageTypeJSON[getLangApi()],
    size: 50,
    orderBy: orderBy.value,
    isPC: true,
    // noType: 2,
    type: matchType.value,
    sportId: sportId.value
  };

  const getLgObj = (records: ListItem[]) => {
    const obj: any = {};
    const list: IListParent[] = [];
    records.forEach((item: ListItem) => {
      const key = `${item.lg.id}`;
      if (!obj[key]) {
        obj[key] = [item];
      } else {
        obj[key].push(item);
      }
    });
    Object.keys(obj).forEach((key: string) => {
      list.push({
        title: obj[key][0].lg.na, // sid 賽事id
        matchList: obj[key],
        key
      });
    });
    return list;
  };
  if (loadType !== 'refresh') {
    loading.value = true;
  }

  getList(payload)
    .then((res: any) => {
      refreshLoading.value = false;
      if (res?.status?.Code == 'ES_9999') {
        if (--mid >= 0) {
          fetchData();
          return;
        }
      }
      const { code, data } = res.data;
      mid = 10;
      if (code === 0 && data) {
        const { records = [], total } = data;
        const obj: any = {};
        const list: IListData[] = [];
        if (current.value === 1) {
          oldRecords.value = records;
        } else {
          oldRecords.value = [...oldRecords.value, ...records];
        }
        Total.value = total;
        const arr = [...oldRecords.value];
        arr.forEach((item: ListItem) => {
          const key = `${item.sid}`;
          if (!obj[key]) {
            obj[key] = [item];
          } else {
            obj[key].push(item);
          }
        });
        Object.keys(obj).forEach((key: string) => {
          list.push({
            title: sportTypeName[Number(key)] || '', // sid 賽事id
            list: getLgObj(obj[key]).reverse(),
            key
          });
        });
        listData.value = list;
        if (records.length > 0 && !activeNames.value.start) {
          activeNames.value.start = true;
          activeNames.value.data = records.map((item: ListItem) => item?.lg?.id.toString());
        } else {
          if (payload.current > 1) {
            activeNames.value.data.push(...records.map((item: ListItem) => item?.lg?.id.toString()));
          }
        }

        // console.log('getList', obj, list)
      }

      setTimeout(() => {
        loading.value = false;
      }, 500);

      if (timer.value) {
        clearTimeout(timer.value);
      }
      const pageList = getCurrentPages();
      if (pageList[pageList.length - 1].route?.includes('/sport/index')) {
        timer.value = setTimeout(() => {
          getListData('refresh');
        }, 3000);
      }
    })
    .catch((err) => {
      loading.value = false;
      console.log(err);
    });
  statistical({
    languageType: LanguageTypeJSON[getLangApi()],
    allLeague: true
  }).then((res: any) => {
    console.log('statistical', res.data.data);
    statisticalData.value = res.data.data;
  });
};

const fetchData = async (): Promise<any> => {
  // 登錄的才能獲取fbToken
  loading.value = true;
  if (!uni.getStorageSync('fb-token')) {
    await getFbCfb({ PlatForm: 'H5' })
      .then((res) => {
        if (res?.status.Code === 'ES_1000') {
          uni.setStorageSync('fb-token', res?.data.Token);
          uni.setStorageSync('fb-apiurl', res.data?.ApiUrl);
          // fb 的接口需要用fbToken
        } else {
          showToast(res.data?.status.Msg);
        }
      })
      .catch((err) => {
        loading.value = false;
        console.log(err);
      });
  }
  getMatchCount({ sportId: sportId.value });
  getListData();
};

// 切換获取列表数据
const changeTab = (item: any) => {
  if (item.value == -1) {
    return;
  }
  const val = item.value;
  console.log('val2', val);
  matchType.value = val;

  if (dataArr.includes(sportId.value)) {
    getListData();
    loading.value = true;
    activeNames.value.data = ['1'];
    activeNames.value.start = false;
  } else {
    listData.value = [];
  }
};
// 切換球類
const changeSport = (val: number) => {
  console.log('val', val);
  current.value = 1;
  if (val === 93) {
    mConfig.setNavName('TAB5');
    uni.navigateBack()
  } else if (val === 95) {
    uni.redirectTo({ url: '/pages/me/menu?tabIndex=3&name=record&title=' + t('赛果') }); //({ url: '/pages/view/index?nav=TAB5' });
  } else if (val === 100) {
    if (userStore.isLogin) {
      mConfig.setNavName('TAB3');
      uni.navigateBack()
    }
  } else {
    sportId.value = val;
    if (dataArr.includes(val)) {
      activeNames.value.data = ['1'];
      activeNames.value.start = false;
      loading.value = true;
      getListData();
    } else {
      listData.value = [];
    }
  }
};

const pages = computed(() => {
  const pageCount = Math.ceil(gamesType.length / pageSize.value);
  const pages = [];
  for (let i = 0; i < pageCount; i++) {
    pages.push(gamesType.slice(i * pageSize.value, (i + 1) * pageSize.value));
  }
  return pages;
});

onLoad((opt: any) => {
  if (opt.sportId) {
    sportId.value = +opt.sportId;
  }
  fetchData();
});
// watch(lang, () => {
//     fetchData();
// });

onUnmounted(() => {
  if (timer.value) {
    clearTimeout(timer.value);
  }
});
onHide(() => {
  if (timer.value) {
    clearTimeout(timer.value);
  }
});

const goDetail = (item: any) => {
  betCartStore.changeMatchTyp(matchType.value);
  goRoute('/pages/sport/detail?id=' + item.id);
  // router.push({ path: '/sport-detail', query: { id: item.id } });
};

const showBet = (mksChild: any, opSon: any, mgItem: any, matchDetail: any, e: MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();
  console.log(matchDetail, mgItem);
  // betCartStore.addItems([
  //   {
  //     unitStake: '',
  //     showKeyboard: false,
  //     gameItem: matchDetail,
  //     mksChild,
  //     opSon,
  //     mgItem
  //   }
  // ]);
  if (userStore.isLogin) {
    // 暂时这样
    betCartStore.addItems([
      {
        unitStake: '',
        showKeyboard: false,
        gameItem: matchDetail,
        mksChild,
        opSon,
        mgItem
      }
    ]);
  } else {
    userStore.popupSign('in');
  }
};

// 赛事收藏
const handleLikeGame = (e: MouseEvent, item: any) => {
  if (!userStore.isLogin) {
    return;
  }
  e.stopPropagation();
  e.preventDefault();
  favorMatch({
    MatchId: item.id,
    MatchName: item.nm
  }).then((res) => {
    if (res?.status?.Code === 'ES_1000') {
      showToast(t('收藏成功'));
    } else {
      showToast(res.data?.status.Msg);
    }
  });
};

const toggleCollapse = (list: IListParent[]) => {
  if (activeNames.value.data.length > 0) {
    activeNames.value.data = [];
  } else {
    activeNames.value.data = list.map((item) => item.key);
  }
};
const typeListName = computed(() => t(typeList.value?.find((x) => x.value == matchType.value)?.dName || '滚球'));

const getTitle = (obj: any) => {
  // let num = 0;
  // const allData = statisticalData.value?.sl || [];
  // const findItem = allData?.find((x: any) => x.ty == obj.value);
  // if (findItem) {
  //   num = findItem.ssl?.find((son:any) => son.sid === sportId.value)?.c || 0;
  // }
  // return t(obj.name) + ` ${num}`;
  return t(obj.name);
};
const getNum = (obj: any) => {
  let num = 0;
  const allData = statisticalData.value?.sl || [];
  const findItem = allData?.find((x: any) => x.ty == matchType.value);
  if (findItem) {
    num = findItem.ssl?.find((son: any) => son.sid === obj.value)?.c || 0;
  }
  return num;
};

const handleChange = (val: number) => {
  console.log(val);
  current.value = 1;
  getListData();
};
</script>

<template>
  <div id="game" class="h-[100%] f-col">
    <!-- {{ betCartStore.itemCounts }} -->
    <BetCartButton v-if="betCartStore.itemCounts > 0" />
    <BetCart v-model="betCartStore.show" />
    <!--投注彈窗，之後要放到全域，用vuex處理注單-->

    <div class="bg-[#fff] pb-[30rpx] h-[240rpx] f-s rounded-[0_0_40rpx_40rpx]">
      <scroll-view
        :show-scrollbar="false"
        scroll-x
        class="px-[10rpx]"
        :scroll-into-view="'name_' + typeList[Math.max(0, typeList.findIndex((x) => x.value == matchType) - 2)]?.value"
        scroll-with-animation
      >
        <div class="f-row f-a-c j-s-e w-[100%] py-[20rpx] py-[20rpx]">
          <div
            v-for="item in typeList"
            :key="item.name"
            :id="'name_' + item.value"
            :class="{ 'bg-[var(--theme-color)] text-[#fff]': matchType == item.value }"
            @tap="changeTab(item)"
            class="px-[28rpx] f-s f-row border border-[#aaa9] f-cc h-[60rpx] fz-14 rounded-[30rpx]"
          >
            {{ $t(item.name) }}
          </div>
        </div>
      </scroll-view>
      <scroll-view
        :show-scrollbar="false"
        :scroll-into-view="'sportId_' + pages.flat(1)[Math.max(0, pages.flat(1).findIndex((x) => x.value == sportId) - 2)]?.value"
        scroll-x
        scroll-with-animation
        class="px-[10rpx]"
      >
        <div class="f-row f-a-c">
          <div
            v-for="game in pages.flat(1)"
            :key="game.value"
            :id="'sportId_' + game.value"
            @tap="changeSport(game.value)"
            class="f-row f-cc f-s w-[110rpx] h-[110rpx] mx-[20rpx] p-r"
            :class="game.value === sportId && 'active'"
          >
            <span class="p-a right-[10rpx] fz-10 top-[0]" :class="game.value === sportId ? 'text-[#fff]' : 'text-[#666]'">{{ getNum(game) }}</span>
            <umy-img class="game " :src="getGameImageUrl(game.icon)"  />
          </div>
        </div>
      </scroll-view>
    </div>
    <div class="h-[calc(100%-260rpx)] mt-[20rpx] f-s">
      <scroll-view scroll-y class="h-[100%]">
        <div style="--nut-collapse-item-padding: 13rpx 36rpx 13rpx 26rpx; --nut-collapse-wrapper-content-padding: 2rpx 6rpx">
          <nut-collapse v-model="activeNames.data" v-for="parent in listData" :key="parent.key" class="commonVan">
            <div class="flex items-center mainTitle">
              <div class="flex items-center" @tap="toggleCollapse(parent.list)">
                <umy-img :src="getGameIconUrl(Number(parent.key))" alt="" class="ballIcon" />
                <!-- <span class="mx-2 text-xl font-bold">{{ parent.title }}</span> -->
                <span class="bigTitle"> {{ typeListName }} </span>
                <umy-img src="@/static/lottery/icons/double-top.svg" alt="" :class="activeNames.data.length === 0 && 'reverseIcon'" />
              </div>
              <div class="flex items-center">
                <div @tap="goRoute('/pages/sport/selec')" class="searchIcon">
                  <nut-icon name="search" />
                </div>
                <div class="headSelect">
                  <uni-data-select v-model="orderBy" :localdata="option1" :clear="false" @change="handleChange"></uni-data-select>
                </div>
              </div>
            </div>
            <nut-collapse-item :name="father.key" v-for="father in parent.list" :key="father.key">
              <template #title>
                <div class="flex justify-between items-center mt-[4rpx] text-black gameInfo">
                  <div class="lgName">{{ father.title }}</div>
                  <div class="flex" v-if="activeNames.data.includes(father.key)">
                    <div class="infoLabel">
                      {{ oddTypeName2[Number(parent.key)] ? $t(oddTypeName2[Number(parent.key)]) : $t('让球') }}
                    </div>
                    <div class="infoLabel">{{ $t('大小') }}</div>
                    <div class="infoLabel">{{ $t('独赢') }}</div>
                  </div>
                  <div v-else class="matchNum">{{ father.matchList.length }}</div>
                </div>
              </template>

              <div v-for="item in father.matchList" :key="item.id" @tap="goDetail(item)">
                <div class="gameContent">
                  <div class="flex justify-between f-a-c title">
                    <div class="flex" style="flex: 1">
                      <umy-img src="src/static/lottery/icons/favorite.svg" alt="" @tap="(e) => handleLikeGame(e, item)" class="gMr8" />
                      <TimeMeter :game-item="item" />
                    </div>
                    <div class="tmsText">
                      <div>
                        {{ item.tms ?? '0' }}
                        <nut-icon name="right" size="20rpx" />
                      </div>
                    </div>
                  </div>

                  <div class="flex justify-between items-center mt-[6rpx] text-black" v-for="(ts, index2) in item.ts" :key="index2">
                    <div class="flex flag">
                      <div class="flex">
                        <umy-img :src="ts.lurl" alt="" v-if="ts.lurl" class="!w-[40rpx]"/>
                        {{ ts.na }}
                      </div>
                      <div class="point">{{ item.nsg && item.nsg.length > 0 ? item.nsg?.[0].sc[index2] : '' }}</div>
                    </div>
                    <div class="flex">
                      <!-- 讓球/讓分 -->
                      <umy-img
                        src="src/static/lottery/game/lock.png"
                        alt=""
                        v-if="item.mg.length === 0 || !findItemFun(item, 1000) || findItemFun(item, 1000).mks[0].op[index2].od < 0"
                        class="lockImg"
                      />
                      <div
                        class="numBox"
                        v-else
                        @tap="
                          (e) => showBet(findItemFun(item, 1000).mks[0], findItemFun(item, 1000).mks[0].op[index2], findItemFun(item, 1000), item, e)
                        "
                        :class="checkHasItem(findItemFun(item, 1000).mks[0].id, findItemFun(item, 1000).mks[0].op[index2]) && 'chooseActive'"
                      >
                        <div class="smallText">
                          {{ item.mg.length > 0 ? findItemFun(item, 1000).mks[0].op[index2].nm : '-' }}
                        </div>
                        <div class="blackNum">
                          {{ item.mg.length > 0 ? findItemFun(item, 1000).mks[0].op[index2].od : '-' }}
                        </div>
                      </div>
                      <!-- 大小 -->
                      <umy-img
                        src="src/static/lottery/game/lock.png"
                        alt=""
                        v-if="item.mg.length === 0 || !findItemFun(item, 1007)"
                        class="lockImg"
                      />
                      <div
                        class="numBox"
                        v-else
                        @tap="
                          (e) => showBet(findItemFun(item, 1007).mks[0], findItemFun(item, 1007).mks[0].op[index2], findItemFun(item, 1007), item, e)
                        "
                        :class="checkHasItem(findItemFun(item, 1007).mks[0].id, findItemFun(item, 1007).mks[0].op[index2]) && 'chooseActive'"
                      >
                        <div class="smallText">
                          {{ findItemFun(item, 1007).mks[0].op[index2].nm }}
                        </div>
                        <div class="blackNum">
                          {{ item.mg.length > 0 ? findItemFun(item, 1007).mks[0].op[index2].od : '-' }}
                        </div>
                      </div>
                      <!-- 獨贏 -->
                      <umy-img
                        src="src/static/lottery/game/lock.png"
                        alt=""
                        v-if="item.mg.length === 0 || !findItemFun(item, 1005)"
                        class="lockImg"
                      />
                      <div
                        class="numBox"
                        v-else
                        @tap="
                          (e) => showBet(findItemFun(item, 1005).mks[0], findItemFun(item, 1005).mks[0].op[index2], findItemFun(item, 1005), item, e)
                        "
                        :class="checkHasItem(findItemFun(item, 1005).mks[0].id, findItemFun(item, 1005).mks[0].op[index2]) && 'chooseActive'"
                      >
                        <div class="smallText">
                          {{ [$t('客'), $t('主')][index2] }}
                        </div>
                        <div class="blackNum">
                          {{ item.mg.length > 0 ? findItemFun(item, 1005).mks[0].op[index2].bod : '-' }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </nut-collapse-item>
          </nut-collapse>

          <div v-if="listData.length === 0">
            <nut-empty v-if="dataArr.includes(sportId)" :des="$t('暫無比賽')" />
            <nut-empty v-else :des="$t('敬请期待')" />
          </div>
          <div class="moreBtn" v-else-if="Total > oldRecords.length" @tap="onLoader">
            {{ $t('加载更多') }}
            <nut-icon name="right" />
          </div>
        </div>
      </scroll-view>
    </div>
  </div>
</template>

<style lang="scss" scoped>
#game {
  // padding-bottom: 144rpx;

  :deep() {
    .van-collapse-item__content {
      padding: 0;
    }

    .van-skeleton {
      padding: 0;
    }
  }

  .gameContent {
    padding: 30rpx 20rpx;

    .flag {
      align-items: center;
      justify-content: space-between;
      width: 0;
      flex: 1;

      .flex {

        text-overflow: ellipsis;
        white-space: nowrap;
      }

      img {
        width: 40rpx;
        margin-right: 10rpx;
      }

      .point {
        color: var(--theme-color, #0c186c);
        font-size: 26rpx;
        font-weight: bold;
        margin-right: 30rpx;
      }
    }

    .title {
      margin-bottom: 40rpx;
    }

    .numBox {
      width: 112rpx;
      height: 100rpx;
      text-align: center;
      // box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);
      background-color: rgb(247, 248, 249);
      margin-left: 10rpx;
      border-radius: 8rpx;
      line-height: 40rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      font-weight: bold;
    }

    .lockImg {
      width: 112rpx;
      height: 100rpx;
      margin-left: 10rpx;
    }

    .tmsText {
      display: flex;
      justify-content: flex-end;

      div {
        height: 36rpx;
        color: #fff;
        background-color: var(--theme-color, #0c186c);
        padding: 0 10rpx;
        border-radius: 8rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 72rpx;
      }
    }
  }
}

.user-info {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 16rpx;
}

.card {
  padding: 24rpx 20rpx;
  border-radius: 0;

  .topCard {
    padding: 0 8rpx;
    width: 100%;
  }

  &.card1 {
    border-radius: 0 0 40rpx 40rpx;
    box-shadow: 0rpx 4rpx 12rpx rgba(255, 255, 255, 0.18);
    margin-bottom: 16rpx;
    padding-top: 0rpx;
  }
}

.logo {
  width: auto;
  height: 60rpx;
}

.game {
  width: 100rpx;
  height: 100rpx;
}

.van-button {
  width: 144rpx;
  height: 60rpx !important;
  font-size: 24rpx !important;
}

.van-cell {
  border-radius: 40rpx 40rpx 0 0;
}

.van-popup--bottom {
  height: 85%;
  background: var(--theme-color, #0c186c);
}

.top {
  padding: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .title {
    color: #fff;
    font-weight: bold;
  }

  .van-button {
    width: 96rpx;
    height: 60rpx !important;
    font-size: 24rpx !important;
    border-radius: 40rpx !important;
    margin: 0 !important;
    background: rgba(255, 255, 255, 0.1) !important;
  }
}

.typeTabs {
  // margin-left: -10rpx;
  margin-top: 30rpx;

  :deep() {
    .van-tabs__line {
      display: none;
    }

    .van-tabs__wrap {
      height: 56rpx;
      margin-bottom: 10rpx;
    }

    .van-tab {
      color: rgb(102, 102, 102);
      border-radius: 200rpx;
      min-width: 136rpx;
      height: 56rpx;
      margin-right: 8rpx;
      padding: 0 10rpx;
      border: 2rpx solid rgb(229, 229, 229);
      white-space: nowrap;
    }

    .van-tab--active {
      color: #fff;
      background-color: var(--theme-color, #0c186c);
      border: 0;
    }

    .van-tabs__nav {
      padding: 0 0 30rpx;
    }
  }
}
.active {
  background-color: var(--theme-color, #0c186c);
  border-radius: 20rpx;
}

.gameInfo {
  height: 76rpx;
  // padding: 0 20rpx;
  margin-top: 0;

  // box-shadow: rgba(127, 127, 127, 0.25) 0rpx 4rpx 12rpx 0rpx;
  .lgName {
    text-overflow: ellipsis;
    white-space: nowrap;
    width: 0;
    flex: 1;
  }

  .infoLabel {
    width: 112rpx;
    font-size: 22rpx;
    color: rgb(102, 102, 102);
    text-align: center;
    margin-left: 10rpx;
  }

  .matchNum {
    background-color: var(--theme-color, #0c186c);
    height: 48rpx;
    line-height: 48rpx;
    font-size: 26rpx;
    color: #fff;
    border-radius: 8rpx;
    text-align: center;
    min-width: 40rpx;
    padding: 0 10rpx;
  }
}

.sportSwiper {
  --van-tabs-line-height: 112rpx;

  .sportSwiper_game {
    width: 112rpx;
    height: 112rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    img {
      width: 100rpx;
      height: 100rpx;
    }

    .sNum {
      position: absolute;
      top: 6rpx;
      right: 10rpx;
      font-size: 20rpx;
    }
  }

  // :deep(.van-swipe__indicators) {
  //   bottom: 0rpx;
  // }
}

.reverseIcon {
  transform: rotate(180deg);
}

.chooseActive {
  color: #fff;
  background-color: var(--theme-color, #0c186c) !important;

  > div {
    color: #fff !important;
  }
}

.mainTitle {
  background-color: #fff;
  height: 88rpx;
  align-items: center;
  padding: 0 20rpx;
  border-radius: 10rpx;
  margin-bottom: 16rpx;
  justify-content: space-between;

  .searchIcon {
    border-radius: 200rpx;
    display: flex;
    width: 60rpx;
    height: 60rpx;
    align-items: center;
    justify-content: center;
    margin-right: 10rpx;
    border: 2rpx solid rgb(221, 221, 221);
    font-size: 32rpx;
  }

  .headSelect {
    height: 60rpx;
    width: 160rpx;
    :deep(.uni-select) {
      height: 60rpx !important;
      border-radius: 60rpx !important;
    }
  }
}

.bigTitle {
  font-weight: bold;
  font-size: 36rpx;
  margin-right: 12rpx;
}

.gMl8 {
  margin-left: 16rpx;
}

.gMr8 {
  margin-right: 16rpx;
}

.commonVan {
  :deep() {
    .van-collapse-item {
      margin-bottom: 16rpx;
    }

    .van-collapse-item__title {
      box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);
      padding: 0 20rpx;

      &::after {
        display: none !important;
      }
    }

    .van-cell__right-icon {
      display: none;
    }

    .van-collapse-item,
    .van-cell--clickable {
      border-radius: 24rpx 24rpx 0 0;
    }
  }

  .ballIcon {
    width: 56rpx;
  }
}

.smallText {
  font-size: 24rpx;
}

.loadingArea {
  background-color: #fff;
  min-height: calc(100vh - 360rpx);
  width: 100%;

  :deep() {
    .van-skeleton-paragraph {
      margin-top: 0;
    }
  }

  .line100 {
    height: 76rpx;
    padding: 0 20rpx;
    box-shadow: 0rpx 4rpx 12rpx rgba(127, 127, 127, 0.25);
  }

  .loadingBody {
    margin-top: 10rpx;
    padding: 20rpx;
    // margin-top: 16rpx;
  }

  .loadingInfo {
    margin-bottom: 16rpx;
  }
}

.moreBtn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  background-color: #fff;
  margin: 16rpx 10rpx;
  border-radius: 200rpx;
  font-size: 32rpx;
}
:deep(uni-image){
  overflow: unset;
}
:deep(.nut-collapse-item){
  overflow: unset !important;;
}
:deep(.nut-collapse-item__title){
  overflow: unset !important;
}
:deep(.nut-collapse__item-wrapper){
  overflow: unset !important;
}
</style>
