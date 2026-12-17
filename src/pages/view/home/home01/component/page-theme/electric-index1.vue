<template>
  <div class="w-[100%] f-col j-s-e over h-[var(--layout-view-h)] p-r" style="overflow:hidden">
    <scroll-view :scroll-y="!isPulling" id="main_scroll_box"
      :style="{ marginTop: `${pullY}px`, height: `calc(var(--layout-view-h) - ${pullY}px)`, transition: isPulling ? 'none' : 'margin-top 0.3s ease, height 0.3s ease' }"
      class="h-[calc(var(--layout-view-h))]">

      <view class="f-s w-[100%] h-[320rpx]">
        <umy-swiper class="over p-[0rpx_26rpx_0]" :position="6" :typ="2" height="320rpx" :refresh="refresh" />
      </view>
      <view class="p-[15rpx_26rpx_0] w-[100%]">
        <sign-card :refresh="refresh" />
      </view>
      <scroll-view scroll-with-animation scroll-x id="page_game" :class="pageGameClass" :style="pageGameStyle"
        class=" f-s w-[100%] px-[26rpx]" :scroll-into-view="'tab-title-' + citys.homeSelval" :show-scrollbar="false">
        <view class="f-row f-a-c h-[100%] ">
          <view v-for="(item, index) in topTabs" :key="item.Code" class="w-[90rpx] f-row mr-[10rpx] box"
            :id="'tab-title-' + item.Code">
            <umy-img class="w-[90rpx] " :src="`@/static/electric_purple/home/${hometabs[item.Code?.toUpperCase()]}.png`"
              v-if="selectCode !== item.Code" />
            <umy-img class="w-[90rpx] "
              :src="`@/static/electric_purple/home/${hometabs[item.Code?.toUpperCase()]}02.png`" v-else />
          </view>
        </view>
      </scroll-view>

      <!-- #ifdef APP-PLUS -->
      <div v-for="(item, index) in renderList" :id="'f_main_' + item.Code" :key="item.Code"
        class="px-[26rpx] pb-[0rpx]">
        <view v-for="data in item.Gamelist" @tap="gameOther(data)" :key="data.GameCode"
          class="p-r  w-[100%] h-[242rpx] mt-[26rpx] ">
          <view
            class="text-[white] p-a bg-[#EF301E] rounded-[5rpx] z-[20] fz-8 px-[6rpx] py-[4rpx] left-[20rpx] top-[20rpx]"
            v-if="data.recommend">{{ $t('推荐') }}
          </view>
          <view class="f-col w-[300rpx] ] p-a py-[20rpx] z-[10] f-a-c mr-[auto] pointer-events-none">
            <umy-img class="h-[52rpx]  " :src="imgSrc(data.LogoImage)" :defaultImg="defaultImage" />
            <view class=" text-home-game-name text-[#000] font-[700]">{{ data.ShowName }}</view>
            <view class="text-home-game-sub text-[#D1BAF1]">{{ '-    ' + (data.GameCode=='OPG'?'PG':data.GameCode=='AG'?'CHOICE':data.GameCode) +'  ' +item.FrontThemeGameCode+ '    -' }}</view>
            <view class="text-home-game-cta-lg  f-row">
              <view class="text-[white]  px-[20rpx]  py-[10rpx] home_btn">
                {{ $t('进入游戏') }}
              </view>
            </view>
          </view>
          <view class="ml-auto w-[100%] p-a top-[0] right-[0] f-row pointer-events-none">
            <umy-img class="h-[242rpx]" :defaultImg="defaultImage"
              :src="data.Image && data.Image.indexOf('/static/') === 0 ? data.Image : imgSrc(data.Image)"
              v-if="data.GameCode != '' && data.Id == undefined" />
            <umy-img class="h-[242rpx]" :defaultImg="defaultImage" :src="data.Image" v-else-if="data.Id != ''" />
            <umy-img class="h-[242rpx]" :defaultImg="defaultImage" :src="data.Image" v-else />
          </view>
          <view v-if="mLot.isLotteryInMaintain(data.GameClass) || data.Mess"
            class="p-a top-[50%] right-[80rpx] z-[30] w-[170rpx] h-[170rpx] rounded-[20rpx] bg-[rgba(0,0,0,0.55)] f-col f-cc pointer-events-none"
            :style="{ transform: 'translateY(-50%) scale(0.8)', transformOrigin: 'center center' }">
            <umy-img class="w-[90rpx] h-[90rpx]" src="/static/home/icon/maintain.png" />
            <view class="text-[#fff] fz-12 mt-[6rpx]">{{ mLot.getMaintainByLotteryCode(data.GameClass)?.Text ||
              data.Mess || $t('正在维护') }}</view>
          </view>
        </view>
      </div>
      <!-- #endif -->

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
import { ref, onMounted, watch, computed } from 'vue';
import { gameCity } from '@/pages/view/home/game';
import signCard from '../sign-card.vue';
import { useConfig, useLotteryData } from '@/store';
import { t } from '@/i18n';
// #ifdef APP-PLUS
import { defaultHomeNav, defaultHomeRenderFallback, defaultHomeSelval, saveHomeNavCache } from './defaultHomeNav';
// #endif
import { goRoute } from '@/utils/route';
import { openOther } from '@/utils/openOther';
import { tdGameList } from '@/api/third';
import { imgSrc } from '@/api/axios';
import defaultImage from '@/static/home/icon/PG.png';
const { citys, getGameHome } = gameCity(false, true);
const mConfig = useConfig();
const mLot = useLotteryData();
const selectCode = ref('SLOT')
const pullY = ref(0)
const pageGameClass = computed(() => {
  return 'h-[98rpx] m-[20rpx_0rpx]';
});

const pageGameStyle = computed(() => {
  return {};
});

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

const refresh = ref(0)
const isPulling = ref(false)
const nowList = ref([] as any)

// 顶部 Tab：仅 APP 模式使用本地默认导航；H5 等其它端仍走接口 nowList
const topTabs = computed(() => {
  // #ifdef APP-PLUS
  return defaultHomeNav
  // #endif
  // #ifndef APP-PLUS
  return nowList.value
  // #endif
})

// 下方游戏卡片：仅 APP 模式接口未返回前用本地 SLOT 兜底渲染
const renderList = computed(() => {
  // #ifdef APP-PLUS
  return nowList.value.length ? nowList.value : defaultHomeRenderFallback
  // #endif
  // #ifndef APP-PLUS
  return nowList.value
  // #endif
})

const mess = ref('');
const showMess = ref(false);

function gameOther(item: any) {
  if (item.GameClass.includes(item.GameCode) || item.IsLottery) {
    if (item.GameClass != '') {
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
        "Id": item.GameId,
        "GameCode": item.Id,
        "ParentCode": item.GameClass,
        "GameName": item.ShowName,
        "PlatformCode": item.GameCode,
        "GameClass": -1
      });
      return
    } else if (item.GameClass == 'SLOT' || item.GameClass == 'FISH' || (item.GameClass == "ESPROTS" && item.GameCode != 'DBDJ') || item.GameClass == 'ARCADE') {
      goRoute('/pages/view/gameDetails', { ShowName: item.ShowName, ParentCode: item.GameClass, Code: item.GameCode });
    } else {
      tdGameList({ Category: item.GameClass, Code: item.GameCode, GameName: '', Page: { Idx: 1, Size: 30 } }).then((x: any) => {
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


const formatNowList = () => {
  if (citys.homeList.filter(x => x.FrontThemeGameCode == 'HOT').length > 0) {
    const temp = []
    const list = [...citys.homeList.filter(x => x.FrontThemeGameCode != 'HOT')]
    temp.push(...JSON.parse(JSON.stringify(list)))
    temp.map((item) => {
      if (item.FrontThemeGameCode == 'LOTTERY') {
        const i = []
        i.push(...citys.homeList.filter(xx => xx.FrontThemeGameCode == 'HOT')[0].Gamelist.filter(x => x.GameClass.includes(x.GameCode) && x.GameClass != '_LOTTERY').map(x => {
          x.recommend = true
          return x
        }))
        if (mConfig.isShowLottery) {
          const temp = item.Gamelist[0]
          temp.ShowName = t('综合彩票')
          temp.GameCode = ''
          temp.Image = '@/static/electric_purple/home/lottery_bg.png'
          i.push(temp)
        }

        item.Gamelist = i
      }
    })
    nowList.value = temp
    if (nowList.value.length == 0) {
      citys.homeSelval = ''
    } else if (citys.homeSelval != "") {
      citys.homeSelval = nowList.value[0].Code
    }
  } else {
    nowList.value = citys.homeList.filter(x => x.FrontThemeGameCode != 'HOT')
  }
  // #ifdef APP-PLUS
  // 接口数据成功格式化后写入缓存，下次冷启动直接作为默认値使用，避免顶部/卡片跳变
  if (nowList.value.length > 0) saveHomeNavCache(nowList.value)
  // #endif
}

onMounted(() => {
  // #ifdef APP-PLUS
  citys.homeSelval = defaultHomeSelval
  // #endif
  // #ifndef APP-PLUS
  citys.homeSelval = 'SLOT'
  // #endif
  getGameHome()
});
watch(() => citys.homeList, () => {
  if (citys.homeList.length == 0) {
    return
  }
  formatNowList()
}, { immediate: true })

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
watch(() => citys.homeSelval, () => {
  const index = nowList.value.findIndex((x) => x.Code == citys.homeSelval);
  if (index == -1) {
    citys.homeSelval = nowList.value[0].Code
  }
})
</script>

<style lang="scss" scoped>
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
}

.orange .text-\[\#000\] {
  color: #333333 !important;
}
</style>
