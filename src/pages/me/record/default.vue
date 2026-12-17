<script setup lang="ts">
import { onMounted, ref, reactive, computed, watch } from 'vue';
import { useConfig, useUser } from '@/store';
// import MatchResult from '@/components/Sport/MatchResult.vue';
// import GameRecord from '@/components/Sport/GameRecord.vue';
import { type IOrderData, cashOutBet, price } from '@/api/fb';
// import { orderTypeName } from '@/utils/sportTypeName';
// import { LanguageTypeJSON } from '@/enum/language';
import { t } from '@/i18n';
// import { showConfirmDialog, showToast, useCurrentLang } from 'vant';
import dayjs from 'dayjs';
import { tdGameOrder, gameList } from '@/api/third';
import gameTotal from './gameTotal.vue';
import recordTotal from './recordTotal.vue';
import GameDom from './game.vue';
import RecordDom from './record.vue';
import SportDom from './sport.vue';

// import { tdGameOrder } from '@/api/third';
const GameRef = ref();
const tabIndex = ref(2);
// 類型tab
const mConfig = useConfig();
const sportId = ref(1);
const typeList = computed(() => {
  const re = [
    {
      name: '<t=游戏记录',
      value: 2,
      tab: 'game'
    },
    {
      name: '<t=体育记录',
      value: 1,
      tab: 'sport'
    },
    {
      name: '<t=赛果',
      value: 3,
      tab: 'result'
    }
  ];
  if (!mConfig.isFb) {
    re.splice(1, 2);
  }
  return re;
});
const statusList = [
  {
    name: '<t=全部',
    value: 0
  },
  {
    name: '<t=未结',
    value: 1
  },
  {
    name: '<t=已结',
    value: 2
  },
  {
    name: '<t=取消',
    value: 3
  }
];

const mUser = useUser();
const date = ref([new Date(), new Date()]);
const mainTab = reactive({
  game: [] as OGameRowData[]
});

const mTotal = reactive({ Idx: 1, Total: 0 });

const gameTab = reactive<{ [k in string]: { tabVal: number; cTabVal: number } }>({
  game: { tabVal: 0, cTabVal: 0 },
  sport: { tabVal: 0, cTabVal: 0 },
  result: { tabVal: 0, cTabVal: 0 }
});
onMounted(() => {
  gameList().then((res) => {
    if (res?.status?.Code === 'ES_1000') {
      mainTab.game = res.data?.Rows || [];
      QueryList();
    }
  });
});

const gameTabs = computed(() => {
  switch (tabIndex.value) {
    case 1:
      return {
        tabs: statusList.map((item) => ({
          ...item,
          Code: item.value,
          ShowName: t(item.name)
        })),
        cTabs: []
      };
    case 2:
      return {
        tabs: mainTab.game,
        cTabs: mainTab.game[gameTab.game.tabVal]?.PlatList || []
      };
    case 3:
      return {
        tabs: [],
        cTabs: []
      };
    default:
      return {
        tabs: [],
        cTabs: []
      };
  }
});
const tabItem = computed(() => {
  return typeList.value.find((item) => item.value === tabIndex.value)!.tab;
});

const orderRecord = reactive({
  game: { Page: { Idx: 0, Size: 20 }, list: [] as IOrderData[] },
  sport: [] as IOrderData[],
  result: [] as IOrderData[]
});

async function OrderList() {
  if (tabItem.value === 'game') {
    GameRef.value?.getData();
    // && (TotalOrder.value = GameRef.value.TotalOrder);
    // getGameOrder();
  } else if (tabItem.value === 'sport') {
    mTotal.Idx++;
    if (mTotal.Idx * 20 > mTotal.Total) {
      mTotal.Idx = 1;
    }
    console.log('sport', mTotal.Idx, mTotal.Total);
    // getSportOrder();
  } else if (tabItem.value === 'result') {
    // 获取赛果
  }
}
let inter: any;
function QueryList() {
  if (inter) {
    clearInterval(inter);
  }
  inter = setTimeout(() => {
    mTotal.Idx = 1;
    mTotal.Total = 0;
    OrderList();
  }, 800);
}
watch(
  () => [date.value, gameTab[tabItem.value].tabVal, gameTab[tabItem.value].cTabVal],
  () => {
    QueryList();
  }
);
</script>

<template>
  <div class="common-content f-col h-[100%]" style="--nut-button-border-width: 1px">
    <!-- <div class="flex-1 bg-[#fff]"> -->
    <div class="f-row j-s-e p-[10rpx_20rpx] bg-[#fff] f-s h-[72rpx]">
      <div class="flex-1 px-[4rpx]" v-for="(item, index) in typeList" :key="index">
        <nut-button @tap="tabIndex = item.value" block style="--nut-button-default-height: 56rpx" :plain="tabIndex != item.value" type="primary">
          <span class="text-n">{{ $t(item.name) }}</span>
        </nut-button>
      </div>
    </div>
    <scroll-view
      scroll-x
      :show-scrollbar="false"
      v-if="gameTabs.tabs.length"
      scroll-with-animation
      :scroll-into-view="'game_tab_' + gameTabs.tabs[Math.max(0, gameTab[tabItem].tabVal - 1)].Code"
      class="w-[100%] bg-[#fff] p-[0rpx_20rpx] f-s h-[72rpx]"
    >
      <div class="f-row bg-[#fff] h-[100%] f-a-c">
        <div class="px-[4rpx] flex-1" :id="'game_tab_' + item.Code" v-for="(item, index) in gameTabs.tabs" :key="item.Code">
          <nut-button
            @tap="(gameTab[tabItem].tabVal = index), (gameTab[tabItem].cTabVal = 0)"
            :plain="gameTab[tabItem].tabVal != index"
            block
            style="--nut-button-default-height: 56rpx"
            type="primary"
          >
            <span class="text-n">{{ $t(item.ShowName) }}</span>
          </nut-button>
        </div>
      </div>
    </scroll-view>
    <scroll-view
      scroll-x
      :show-scrollbar="false"
      v-if="gameTabs.cTabs.length"
      :key="'gametab_' + gameTabs.tabs[gameTab[tabItem].tabVal].Code"
      scroll-with-animation
      :scroll-into-view="'game_ctab001_' + gameTabs.cTabs[Math.max(0, gameTab[tabItem].cTabVal - 1)]?.Code"
      class="w-[100%] bg-[#fff] p-[0rpx_20rpx] f-s h-[72rpx]"
    >
      <div class="f-row bg-[#fff] h-[100%] f-a-c">
        <div class="px-[4rpx] flex-1" v-for="(item, index) in gameTabs.cTabs" :id="'game_ctab001_' + item.Code" :key="index">
          <nut-button
            @tap="gameTab[tabItem].cTabVal = index"
            block
            :plain="gameTab[tabItem].cTabVal != index"
            style="--nut-button-default-height: 56rpx"
            type="primary"
          >
            <span class="text-n">{{ $t(item.ShowName) }}</span>
          </nut-button>
        </div>
      </div>
    </scroll-view>
    <umy-date v-model="date" v-if="tabIndex != 3" />
    <record-total v-if="tabIndex == 3" v-model="sportId" />
    <game-total :TotalOrder="GameRef?.TotalOrder" v-if="tabIndex == 2" />
    <!-- </div> -->
    <div class="f-g p-r">
      <scroll-view scroll-y class="h-[100%] p-a w-[100%]">
        <div class="">
          <game-dom
            v-if="tabIndex == 2"
            ref="GameRef"
            :PlatformGame="(gameTabs.tabs[gameTab[tabItem].tabVal]?.Code || '') + ''"
            :PlatformCode="(gameTabs.cTabs[gameTab[tabItem].cTabVal]?.Code || '') + ''"
            :date="date"
          />
          <RecordDom v-if="tabIndex == 3" :sportId="sportId" />
          <SportDom v-if="tabIndex == 1" :State="gameTabs.tabs[gameTab[tabItem].tabVal]?.Code || ''" :date="date" />
        </div>
      </scroll-view>
    </div>
    <!-- 记录 -->
  </div>
</template>

<style lang="scss" scoped></style>
