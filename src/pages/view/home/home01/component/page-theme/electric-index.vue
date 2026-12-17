<template>
  <div class="w-[100%] f-col j-s-e over h-[100%] p-r" style="overflow: hidden">
    <!-- -->
    <view
      class="p-a left-0 w-[100%] f-row f-cc z-10"
      :style="{ height: '80px', top: `${pullY - 80}px`, transition: isPulling ? 'none' : 'top 0.3s ease' }"
    >
    </view>
    <scroll-view
      :scroll-y="!isPulling"
      :scroll-top="sTop.animeValue"
      id="main_scroll_box"
      class="h-[calc(var(--layout-view-h))]"
      @scroll="scrollFun"
      :style="{
        marginTop: `${pullY}px`,
        height: `calc(var(--layout-view-h) - ${pullY}px)`,
        transition: isPulling ? 'none' : 'margin-top 0.3s ease, height 0.3s ease'
      }"
      @touchstart="pullStart"
      @touchmove="pullMove"
      @touchend="pullEnd"
    >
      <view class="f-s w-[100%] h-[320rpx]">
        <umy-swiper class="over p-[0rpx_26rpx_0]" :position="6" :typ="2" height="320rpx" :refresh="refresh" />
      </view>
      <view class="p-[15rpx_26rpx_0] w-[100%]">
        <sign-card :refresh="refresh" />
      </view>
      <view class="h-[98rpx] m-[20rpx_0rpx]" v-if="isPageGameSticky" />
      <scroll-view
        scroll-with-animation
        scroll-x
        id="page_game"
        class="f-s w-[100%] px-[26rpx]"
        :class="pageGameClass"
        :style="pageGameStyle"
        :scroll-into-view="'tab-title-' + citys.homeSelval"
        :show-scrollbar="false"
      >
        <view class="f-row f-a-c h-[100%]">
          <view
            v-for="(item, index) in topTabs"
            :key="item.Code"
            class="w-[90rpx] f-row mr-[10rpx] box"
            :id="'tab-title-' + item.Code"
            @tap="goItem(item.Code)"
          >
            <umy-img
              class="w-[90rpx]"
              :src="`@/static/electric_purple/home/${hometabs[item.Code?.toUpperCase()]}.png`"
              v-if="citys.homeSelval !== item.Code"
            />
            <umy-img class="w-[90rpx]" :src="`@/static/electric_purple/home/${hometabs[item.Code?.toUpperCase()]}02.png`" v-else />
          </view>
        </view>
      </scroll-view>

      <!-- 无本地缓存且接口尚未返回时的骨架占位：只铺在卡片区域内，
           悬浮球（nut-drag）、精彩活动浮标、底部导航都不在这个容器里，不受影响 -->
      <!-- <view v-if="renderList.length === 0" class="px-[26rpx]">
        <view v-for="n in 4" :key="'home-sk-' + n" class="home-skeleton h-[242rpx]" />
      </view> -->

      <div v-for="(item, index) in renderList" :id="'f_main_' + item.Code" :key="item.Code" class="px-[26rpx] pb-[0rpx]">
        <view v-for="data in item.Gamelist" @tap="gameOther(data)" :key="data.GameCode" class="p-r w-[100%] h-[242rpx] mt-[26rpx]">
          <view class="text-[white] p-a bg-[#EF301E] rounded-[5rpx] z-[20] fz-8 px-[6rpx] py-[4rpx] left-[20rpx] top-[20rpx]" v-if="data.recommend"
            >{{ $t('推荐') }}
          </view>
          <view class="f-col w-[300rpx] ] p-a py-[20rpx] z-[10] f-a-c mr-[auto] pointer-events-none">
            <umy-img class="h-[52rpx]" :src="imgSrc(data.LogoImage)" :defaultImg="defaultImage" :lazyLoad="true" :cache="!isFallbackData" />
            <view class="text-home-game-name text-[#000] font-[700]">{{ data.ShowName }}</view>
            <view class="text-home-game-sub text-[#D1BAF1]">{{
              '- ' + (data.GameCode == 'OPG' ? 'PG' : data.GameCode == 'AG' ? 'CHOICE' : data.GameCode) + ' ' + item.FrontThemeGameCode + ' -'
            }}</view>
            <view class="text-home-game-cta-sm home-btn-wrap f-row">
              <view class="text-[white] px-[20rpx] pt-[7rpx] pb-[9rpx] home_btn">
                {{ $t('进入游戏') }}
              </view>
            </view>
          </view>
          <view class="ml-auto w-[100%] p-a top-[0] right-[0] f-row pointer-events-none">
            <umy-img
              class="h-[242rpx]"
              :defaultImg="defaultImage"
              :lazyLoad="true"
              :placeholder="true"
              :webp="true"
              :cache="!isFallbackData"
              :src="data.Image && data.Image.indexOf('/static/') === 0 ? data.Image : imgSrc(data.Image)"
              v-if="data.GameCode != '' && data.Id == undefined"
            />
            <umy-img
              class="h-[242rpx]"
              :defaultImg="defaultImage"
              :src="data.Image"
              :lazyLoad="true"
              :placeholder="true"
              :webp="true"
              :cache="!isFallbackData"
              v-else-if="data.Id != ''"
            />
            <umy-img class="h-[242rpx]" :defaultImg="defaultImage" :src="data.Image" :lazyLoad="true" :placeholder="true" :webp="true" :cache="!isFallbackData" v-else />
          </view>
          <view
            v-if="mLot.isLotteryInMaintain(data.GameClass) || data.Mess"
            class="p-a top-[50%] right-[80rpx] z-[30] w-[170rpx] h-[170rpx] rounded-[20rpx] bg-[rgba(0,0,0,0.55)] f-col f-cc pointer-events-none"
            :style="{ transform: 'translateY(-50%) scale(0.8)', transformOrigin: 'center center' }"
          >
            <umy-img class="w-[90rpx] h-[90rpx]" src="/static/home/icon/maintain.png" />
          </view>
        </view>
      </div>
      <!-- <nut-icon name="top"></nut-icon> -->
    </scroll-view>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { CreateScroll } from '@/utils/scroll';
import gsap from 'gsap';

export default defineComponent({
  name: 'page-game'
});
</script>

<script setup lang="ts">
import { ref, computed, onMounted, reactive, watch, nextTick, getCurrentInstance } from 'vue';
import { gameCity } from '@/pages/view/home/game';
import { goRoute } from '@/utils/route';
import defaultImage from '@/static/home/icon/PG.png';
import signCard from '../sign-card.vue';
import { balanceRecycle, tdGameList } from '@/api/third';
import { openOther } from '@/utils/openOther';
import { useConfig, useUser, useLotteryData } from '@/store';
import { t } from '@/i18n';
import { imgSrc } from '@/api/axios';
// #ifdef APP-PLUS
import { defaultHomeNav, defaultHomeRenderFallback, defaultHomeSelval, saveHomeNavCache } from './defaultHomeNav';
// #endif
const { citys, getGameHome, refreshGameHome } = gameCity(false, true);
const mConfig = useConfig();
const mUser = useUser();
const mLot = useLotteryData();
const instance = getCurrentInstance();
const gap = uni.upx2px(20);
const itemTopSpacing = uni.upx2px(26);
// 样式改版(tab条高度/结构变化/坐标算法变化)时递增此版本号，使旧 homeState 缓存中的 itemPos/height 失效，强制重新测量
// v5：首页改为"缓存先上屏 + 图片懒加载"，DOM 时序与此前不同，旧坐标一律作废
const HOME_STATE_VER = 5;
// homeState 缓存有效期：超过就整份丢弃（结构可能已经变了），避免拿很久以前的数据上屏
const HOME_STATE_TTL = 24 * 60 * 60 * 1000;

const hometabs = {
  HOT: 'hot',
  FISH: 'by',
  SLOT: 'dz',
  RACE: 'sm',
  CHESS: 'qp',
  ESPROTS: 'dj',
  ARCADE: 'dj',
  LOTTERY: 'cp',
  SPORT: 'ty',
  LIVE: 'zr'
};

type LayoutRect = {
  top: number;
  height: number;
};

type ItemPosition = {
  code: string;
  top: number;
  height: number;
};

mConfig.ElectricNavName = '<t=大厅';
const homeState = ref({} as any);
const sTop = reactive({
  scrollTop: 0,
  scrollHeight: 0,
  height: 0,
  // #page_game 在滚动内容坐标系下的原始(未吸顶时)顶部位置，测量前设为极大值，避免测量完成前被误判为已吸顶
  pageGameDocTop: Number.MAX_SAFE_INTEGER,
  barHeight: 0,
  animeValue: 0,
  itemsPos: [] as ItemPosition[]
});

// 是否已到达吸顶临界点：与 bar 在滚动内容坐标系下的原始位置(pageGameDocTop)直接比较，到点即吸附、无延迟
const isPageGameInline = computed(() => sTop.scrollTop < sTop.pageGameDocTop);

const isPageGameSticky = computed(() => !isPageGameInline.value);

const pageGameClass = computed(() => {
  if (isPageGameInline.value) {
    return 'h-[98rpx] m-[20rpx_0rpx]';
  }
  return `bg-[#f4f6fa] ${mConfig.isNavName === 'CUSTOMHOME' ? 'p-f z-[100]' : ''} pb-[20rpx] pt-[20rpx]`;
});

const pageGameStyle = computed(() => {
  if (!isPageGameSticky.value || mConfig.isNavName !== 'CUSTOMHOME') {
    return {};
  }
  // 吸顶 top 直接用布局 CSS 变量(状态栏+导航头高度，与 --layout-view-h 同源)，避免 JS 测量像素值在不同机型上的误差
  return {
    top: 'var(--layout-offset-head)',
    left: '0px'
  };
});

async function goItem(item: any) {
  // if (isPageGameSticky.value) {
  //   const targetRect = await getRect('#f_main_' + item);
  //   const pageGameRect = await getRect('#page_game');
  //   if (targetRect && pageGameRect) {
  //     const currentScrollTop = Number(sTop.scrollTop || sTop.animeValue || 0);
  //     const targetTop = Math.max(
  //       0,
  //       Math.round(currentScrollTop + targetRect.top + itemTopSpacing - (pageGameRect.top + pageGameRect.height))
  //     );
  //     console.log(1231231232222, targetRect, pageGameRect, targetTop)
  //     endScroll(targetTop, item);
  //     return;
  //   }
  // }

  // 拿不到该分类的锚点，说明首屏测量还没完成、或列表刚被新数据替换。
  // 这时现场补测一次，保证点击始终有效（原实现是直接 no-op，表现成"点了没反应"）。
  if (!sTop.itemsPos.find((x: any) => x.code == item)) {
    await heightBox(true);
  }
  const target = sTop.itemsPos.find((x: any) => x.code == item);
  if (target) {
    endScroll(Math.max(0, target.top - sTop.barHeight - itemTopSpacing), item);
  }
}

function getRect(selector: string): Promise<LayoutRect | null> {
  return new Promise((resolve) => {
    // #ifdef H5
    const id = selector.startsWith('#') ? selector.slice(1) : selector;
    const el = document.getElementById(id);
    if (el) {
      resolve(el.getBoundingClientRect());
    } else {
      resolve(null);
    }
    // #endif
    // #ifndef H5
    const query = instance ? uni.createSelectorQuery().in(instance) : uni.createSelectorQuery();
    query
      .select(selector)
      .boundingClientRect((rect: any) => {
        const targetRect = Array.isArray(rect) ? rect[0] : rect;
        if (targetRect?.top == undefined || targetRect?.height == undefined) {
          resolve(null);
          return;
        }
        resolve({
          top: Number(targetRect.top),
          height: Number(targetRect.height)
        });
      })
      .exec();
    // #endif
  });
}

// 实测 #page_game 在滚动内容坐标系下的原始顶部位置及自身高度，作为吸顶判定与 tab 高亮阈值的唯一依据
async function updateStickyMetrics() {
  const mainRect = await getRect('#main_scroll_box');
  const pageGameRect = await getRect('#page_game');
  if (!mainRect || !pageGameRect) return;

  const currentScrollTop = Number(sTop.scrollTop || sTop.animeValue || 0);
  sTop.pageGameDocTop = Math.max(0, Math.round(Number(pageGameRect.top) - Number(mainRect.top) + currentScrollTop));
  sTop.barHeight = Math.round(Number(pageGameRect.height) || 0) + itemTopSpacing;
}

async function heightBox(force = false) {
  await updateStickyMetrics();

  if (!force && sTop.height) return;
  if (force) {
    sTop.height = 0;
    sTop.itemsPos = [];
  }

  // 1. 获取主容器高度
  const mainRect = await getRect('#main_scroll_box');
  const mainTop = Number(mainRect?.top || 0);
  const currentScrollTop = Number(sTop.scrollTop || sTop.animeValue || 0);

  // 2. 依次获取每一项的位置（顺序可控），与 pageGameDocTop 使用同一坐标系(相对滚动内容顶部)
  for (const item of nowList.value) {
    const rect = await getRect('#f_main_' + item.Code);
    if (!rect) continue;
    if (!sTop.itemsPos.find((x) => x.code === item.Code)) {
      sTop.itemsPos.push({
        code: item.Code,
        top: Math.max(0, Math.round(rect.top + currentScrollTop - mainTop)),
        height: rect.height
      });
    }
  }
  // 测量是逐个 await 的，期间 nowList 若被新数据替换（缓存上屏 → 网络数据）会漏测分类。
  // 半成品坐标会让 tab 点击找不到锚点、或滚到上一次列表的位置，所以只有"全部测到"才算完成。
  const complete = nowList.value.length > 0 && sTop.itemsPos.length >= nowList.value.length;
  if (complete) {
    sTop.height = mainRect?.height || 0;
    measuredCodesKey = nowList.value.map((x: any) => x.Code).join('|');
    remeasureTries = 0;
  } else if (!remeasurePending && remeasureTries < REMEASURE_MAX_TRIES) {
    // 没测全：稍后补测，但有次数上限，防止一直取不到 DOM 时变成死循环
    remeasureTries++;
    remeasurePending = true;
    setTimeout(() => {
      remeasurePending = false;
      heightBox(true);
    }, 300);
  }
  homeState.value.itemPos = sTop.itemsPos;
  homeState.value.height = sTop.height;
  homeState.value.ver = HOME_STATE_VER;
  homeState.value.savedAt = Date.now();
  uni.setStorageSync('homeState', homeState.value);
}

let animeValue = false;
let refreshValue = false;
// 已测量锚点对应的分类序列，用来判断列表是否变了、需要重测
let measuredCodesKey = '';
// 防止补测逻辑反复排队
let remeasurePending = false;
// 补测次数上限：避免某种原因一直测不到时变成每 300ms 一次的死循环
let remeasureTries = 0;
const REMEASURE_MAX_TRIES = 3;

function endScroll(top: number, code: string) {
  const ts = gsap.timeline();
  refreshValue = false;
  animeValue = true;
  ts.to(sTop, {
    animeValue: top,
    duration: 0.1
  }).call(() => {
    ts.kill();
    citys.homeSelval = code;
    setTimeout(() => {
      animeValue = false;
    }, 500);
  });
}

let interTime: any;

async function scrollFun(e: any) {
  if (refreshValue) return;
  const { scrollTop, scrollHeight, clientHeight } = e.detail;
  sTop.scrollTop = scrollTop;
  // 动画中
  if (animeValue) return;
  sTop.scrollHeight = e.detail.scrollHeight;
  interTime && clearTimeout(interTime);
  interTime = setTimeout(() => {
    sTop.animeValue = e.detail.scrollTop;
  }, 100);
  if (animeValue) return;
  let code = '';
  for (let i = 0; i < sTop.itemsPos.length; i++) {
    let item = sTop.itemsPos[i];
    if (scrollTop >= item.top - sTop.barHeight - itemTopSpacing - gap) {
      if (scrollTop + sTop.height >= scrollHeight - gap) {
        code = sTop.itemsPos[sTop.itemsPos.length - 1].code;
      } else {
        code = item.code;
      }
    } else {
      break;
    }
  }
  // 这里原先每个 scroll 事件都会执行一次 uni.setStorageSync('homeState', homeState.value)，
  // 而 homeState 里带着整个首页 list(Gamelist+图片地址) 和 itemPos，等于每滚一帧就同步
  // JSON.stringify 几十 KB 再写 localStorage，是首页滚动掉帧的主因。
  // 而且 top / code 复原后并没有任何地方回读（onMounted 只读 list/itemPos/height/ver），
  // 所以这里只保留内存态；持久化统一交给 heightBox() / doRefresh() 在数据变更时完成。
  homeState.value.code = code;
  homeState.value.top = scrollTop;
  homeState.value.ver = HOME_STATE_VER;
  citys.homeSelval = code;
}

function gameOther(item: OGameRowDataHomeList) {
  if (item.GameClass.includes(item.GameCode) || item.IsLottery) {
    console.log(item);
    if (item.GameClass != '' || item.Mess != '') {
      if (item.Mess != '') {
        uni.showToast({ icon: 'none', title: item.Mess });
        return;
      }
      // 维护中拦截
      const m = mLot.getMaintainByLotteryCode(item.GameClass);
      if (m) {
        uni.showToast({ icon: 'none', title: m.Text || t('维护中') });
        return;
      }
      goRoute('/pages/lottery/oddbet', { LotteryCode: item.GameClass, TypCode: item.GameCode });
      return;
    }
    goRoute('/pages/view/lottery', { ShowName: t('彩票'), Select: item.GameCode });
  } else if (item.GameCode == 'FB') {
    goRoute({
      url: '/pages/sport/index',
      query: {
        sportId: 1
      }
    });
  } else if (item.Mess != '') {
    uni.showToast({ icon: 'none', title: item.Mess });
  } else {
    if (item.GameId != 0) {
      openOther({
        Id: item.GameId,
        GameCode: item.Id,
        ParentCode: item.GameClass,
        GameName: item.ShowName,
        PlatformCode: item.GameCode,
        GameClass: -1
      });
      return;
    } else if (
      item.GameClass == 'SLOT' ||
      item.GameClass == 'FISH' ||
      (item.GameClass == 'ESPROTS' && item.GameCode != 'DBDJ') ||
      item.GameClass == 'ARCADE'
    ) {
      goRoute('/pages/view/gameDetails', { ShowName: item.ShowName, ParentCode: item.GameClass, Code: item.GameCode });
    } else {
      tdGameList({ Category: item.GameClass, Code: item.GameCode, GameName: '', Page: { Idx: 1, Size: 30 } }).then((x) => {
        if (x?.status?.Code == 'ES_1000') {
          if ((x.data?.Rows || []).length > 0) {
            const data = (x.data?.Rows || [])[0];
            if (item.GameClass == 'LIVE' && item.GameCode == 'MG') {
              data.Hall = false;
            } else {
              data.Hall = true;
            }
            data.ParentCode = item.GameClass;
            openOther(data);
            return;
          }
        }
        goRoute('/pages/view/gameDetails', { ShowName: item.ShowName, ParentCode: item.GameClass, Code: item.GameCode });
      });
    }
  }
}

const isRefreshing = ref(false);
const refresh = ref(0);
const isPulling = ref(false);
const pullY = ref(0);
const maxPull = 80;
const pullThreshold = 60;
let pullStartY = 0;
let pullStartScrollTop = 0;

function pullStart(e: any) {
  pullStartY = e.touches[0].clientY;
  pullStartScrollTop = sTop.scrollTop;
}

function pullMove(e: any) {
  if (isRefreshing.value) return;
  const deltaY = e.touches[0].clientY - pullStartY;
  if (pullStartScrollTop <= 0 && deltaY > 0) {
    isPulling.value = true;
    pullY.value = Math.min(Math.round(deltaY * 0.5), maxPull);
  } else if (isPulling.value) {
    pullY.value = Math.max(0, Math.min(Math.round(deltaY * 0.5), maxPull));
    if (pullY.value <= 0) isPulling.value = false;
  }
}

function pullEnd() {
  if (!isPulling.value) return;
  isPulling.value = false;
  if (pullY.value >= pullThreshold) {
    pullY.value = pullThreshold;
    doRefresh();
  } else {
    pullY.value = 0;
  }
}

function doRefresh() {
  uni.showLoading();
  if (mUser.isLogin) {
    balanceRecycle().then(() => {
      mUser.apiWallet();
    });
  }
  isRefreshing.value = true;
  refresh.value++;
  // sTop.height = 0
  // sTop.itemsPos = []
  // sTop.scrollTop = 0
  // sTop.animeValue = 0
  // homeState.value = { top: 0, code: '' }
  // uni.setStorageSync('homeState', homeState.value)
  refreshGameHome();
}

const nowList = ref([] as any);

// 顶部 Tab：仅 APP 模式在接口数据返回前用本地默认导航兜底，返回后仍使用 nowList；H5 等其它端不兜底
const topTabs = computed(() => {
  // #ifdef APP-PLUS
  return nowList.value.length ? nowList.value : defaultHomeNav;
  // #endif
  // #ifndef APP-PLUS
  return nowList.value;
  // #endif
});

// 下方游戏卡片：仅 APP 模式接口未返回前用本地 SLOT 兜底渲染
const renderList = computed(() => {
  // #ifdef APP-PLUS
  return nowList.value.length ? nowList.value : defaultHomeRenderFallback;
  // #endif
  // #ifndef APP-PLUS
  return nowList.value;
  // #endif
});

// 当前渲染的是否是「接口数据还没回来时的本地兜底数据」。
// 兜底阶段的卡片图（尤其是图标：defaultHomeNav 里 LogoImage 是相对路径，经 imgSrc() 会变成远程 URL）
// 不能写进图片缓存，否则会把默认图当成接口图存下来 —— 等接口数据到了再存。
const isFallbackData = computed(() => {
  // #ifdef APP-PLUS
  return nowList.value.length === 0;
  // #endif
  // #ifndef APP-PLUS
  return false;
  // #endif
});

const formatNowList = () => {
  if (citys.homeList.filter((x) => x.FrontThemeGameCode == 'HOT').length > 0) {
    const temp = [];
    const list = [...citys.homeList.filter((x) => x.FrontThemeGameCode != 'HOT')];
    temp.push(...JSON.parse(JSON.stringify(list)));
    temp.map((item) => {
      if (item.FrontThemeGameCode == 'LOTTERY') {
        const i = [];
        i.push(
          ...citys.homeList
            .filter((xx) => xx.FrontThemeGameCode == 'HOT')[0]
            .Gamelist.filter((x) => x.GameClass.includes(x.GameCode) && x.GameClass != '_LOTTERY')
            .map((x) => {
              x.recommend = true;
              return x;
            })
        );
        if (mConfig.isShowLottery) {
          const temp = item.Gamelist[0];
          temp.ShowName = t('综合彩票');
          temp.GameCode = '';
          temp.Image = '@/static/electric_purple/home/lottery_bg.png';
          i.push(temp);
        }

        item.Gamelist = i;
      }
    });
    nowList.value = temp;
    if (nowList.value.length == 0) {
      citys.homeSelval = '';
    } else if (citys.homeSelval != '') {
      citys.homeSelval = nowList.value[0].Code;
    }
  } else {
    nowList.value = citys.homeList.filter((x) => x.FrontThemeGameCode != 'HOT');
  }
  // #ifdef APP-PLUS
  // 接口数据成功格式化后写入缓存，下次冷启动直接作为默认値使用，避免顶部/卡片跳变
  if (nowList.value.length > 0) saveHomeNavCache(nowList.value);
  // #endif
};

onMounted(() => {
  homeState.value = uni.getStorageSync('homeState') || ({ top: 0, code: '' } as any);
  // 缓存超过有效期就整份丢弃：结构可能已改，拿去上屏会显示过期的分类
  if (homeState.value.savedAt && Date.now() - homeState.value.savedAt > HOME_STATE_TTL) {
    homeState.value = { top: 0, code: '' } as any;
    uni.removeStorageSync('homeState');
  }
  if (nowList.value.length == 0) {
    if (homeState.value.list != undefined) {
      nowList.value = homeState.value.list;
      // 样式改版后旧缓存的 itemPos/height 不再可信，版本不一致时丢弃，强制走 heightBox(true) 重新测量
      if (homeState.value.ver === HOME_STATE_VER) {
        sTop.itemsPos = homeState.value.itemPos || [];
        sTop.height = homeState.value.height || 0;
      } else {
        sTop.itemsPos = [];
        sTop.height = 0;
      }
      // itemsPos 命中缓存后仍需实测 pageGameDocTop/barHeight，因为该值不随 homeState 缓存(纯运行时测量结果)
    }
  }
});
onMounted(() => {
  // #ifdef APP-PLUS
  if (!citys.homeSelval) {
    citys.homeSelval = defaultHomeSelval;
  }
  // #endif
  getGameHome();
});
watch(
  () => citys.homeList,
  () => {
    if (citys.homeList.length == 0) {
      return;
    }
    formatNowList();
    nextTick(() => {
      setTimeout(() => {
        const codesKey = nowList.value.map((x: any) => x.Code).join('|');
        // 分类序列变了就必须重测锚点：homeList 现在会先由本地缓存赋值、再被网络数据替换，
        // 若仍然只在 sTop.height == 0 时测量，第二次（网络）的列表就永远没有锚点坐标，
        // 表现为点 tab 不滚动或滚到错误位置。
        if (sTop.height == 0 || codesKey !== measuredCodesKey) {
          heightBox(true);
        } else {
          // 缓存版本命中、跳过了完整测量时，仍需实测一次 pageGameDocTop/barHeight，供 sticky 吸顶判定与 tab 高亮使用
          updateStickyMetrics();
        }
        uni.hideLoading();
        if (isRefreshing.value) {
          homeState.value.list = nowList.value;
          homeState.value.ver = HOME_STATE_VER;
          homeState.value.savedAt = Date.now();
          uni.setStorageSync('homeState', homeState.value);
          isRefreshing.value = false;
          pullY.value = 0;
        }
      }, 1000);
    });
  },
  { immediate: true }
);

const { onTouchStart, onTouchMove, onTouchEnd, onScroll } = CreateScroll(10, '.scrollBOX', (typ) => {
  const mIndex = nowList.value.findIndex((x) => x.Code == citys.homeSelval);
  if (typ == 'last') {
    if (mIndex > 0) {
      citys.homeSelval = nowList.value[mIndex - 1].Code;
    }
  } else {
    if (mIndex < nowList.value.length) {
      citys.homeSelval = nowList.value[mIndex + 1].Code;
    }
  }
});
watch(
  () => citys.homeSelval,
  () => {
    const index = nowList.value.findIndex((x) => x.Code == citys.homeSelval);
    if (index == -1) {
      citys.homeSelval = nowList.value[0].Code;
    }
  }
);
</script>

<style lang="scss" scoped>
/* 无缓存时的卡片骨架：尺寸与真实卡片一致（h-[242rpx] + mt-[26rpx]），避免数据到达后高度跳动。
   底色用 #F8F8F7（可通过 --umy-skeleton-bg 覆盖），扫光高光取同色系的更亮一档 */
.home-skeleton {
  margin-top: 26rpx;
  border-radius: 20rpx;
  --umy-skeleton-bg: #f8f8f7;
  background: linear-gradient(90deg, var(--umy-skeleton-bg) 25%, #ffffff 37%, var(--umy-skeleton-bg) 63%);
  background-size: 400% 100%;
  animation: home-skeleton-shine 1.4s ease infinite;
}

@keyframes home-skeleton-shine {
  0% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0 50%;
  }
}

.no-over.overlay {
  position: relative;

  &::before {
    content: '';
    width: 100%;
    position: absolute;
    height: 24rpx;
    right: 0;
    top: 0rpx;
    background: #eeeeee !important;
    z-index: 9;
  }
}

.imgBg {
  border-radius: 20rpx;
  border: solid 1rpx #fceacd;
  background-image: linear-gradient(121deg, rgba(255, 255, 255, 0.95) 30%, rgba(255, 228, 187, 0.55) 98%);
}

.scrollBOX {
  overscroll-behavior: none;
  /* 关键代码 */
  -webkit-overflow-scrolling: auto;
}

.uni-scroll-view {
  scroll-margin-top: 0;
  /* 距顶部预留 160rpx */
}

.home_btn {
  background: url(@/static/electric_purple/home_btn.png);
  background-size: 100% 100%;
}

.orange .home_btn {
  background-image: url(@/static/orange/home_btn.png);
  padding-top: 0 !important;
  color: #fffdfd !important;
}

.orange .text-\[\#D1BAF1\] {
  color: #bfbfbf !important;
}

.orange .home-btn-wrap {
  font-size: 24rpx !important;
}

.orange .text-\[\#000\] {
  color: #333333 !important;
}
</style>
