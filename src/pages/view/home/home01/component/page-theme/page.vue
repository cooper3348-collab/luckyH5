<template>
  <div class="p-[0rpx_20rpx_0] h-[100%] w-[100%] f-row j-s-e">
    <view class="p-r w-[132rpx] f-col f-s h-[100%] over">
      <view class="w-[100%] h-[24rpx] p-a inset-[0_0_0_0] f-s bg-[#eee]"
        :class="{ 'z-2': citys.homeSelval != citys.homeList?.[0]?.Code }"></view>
      <view class="w-[100%] h-[100%] p-a z-1">
        <scroll-view class="w-[100%] h-[100%] z-5" scroll-y :scroll-top="scroTop" scroll-with-animation
          :show-scrollbar="false">
          <div class="title-list f-col">
            <view v-for="item in citys.homeList" :key="item.Code" :id="'tab-title-' + item.Code"
              class="title-item w-[130rpx] fz-12 h-[98rpx] rounded-[12rpx] mb-[12rpx]" :class="[
                {
                  'tabs-active bg-[url(@/static/home/focus.png),linear-gradient(rgb(245,251,248)0%,rgb(232,249,240)73.5%,rgb(207,248,226)100%)] border-1 border-[rgb(27,200,112)]':
                    citys.homeSelval === item.Code,
                  'mt-[24rpx]': item.Code === citys.homeList?.[0]?.Code
                },
                citys.homeSelval === item.Code ? 'bg-[#ff0]' : ' bg-[#fff]'
              ]" @tap="citys.homeSelval = item.Code">
              <view class="f-col f-cc h-[100%] p-r">
                <view class="w-[36rpx] h-[36rpx]" v-show="!(citys.homeSelval == item.Code)"
                  :class="['hometab-bg-' + item.Code?.toLocaleUpperCase()]" style="margin-bottom: 9.6rpx" />
                <view v-show="citys.homeSelval == item.Code"
                  :class="'h-[58rpx] w-[58rpx] bottom-[44rpx] f-s p-a anime hometab-bg-anime-' + item.Code.toLocaleUpperCase()">
                </view>
                <view class="h-[36rpx] p-r shadowtab-box" v-show="citys.homeSelval == item.Code"></view>
                <view class="nut-tabs__titles-item__text text-c fz-11 leading-[22rpx] font-[600]">
                  {{ item.ShowName }}
                </view>
              </view>
            </view>
          </div>
        </scroll-view>
      </view>
    </view>

    <template v-for="item in citys.homeList" :key="item.Code">
      <scroll-view scroll-y @scroll="onScroll" @touchstart="onTouchStart" @touchmove="onTouchMove"
        @touchend="onTouchEnd" :scroll-with-animation="false" class="w-[100%] h-[100%] pt-[24rpx] scrollBOX"
        :show-scrollbar="false" scroll-anchoring v-if="item.Code === citys.homeSelval">
        <view class="pl-[14rpx] min-h-[calc(100%_+_1px)]">
          <view class="w-[100%] f-row f-w j-s-e grid grid-cols-2 gap-[16rpx]">
            <view v-for="(data, index) in item.Gamelist" @tap="gameOther(data)" :key="data.GameCode"
              class="imgBg relative overflow-hidden" :class="[
                (item.Gamelist.length % 2 !== 0 && index == 0) || item.Gamelist.length == 2 ? 'col-span-2' : '',
                item.Gamelist.length > 4 ? 'h-[236rpx]' : 'h-[360rpx]'
              ]">
              <umy-img class="absolute h-[52rpx] left-[30rpx] top-[30rpx]" :src="imgSrc(data.LogoImage)"
                :defaultImg="defaultImage" v-if="data.GameClass != '_LOTTERY'" />
              <umy-img v-else class="absolute h-[26px] left-[10px] top-[10px]" src="@/static/home/icon/_LOTTERY.png"
                :defaultImg="defaultImage" />
              <view :class="[
                (item.Gamelist.length % 2 !== 0 && index == 0) || item.Gamelist.length == 2
                  ? 'ml-auto w-[384rpx] '
                  : data.GameClass.includes(data.GameCode) || item.Code.includes('LOTTERY')
                    ? 'ml-auto w-[292rpx] mt-[-56rpx]'
                    : 'ml-[24rpx] w-[292rpx]',
                item.Code.includes('LOTTERY') && item.Gamelist.length % 2 !== 0 && index == 0 ? 'mt-[-148rpx]' : ''
              ]">
                <umy-img class="w-[100%]" :defaultImg="defaultImage" :src="imgSrc(data.Image)"
                  v-if="data.GameClass != '_LOTTERY'" />
                <umy-img class="w-[100%] mt-[-156rpx]" v-else :defaultImg="defaultImage"
                  src="@/static/home/icon/_LOTTERY__LOTTERY.png" />
              </view>
              <view class="f-col absolute f-cc"
                :class="[index == 0 ? 'bottom-[30rpx] left-[30rpx]' : 'bottom-[20rpx] left-[20rpx]']">
                <view class="fz-12 text-[#000] mr-auto">{{ data.ShowName || data.Name }}</view>
                <view
                  class="mr-auto fz-10 text-[#fff] bg-[#1bc870] w-auto rounded-[32rpx] px-[8rpx] mt-[8rpx] text-center">
                  {{ peopleNums[data.GameCode] }}
                </view>
              </view>
              <view v-if="mLot.isLotteryInMaintain(data.GameClass) || data.Mess"
                class="absolute top-[50%] left-[50%] z-[30] w-[170rpx] h-[170rpx] rounded-[20rpx] bg-[rgba(0,0,0,0.55)] f-col f-cc pointer-events-none"
                :style="{ transform: 'translate(-50%, -50%) scale(0.8)', transformOrigin: 'center center' }">
                <umy-img class="w-[90rpx] h-[90rpx]" src="/static/home/icon/maintain.png" />
                <view class="text-[#fff] fz-12 mt-[6rpx]">{{ mLot.getMaintainByLotteryCode(data.GameClass)?.Text ||
                  data.Mess || $t('正在维护') }}</view>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </template>
    <view v-if="showMess"
      class="bg-[#0d0d0d] opacity-60 rounded-[20rpx] fz-14 text-[white] w-[400rpx] h-[200rpx] fixed z-[200] flex items-center justify-center"
      style="left: 50%; top: 50%; transform: translate(-50%, -50%)">
      {{ mess }}
    </view>
    <!--
    <nut-tabs
      style="height: 100%; --nut-tabs-titles-background-color: #0000; --nut-tabs-vertical-titles-width: 132rpx"
      title-scroll
      v-model="citys.homeSelval"
      direction="vertical"
      name="home_title"
    >
      <template #titles> </template>
      <nut-tab-pane
        v-for="(item, index) in citys.list"
        :key="item.Code"
        :pane-key="item.Code"
        style="--nut-tab-pane-padding: 0; --nut-tab-pane-background: #fff0"
      >
      </nut-tab-pane>
    </nut-tabs>
    <view
      v-if="showMess"
      class="bg-[#0d0d0d] opacity-60 rounded-[20rpx] fz-14 text-[white] w-[400rpx] h-[200rpx] fixed z-[200] flex items-center justify-center"
      style="left: 50%; top: 50%; transform: translate(-50%, -50%)"
    >
      {{ mess }}
    </view>-->
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { CreateScroll } from '@/utils/scroll';

export default defineComponent({
  name: 'page-game'
});
</script>

<script setup lang="ts">
import { watch, ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { goRoute } from '@/utils/route';
import defaultImage from '@/static/home/icon/PG.png';
import { tdGameList } from '@/api/third';
import { openOther } from '@/utils/openOther';
import { useGame, useConfig, useLotteryData } from '@/store';
import { t } from '@/i18n';
import { imgSrc } from '@/api/axios';
import { storeToRefs } from 'pinia';
const mConfig = useConfig();
const mLot = useLotteryData();
const citys = useGame();
const { peopleNums } = citys;
const getGameHome = citys.apiGameHome.bind(citys, false, true);
// 仅首屏需要彩种维护状态，game_list/lottery_list 留给真正用到的入口（如左侧菜单）按需拉取
onMounted(() => {
  mLot.apiLotteryMaintain();
});
const mess = ref('');
const showMess = ref(false);

function gameOther(item: OGameRowDataHomeList) {
  if (item.GameClass.includes(item.GameCode) || item.IsLottery) {
    if (item.GameCode == '_LOTTERY') {
      goRoute('/pages/view/lottery', { ShowName: t('彩票') });
      return
    }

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
    if (item.GameClass == 'SLOT' || item.GameClass == 'FISH') {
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

// #ifndef H5
onShow(getGameHome)
// #endif
// #ifdef H5
watch(() => mConfig.isNavName, (val) => {
  if (val === 'CUSTOMHOME') getGameHome()
});
// #endif

const { onTouchStart, onTouchMove, onTouchEnd, onScroll } = CreateScroll(10, '.scrollBOX', (typ) => {
  const mIndex = citys.homeList.findIndex((x) => x.Code == citys.homeSelval);
  if (typ == 'last') {
    if (mIndex > 0) {
      citys.homeSelval = citys.homeList[mIndex - 1].Code;
    }
  } else {
    if (mIndex < citys.homeList.length) {
      citys.homeSelval = citys.homeList[mIndex + 1].Code;
    }
  }
});

const sysInfo = uni.getSystemInfoSync();
const mCH = (100 * sysInfo.screenWidth) / 750;
const mTOP = (25 * sysInfo.screenWidth) / 750;
const scroTop = computed(() => {
  const index = citys.homeList.findIndex((x) => x.Code == citys.homeSelval);
  if (index) {
    return (index - 2) * mCH + mTOP;
  } else {
    return -1;
  }
});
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
  scroll-margin-top: 0px;
  /* 距顶部预留 80px */
}
</style>
