<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
// import { useRouter, useRoute } from 'vue-router';
import { getList, type ListItem } from '@/api/fb';
import { getFbCfb, favorMatch } from '@/api/user';
// import { showToast } from 'vant';
import { useUser } from '@/store';
// import WalletInfoBar from '@/components/User/WalletInfoBar.vue';
// import NoLogin from '@/components/NoLogin.vue';
// import Banner from '@/components/Banner.vue';
// import TimeMeter from '@/components/Sport/TimeMeter.vue';
// import Footer from '@/components/Footer/index.vue';
// import Avatar from '@/components/User/Avatar.vue';

// import { useCurrentLang } from 'vant';
// const vantLang = useCurrentLang();
import { useBetCart } from '@/store';
import { getLangApi, t } from '@/i18n';
import dayjs from 'dayjs';
// import TabList from '@/components/TabList.vue';
import { useConfig } from '@/store';
import { findItemFun, olympicGame, sportTypeName, oddTypeName2 } from './olympic';
import { watch } from 'vue';
import { LanguageTypeJSON } from '@/api/enum';
import { onLoad } from '@dcloudio/uni-app';

// const router = useRouter();
// const route = useRoute();

const gamesType = [
  // {
  //   icon: "mic",
  //   value: 0,
  // },
  // {
  //   icon: 'euro',
  //   value: 0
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
const gamesType2 = [
  {
    icon: 'football_1',
    value: 1
  },
  {
    icon: 'basketball_1',
    value: 3
  },
  {
    icon: 'tennis_1',
    value: 5
  },
  {
    icon: 'baseball_1',
    value: 7
  },
  {
    icon: 'cricket',
    value: 14
  }
];

const showToast = (msg: string) => {
  uni.showToast({
    title: msg,
    icon: 'none'
  });
};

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
const hotList = ref([] as ListItem[]); // 數據列表
const eCupList = ref([] as ListItem[]); // 欧洲杯
const activeNames = ref(['1']);
// const activeNames2 = ref(['1']);
const sportId = ref(1);
// const value = ref('');
const timer = ref();
const orderBy = ref(1);

function getGameImageUrl(game: string) {
  // return new URL(`../assets/images/icons/game/${game}.png`, import.meta.url).href;
}

function getGameIconUrl(sid: number) {
  const game = gamesType.find((item) => item.value === sid);
  if (!game) return;
  // return new URL(`../assets/images/icons/game/${game.icon}.png`, import.meta.url).href;
}
let mid = 10;
const getListData = (): void => {
  // && route.name !== 'home'
  if (timer.value) {
    clearTimeout(timer.value);
    return;
  }

  const payload = {
    current: 1,
    languageType: LanguageTypeJSON[getLangApi()],
    orderBy: orderBy.value,
    isPC: true,
    type: 1,
    // sportIds: [1, 3, 5, 7]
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

  getList(payload)
    .then((res: any) => {
      const { code, data } = res.data;
      refreshLoading.value = false;
      if (res?.status?.Code == 'ES_9999') {
        if (--mid >= 0) {
          fetchData();
          return;
        }
      }
      mid = 10;
      if (code === 0 && data) {
        loading.value = false;
        const { records = [] } = data;
        // if (records.length > 0) {
        //   activeNames.value = [`${records[0].sid}`];
        // }
        const obj: any = {};
        const list: IListData[] = [];
        const arr2: ListItem[] = [];
        const arr3: ListItem[] = [];
        records.forEach((item: ListItem) => {
          const key = `${item.sid}`;
          if (!obj[key]) {
            obj[key] = [item];
          } else {
            obj[key].push(item);
          }
          if (arr2.length < 5) {
            arr2.push(item);
          }
          if (arr3.length < 3 && item.lg.id === 19788) {
            arr3.push(item);
          }
        });
        hotList.value = arr2;
        eCupList.value = arr3;
        //   Object.keys(obj).forEach((key: string) => {
        //   const tmp = {
        //     title: sportTypeName[Number(key)] || '', // sid 賽事id
        //     list: obj[key],
        //     key
        //   };
        //   tmp.title = t(tmp.title);
        //   list.push(tmp);
        // });

        // Object.keys(obj).forEach((key: string) => {
        //   list.push({
        //     title: sportTypeName[Number(key)] || '', // sid 賽事id
        //     list: getLgObj(obj[key]).reverse(),
        //     key
        //   });
        // });

        listData.value = list;
        if (records.length > 0) {
          activeNames.value = records.map((item: ListItem) => item?.lg?.id.toString());
        }

        console.log('activeNames.value', listData.value, list);
      } else {
        loading.value = false;
      }
      if (timer.value) {
        clearTimeout(timer.value);
      }
      // if (route.name === 'home') {
      timer.value = setTimeout(() => {
        getListData();
      }, 10000);
      // }
    })
    .catch((err) => {
      loading.value = false;
      console.log(err);
    });
};

const fetchData = async (): Promise<any> => {
  loading.value = true;
  // 登錄的才能獲取fbToken
  getFbCfb({ PlatForm: 'H5' }).then((res) => {
    console.log(res);
    if (res.status.Code === 'ES_1000') {
      localStorage.setItem('fb-token', res.data?.Token);
      localStorage.setItem('fb-apiurl', res.data?.ApiUrl);
      // fb 的接口需要用fbToken
      getListData();
    } else {
      // showToast(res.data?.status.Msg)
      getListData();
    }
  });
  // if (isLogin.value) {
  //   userStore.fetchUserInfo();
  // }
};

// const pages = computed(() => {
//   const pageCount = Math.ceil(gamesType.length / pageSize.value);
//   const pages = [];
//   for (let i = 0; i < pageCount; i++) {
//     pages.push(gamesType.slice(i * pageSize.value, (i + 1) * pageSize.value));
//   }
//   return pages;
// });

const isLogin = computed(() => !!userStore.user?.Id);

const loading = ref(false);
const refreshLoading = ref(false);
const onRefresh = () => {
  refreshLoading.value = true;
  loading.value = true;
  mid = 10;
  getListData();
};
// 切換球類
const changeSport = (val: number) => {
  // if (val === 0) {
  //   router.push({ name: 'EuropeanCup' });
  // } else if (val === 93) {
  //   router.push({ name: 'city' });
  // } else if (val === 95) {
  //   router.push({ name: 'record', query: { tabIndex: 3 } });
  // } else if (val === 100) {
  //   if (isLogin.value) {
  //     router.push({ name: 'activity' });
  //   }
  // } else {
  //   router.push({ name: 'game', query: { sportId: val } });
  // }
  // getListData()
};

const changeTab = (val: number) => {
  sportId.value = val;
  getListData();
};

onMounted(() => {
  fetchData();
});
// watch(vantLang, fetchData);

onUnmounted(() => {
  if (timer.value) {
    clearTimeout(timer.value);
  }
});

const mConfig = useConfig();

const goDetail = (item: any) => {
  // --------------------
  // router.push({ path: '/sport-detail', query: { id: item.id } });
  //   const ids = olympicGame.map(item => item.id)
  // if (ids.includes(item.lg.id)) {
  //   router.push({ path: '/olympic', query: { id: item.id } });
  // } else {
  //   router.push({ path: '/sport-detail', query: { id: item.id } });
  // }
};
defineOptions({ name: 'sportsHome' });
const showBet = (mksChild: any, opSon: any, mgItem: any, matchDetail: any, e: MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();
  console.log(matchDetail, mgItem);
  // if (isLogin.value) {
  // 暂时这样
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

  // } else {
  // router.push({ name: 'login' })
  // }
};

// 赛事收藏
const handleLikeGame = (e: MouseEvent, item: any) => {
  e.stopPropagation();
  e.preventDefault();
  if (!isLogin.value) {
    return;
  }
  console.log(e, item);
  favorMatch({
    MatchId: item.id,
    MatchName: item.nm
  }).then((res) => {
    if (res?.status?.Code === 'ES_1000') {
      showToast(t('收藏成功'));
    } else {
      showToast(res?.status.Msg);
    }
  });
};

const checkActive = (arr: IListParent[]) => {
  const list = arr.map((item) => item.key);
  return list.some((item) => activeNames.value.includes(item));
};
const toggleCollapse = (list: IListParent[]) => {
  if (checkActive(list)) {
    activeNames.value = activeNames.value.filter((item: any) => !list.map((item) => item.key).includes(item));
  } else {
    activeNames.value = [...activeNames.value, ...list.map((item) => item.key)];
  }
};
const handleChange = (val: number) => {
  console.log(val);
  getListData();
};
</script>

<template>
  <div id="home" class="backMa4Gif">
    <!-- 热门赛事 -->
    <div class="hotArea">
      <div v-for="item in hotList" :key="item.id">
        <div class="cardItem" @tap="goDetail(item)">
          <nut-row class="line1">
            <nut-col span="7" class="text1">{{ dayjs.unix(item.bt / 1000).format('MM-DD HH:mm') }}</nut-col>
            <nut-col span="10" class="text2">{{ item.lg.na }}</nut-col>
            <nut-col span="7" class="text3">
              <div class="textcard">{{ item.tms ?? '0' }} <nut-icon name="arrow" size="10" /></div>
            </nut-col>
          </nut-row>
          <nut-row class="line2">
            <nut-col span="9">
              <img :src="item.ts[0].lurl" alt="" class="mimg" />
              <div class="mname">{{ item.ts[0].na }}</div>
            </nut-col>
            <nut-col span="6">
              <div class="mtext1">VS</div>
              <div class="mtext2">{{ $t('让球') }}</div>
            </nut-col>
            <nut-col span="9">
              <img :src="item.ts[1].lurl" alt="" class="mimg" />
              <div class="mname">{{ item.ts[1].na }}</div>
            </nut-col>
          </nut-row>
          <nut-row class="line3" :class="{ item_mg: item.mg.length == 0 || !findItemFun(item, 1000)?.mks[0].op[0].nm }" gutter="10">
            <nut-col span="12">
              <div class="oddItem">
                <div class="ltext">{{ item.mg.length > 0 ? findItemFun(item, 1000)?.mks[0].op[0].nm || '-' : '-' }}</div>
                <div class="rtext">{{ item.mg.length > 0 ? findItemFun(item, 1000)?.mks[0].op[0].od || '-' : '-' }}</div>
              </div>
            </nut-col>
            <nut-col span="12">
              <div class="oddItem">
                <div class="ltext">{{ item.mg.length > 0 ? findItemFun(item, 1000)?.mks[0].op[1].nm || '-' : '-' }}</div>
                <div class="rtext">{{ item.mg.length > 0 ? findItemFun(item, 1000)?.mks[0].op[1].od || '-' : '-' }}</div>
              </div>
            </nut-col>
          </nut-row>
        </div>
      </div>
    </div>

    <!-- <section>
      <div class="bannerImg">
        <Banner :Position="2" :Typ="2" />
      </div>
    </section> -->
    <!-- 欧洲杯 -->
    <div v-if="eCupList.length > 0 && false">
      <div class="starLine flex eCup" style="justify-content: space-between">
        <div class="flex">
          <!-- <img src="@/assets/images/sportDetail/eCup.png" /> -->
          {{ $t('欧洲杯') }}
        </div>
        <!-- <nut-icon name="arrow" class="btn" @tap="router.push({ name: 'EuropeanCup' })" /> -->
      </div>

      <div>
        <div class="flex justify-between items-center mt-2 text-black gameInfo cupHead">
          <div class="lgName">{{ $t('欧洲杯') }}</div>
          <div class="flex">
            <div class="infoLabel">
              {{ $t('让球') }}
            </div>
            <div class="infoLabel">{{ $t('大小') }}</div>
            <div class="infoLabel">{{ $t('獨贏') }}</div>
          </div>
        </div>
        <div v-for="item in eCupList" :key="item.id" @tap="goDetail(item)">
          <div class="gameContent">
            <div class="flex justify-between title">
              <div class="flex" style="flex: 1">
                <umy-img src="src\static\lottery\me\favorite.svg" alt="" @tap="(e) => handleLikeGame(e, item)" class="gMr8" />
                <!-- <TimeMeter :game-item="item" /> -->
              </div>
              <div class="tmsText">
                <div>{{ item.tms ?? '0' }} <nut-icon name="arrow" size="10" /></div>
              </div>
            </div>

            <div class="flex justify-between items-center mt-2 text-black" v-for="(ts, index2) in item.ts" :key="index2">
              <div class="flex flag">
                <img :src="ts.lurl" alt="" v-if="ts.lurl" />
                {{ ts.na }}
              </div>
              <div class="flex">
                <!-- 讓球/讓分 -->
                <umy-img src="/static/lottery/game/lock.png" alt="" v-if="item.mg.length === 0 || !findItemFun(item, 1000)" class="lockImg" />
                <div
                  class="numBox"
                  v-else
                  @tap="(e) => showBet(findItemFun(item, 1000).mks[0], findItemFun(item, 1000).mks[0].op[index2], findItemFun(item, 1000), item, e)"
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
                <umy-img src="/static/lottery/game/lock.png" alt="" v-if="item.mg.length === 0 || !findItemFun(item, 1000)" class="lockImg" />
                <div
                  class="numBox"
                  v-else
                  @tap="(e) => showBet(findItemFun(item, 1007).mks[0], findItemFun(item, 1007).mks[0].op[index2], findItemFun(item, 1007), item, e)"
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
                <umy-img src="/static/lottery/game/lock.png" alt="" v-if="item.mg.length === 0 || !findItemFun(item, 1000)" class="lockImg" />
                <div
                  class="numBox"
                  v-else
                  @tap="(e) => showBet(findItemFun(item, 1005).mks[0], findItemFun(item, 1005).mks[0].op[index2], findItemFun(item, 1005), item, e)"
                  :class="checkHasItem(findItemFun(item, 1005).mks[0].id, findItemFun(item, 1005).mks[0].op[index2]) && 'chooseActive'"
                >
                  <div class="smallText2">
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
      </div>
    </div>

    <div class="starLine flex">
      <umy-img src="@/static/lottery/game/star.png" alt="" />
      {{ $t('精选') }}
    </div>
    <!-- <nut-pull-refresh v-model="refreshLoading" :success-text="$t('刷新成功')" @refresh="onRefresh"> -->
    <div class="myTabs">
      <div v-for="item in gamesType2" :key="item.value" class="flex tabItem" :class="{ active: item.value == sportId }" @tap="changeTab(item.value)">
        <!-- <img class="game" :src="getGameImageUrl(item.icon)" /> -->
        <div class="gameImg" :style="{ backgroundImage: `url(${getGameImageUrl(item.icon)})` }"></div>
        <div class="gameName">{{ $t(sportTypeName[item.value]) }}</div>
      </div>
    </div>

    <nut-collapse v-model="activeNames" v-for="parent in listData" :key="parent.key" class="commonVan">
      <div class="flex items-center mainTitle">
        <div class="flex items-center" @tap="toggleCollapse(parent.list)">
          <umy-img :src="getGameIconUrl(Number(parent.key))" alt="" class="ballIcon" />
          <!-- <span class="mx-2 text-xl font-bold">{{ parent.title }}</span> -->
          <span class="bigTitle">
            {{ parent.title }}
          </span>
          <umy-img src="static\lottery\icons\double-top.svg" alt="" :class="!checkActive(parent.list) && 'reverseIcon'" />
        </div>
        <div class="flex items-center">
          <!-- @tap="router.push({ name: 'search' })" -->
          <div class="searchIcon">
            <nut-icon name="search" />
          </div>
          <!-- <nut-dropdown-menu class="headSelect">
            <nut-dropdown-item v-model="orderBy" :options="option1" @change="handleChange" />
          </nut-dropdown-menu> -->
        </div>
      </div>
      <nut-collapse-item :name="father.key" v-for="father in parent.list" :key="father.key">
        <template #title>
          <div class="flex justify-between items-center mt-2 text-black gameInfo">
            <div class="lgName">{{ father.title }}</div>
            <div class="flex" v-if="activeNames.includes(father.key)">
              <div class="infoLabel">
                {{ oddTypeName2[Number(parent.key)] ? $t(oddTypeName2[Number(parent.key)]) : $t('让球') }}
              </div>
              <div class="infoLabel">{{ $t('大小') }}</div>
              <div class="infoLabel">{{ $t('獨贏') }}</div>
            </div>
            <div v-else class="matchNum">{{ father.matchList.length }}</div>
          </div>
        </template>

        <div v-for="item in father.matchList" :key="item.id" @tap="goDetail(item)">
          <div class="gameContent">
            <div class="flex justify-between title">
              <div class="flex" style="flex: 1">
                <umy-img src="src\static\lottery\me\favorite.svg" alt="" @tap="(e) => handleLikeGame(e, item)" class="gMr8" />
                <TimeMeter :game-item="item" />
              </div>
              <div class="tmsText">
                <div>{{ item.tms ?? '0' }} <nut-icon name="arrow" size="10" /></div>
              </div>
            </div>

            <div class="flex justify-between items-center mt-2 text-black" v-for="(ts, index2) in item.ts" :key="index2">
              <div class="flex flag">
                <div class="flex">
                  <img :src="ts.lurl" alt="" v-if="ts.lurl" />
                  {{ ts.na }}
                </div>
                <div class="point">{{ item.nsg && item.nsg.length > 0 ? item.nsg?.[0].sc[index2] : '' }}</div>
              </div>
              <div class="flex">
                <!-- 讓球/讓分 -->
                <umy-img
                  src="/static/lottery/game/lock.png"
                  alt=""
                  v-if="item.mg.length === 0 || !findItemFun(item, 1000) || findItemFun(item, 1000).mks[0].op[index2].od < 0"
                  class="lockImg"
                />
                <div
                  class="numBox"
                  v-else
                  @tap="(e) => showBet(findItemFun(item, 1000).mks[0], findItemFun(item, 1000).mks[0].op[index2], findItemFun(item, 1000), item, e)"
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
                <umy-img src="/static/lottery/game/lock.png" alt="" v-if="item.mg.length === 0 || !findItemFun(item, 1007)" class="lockImg" />
                <div
                  class="numBox"
                  v-else
                  @tap="(e) => showBet(findItemFun(item, 1007).mks[0], findItemFun(item, 1007).mks[0].op[index2], findItemFun(item, 1007), item, e)"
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
                <umy-img src="/static/lottery/game/lock.png" alt="" v-if="item.mg.length === 0 || !findItemFun(item, 1005)" class="lockImg" />
                <div
                  class="numBox"
                  v-else
                  @tap="(e) => showBet(findItemFun(item, 1005).mks[0], findItemFun(item, 1005).mks[0].op[index2], findItemFun(item, 1005), item, e)"
                  :class="checkHasItem(findItemFun(item, 1005).mks[0].id, findItemFun(item, 1005).mks[0].op[index2]) && 'chooseActive'"
                >
                  <div class="smallText2">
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
      <div @tap="changeSport(Number(parent.key))" class="moreBtn">
        {{ $t('更多') }}{{ parent.title }}{{ $t('赛事') }}
        <nut-icon name="arrow" />
      </div>
    </nut-collapse>
    <!-- </nut-pull-refresh> -->

    <!-- <Footer /> -->
    <!-- <div
      class="nut-popup nut-popup--center nut-toast nut-toast--middle nut-toast--text w200 h100 p-a z-[200] top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
      v-if="mConfig.showMess"
    >
      {{ mConfig.getFbMess }}
    </div> -->
  </div>
</template>

<style lang="scss" scoped>
.dark {
  #home {
    background-color: #202125;

    .hotArea {
      .cardItem {
        background-color: #31343b;

        .line3 {
          .oddItem {
            .ltext {
              color: rgb(110, 163, 243);
            }

            .rtext {
              color: #fff;
            }
          }
        }
      }
    }

    .card {
      background-color: #31343b;
    }

    .sportSwiper {
      background-color: #31343b;

      :deep() {
        .nut-tab,
        .nut-tabs__nav {
          background-color: #31343b;
        }
      }

      .sportSwiper_game {
        background-color: #31343b;
      }
    }

    .starLine {
      color: #fff;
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

    .mainTitle {
      background-color: #31343b;
      color: #fff;
    }

    .commonVan {
      :deep() {
        .nut-cell {
          background-color: #31343b;
        }
      }

      .gameInfo {
        background-color: #31343b;
        color: rgb(211, 212, 215);

        .infoLabel {
          color: rgb(211, 212, 215);
        }
      }

      .gameContent {
        background-color: #31343b;

        .flag {
          color: rgb(211, 212, 215);
        }

        .numBox {
          background-color: rgb(27, 32, 43);

          .blackNum {
            color: #fff;
          }

          .smallText,
          .smallText2 {
            color: rgb(202, 171, 114);
          }
        }

        .tmsText {
          div {
            background-color: rgb(198, 172, 122);
            color: rgb(34, 41, 57);
          }
        }
      }
    }

    .moreBtn {
      background-color: #31343b;
      color: #fff;
    }
  }
}

.dark_green {
  #home {
    background-color: #202125;

    .hotArea {
      .cardItem {
        background-color: #31343b;

        .line1 {
          .text3 {
            .textcard {
              background-color: #c9fc01 !important;
              color: #000;
            }
          }
        }

        .line3 {
          &.item_mg {
            .oddItem {
              opacity: 0.5;
            }
          }

          .oddItem {
            background-color: #3f424b;
            border-radius: 10rpx;

            .ltext {
              color: #c9fc01;
            }

            .rtext {
              color: #fff;
            }
          }
        }
      }
    }

    .card {
      background-color: #31343b;
    }

    .sportSwiper {
      background-color: #31343b;

      :deep() {
        .nut-tab,
        .nut-tabs__nav {
          background-color: #31343b;
        }
      }

      .sportSwiper_game {
        background-color: #31343b;
      }
    }

    .starLine {
      color: #fff;
    }

    .myTabs {
      background-color: #31343b;

      .tabItem {
        color: rgb(211, 212, 215);
      }

      .active {
        color: rgb(34, 41, 57);
        background-color: #c9fc01;
      }
    }

    .mainTitle {
      background-color: #31343b;
      color: #fff;
    }

    .commonVan {
      :deep() {
        .nut-cell {
          background-color: #31343b;
        }
      }

      .gameInfo {
        background-color: #31343b;
        color: rgb(211, 212, 215);

        .infoLabel {
          color: rgb(211, 212, 215);
        }
      }

      .gameContent {
        background-color: #31343b;

        .flag {
          color: rgb(211, 212, 215);
        }

        .numBox {
          background-color: rgb(27, 32, 43);

          .blackNum {
            color: #fff;
          }

          .smallText,
          .smallText2 {
            color: #c9fc01;
          }
        }

        .tmsText {
          div {
            background-color: #c9fc01;
            color: rgb(34, 41, 57);
          }
        }
      }
    }

    .moreBtn {
      background-color: #31343b;
      color: #fff;
    }
  }
}

#home {
  padding-bottom: 144rpx;

  :deep() {
    .nut-collapse-item__content {
      padding: 0;
    }

    .nut-skeleton {
      padding: 0;
    }
  }

  .cupHead {
    padding: 0 20rpx;
    border-radius: 24rpx 24rpx 0 0;
    height: 72rpx;
    align-items: center;
    border-bottom: 2rpx solid #d0d0d079;
  }

  .gameContent {
    padding: 30rpx 20rpx;
    background-color: #fff;

    .flag {
      align-items: center;
      justify-content: space-between;
      width: 0;
      flex: 1;

      .flex {
        overflow: hidden;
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

      .blackNum {
        color: #000;
      }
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
  border-radius: 0 0 40rpx 40rpx;
  padding: 24rpx 0;
  margin-bottom: 16rpx;
  // box-shadow: 0rpx 4rpx 12rpx rgba(255, 255, 255, 0.18);
  box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);

  .topCard {
    padding: 0 28rpx 10rpx;
  }
}

.logo {
  width: auto;
  height: 60rpx;
}

.game {
  width: 120rpx;
  height: 120rpx;
}

.nut-cell {
  border-radius: 40rpx 40rpx 0 0;
}

.nut-popup--bottom {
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

  .nut-button {
    width: 96rpx;
    height: 60rpx !important;
    font-size: 24rpx !important;
    border-radius: 40rpx !important;
    margin: 0 !important;
    background: rgba(255, 255, 255, 0.1) !important;
  }
}

:deep(.nut-collapse-item__title) {
  box-shadow: none !important;
  border-bottom: 2rpx solid #d0d0d079;
}

.gameInfo {
  height: 76rpx;
  // padding: 0 20rpx;
  background-color: #fff;
  margin-top: 0;

  .lgName {
    overflow: hidden;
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
  // margin-top: 28rpx;
  overflow: visible;
  --nut-tabs-line-height: 112rpx;

  .sportSwiper_game {
    width: 112rpx;
    height: 112rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #fff;

    img {
      width: 100rpx;
      height: 100rpx;
    }
  }

  :deep(.nut-tabs__nav) {
    .nut-tabs__line {
      width: 100rpx !important;
      height: 100rpx !important;
      z-index: 0;
      background: var(--theme-color, #0c186c);
      border-radius: 20rpx;
      top: 8rpx;
    }

    [id*='nut-tabs-'] {
      z-index: 1;
    }
  }

  // .nut-tab--active {
  // .nut-tab__text {
  //   background: var(--theme-color, #0c186c);
  //   border-radius: 20rpx;
  // }
  // }

  // :deep(.nut-swipe__indicators) {
  //   bottom: 0rpx;
  // }
  :deep(.nut-swipe__indicator) {
    background-color: #666;
    width: 8rpx;
    height: 8rpx;
    border-radius: 20rpx;
    overflow: hidden;

    &.nut-swipe__indicator--active {
      border-radius: 20rpx;
      width: 16rpx;
      background-color: #333;
    }
  }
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
  border-radius: 24rpx;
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

    :deep() {
      .nut-dropdown-menu__bar {
        min-width: 152rpx;
        border-radius: 200rpx;
        border: 2rpx solid rgb(221, 221, 221);
        height: 60rpx;
      }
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

.bannerImg {
  margin: 16rpx 20rpx 0;
  border-radius: 20rpx;
  overflow: hidden;
}

.commonVan {
  :deep() {
    .nut-collapse-item {
      margin-bottom: 16rpx;
    }

    .nut-collapse-item__title {
      box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);
      padding: 0 20rpx;

      &::after {
        display: none !important;
      }
    }

    .nut-cell__right-icon {
      display: none;
    }

    .nut-collapse-item,
    .nut-cell--clickable {
      border-radius: 24rpx 24rpx 0 0;
    }
  }

  .ballIcon {
    width: 56rpx;
  }
}

.smallText {
  font-size: 24rpx;
  color: var(--theme-color, #0c186c);
}

.smallText2 {
  font-size: 24rpx;
  color: #999;
  font-weight: normal;
}

.hotArea {
  margin: 16rpx;

  .cardItem {
    background-color: #fff;
    border-radius: 16rpx;
    padding: 14rpx 16rpx;
    margin-right: 20rpx;
    box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);

    .line1 {
      margin-bottom: 10rpx;

      .text1 {
        color: rgb(153, 153, 153);
        font-size: 22rpx;
      }

      .text2 {
        font-size: 24rpx;
        text-align: center;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .text3 {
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

    .line2 {
      text-align: center;

      .mimg {
        height: 60rpx;
        width: auto;
        margin: 0 auto 6rpx;
      }

      .mname {
        font-size: 24rpx;
        line-height: 40rpx;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .mtext1 {
        font-size: 40rpx;
        margin-bottom: 10rpx;
        font-weight: bold;
      }

      .mtext2 {
        font-size: 24rpx;
        color: rgb(153, 153, 153);
      }
    }

    .line3 {
      &.item_mg {
        .oddItem {
          background-color: #b7b7b77a;
          opacity: 0.5;
        }
      }

      .oddItem {
        padding: 0 10rpx;
        box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);
        height: 72rpx;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: bold;
        margin-top: 24rpx;

        .ltext {
          color: var(--theme-color, #0c186c);
          font-size: 24rpx;
        }

        .rtext {
          font-size: 30rpx;
          color: #000;
        }
      }
    }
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

.eCup {
  margin-bottom: 20rpx;
}

.starLine {
  height: 72rpx;
  margin-top: 16rpx;
  align-items: center;
  padding: 0 24rpx;
  font-size: 36rpx;
  font-weight: bold;
  color: #000;

  img {
    width: 40rpx;
    height: 40rpx;
    margin-right: 16rpx;
  }

  .btn {
    background-color: #fff;
    border-radius: 50%;
    color: rgb(102, 102, 102);
    padding: 0;
    height: 64rpx;
    line-height: 64rpx;
    text-align: center;
    width: 64rpx;
  }

  .flex {
    align-items: center;
  }
}

.myTabs {
  display: flex;
  align-items: center;
  height: 92rpx;
  background-color: #fff;
  margin: 16rpx auto;
  padding: 0 20rpx;
  border-radius: 24rpx;

  .tabItem {
    align-items: center;
    justify-content: center;
    color: rgb(102, 102, 102);
    min-width: 144rpx;
    padding: 0 24rpx;
    height: 60rpx;
    font-size: 28rpx;

    .gameImg {
      width: 32rpx;
      height: 32rpx;
      background-size: contain;
      background-position: center;
      margin-right: 8rpx;
    }

    .gameName {
      white-space: nowrap;
    }
  }

  .active {
    color: #fff;
    background-color: var(--theme-color, #0c186c);
    border-radius: 24rpx;
  }
}

.loadingArea {
  background-color: #fff;
  min-height: calc(100vh - 360rpx);
  width: 100%;

  :deep() {
    .nut-skeleton-paragraph {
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
</style>
