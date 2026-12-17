<template>
  <umy-theme class="h5page text-[#000]">
    <view-head :show-close="true">
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </view-head>
    <scroll-view
      scroll-x
      :show-scrollbar="false"
      scroll-with-animation
      class="h-[88rpx] bg-[#fff] px-[20rpx]"
      :class="{'pointer-events-none': mLottery.stateLoop?.maintain}"
      :scroll-into-view="'oddtab_' + Math.max(0, tabIndex - 2)"
      v-if="!isRGBALL"
    >
      <view class="f-row f-a-c h-[100%]">
        <view
          :id="'oddtab_' + index"
          class="rounded-[120rpx] f-s ml-[16rpx] h-[62rpx] px-[12rpx] f-row f-cc fz-14 leading-[62rpx] px-[20rpx]"
          v-for="(item, index) in mLottery?.stateLoop?.palyData || []"
          :key="item.PlayType"
          @tap="tabIndex = index"
          :class="index == tabIndex ? 'bg-[var(--theme-color)] text-[#fff]' : 'bg-[#f2f2f2]'"
        >
          {{ item.Name }}
        </view>
      </view>
    </scroll-view>
    <view class="stateTime f-row f-a-c pt-[20rpx] h-[212rpx] p-r z-4 border-t-[2rpx] border-[#eee] bg-[#fff]"
          :class="{'pointer-events-none': mLottery.stateLoop?.maintain}">
      <umy-img class="w-[100%]" src="/static/lottery/typeicon/bg.svg"></umy-img>
      <view class="f-row f-a-e j-s-e text-[#000] p-a bottom-[30rpx] px-[30rpx_20rpx] pb-[8rpx] w-[100%] left-[0rpx] h-[160rpx]">
        <view class="f-col fz-16" :class="reqData?.TypCode == 'LHC' ? 'pb-[30rpx]' : 'pb-[10rpx]'">
          <view class="f-row">
            <b>{{ mLottery.stateLoop?.state?.LotteryName || '加载中...' }}</b>
            <umy-img
              class="h-[40rpx] ml-[10rpx] mb-[4rpx] flex"
              src="/static/lottery/frame.png"
              alt=""
              v-show="reqData.TypCode == 'BTSSC'"
              @tap="showPopover = true"
            />
            <nut-button
              @tap="reqData.LotteryCode ? pk6Live(reqData.LotteryCode, reqData.LotteryCode.includes('001') ? 1 : 3) : undefined"
              v-show="reqData.TypCode == 'PK6' && reqData.LotteryCode !== 'PK6_003'"
              type="primary"
              style="height: 40rpx; margin-left: 20rpx; --nut-button-default-padding: 0 16rpx"
            >
              {{ $t('直播') }}
            </nut-button>
            <div
              class="ml-[20rpx] pl-[20rpx] pr-[20rpx] pt-[6rpx] pb-[6rpx] bg-[#1bc87019] text-[#219750] f-row f-a-c"
              @tap="showMul"
              v-show="reqData.GroupCode != '' && reqData.GroupCode != undefined && mLottery.stateLoop?.state?.Stage != 1"
            >
              <umy-img src="@/static/lottery/live.svg" />
              <div class="ml-[6rpx] fz-12">
                {{ $t('直播') }}
              </div>
            </div>
          </view>

          <span class="pb-[4rpx] text-[#999] fz-12">
            {{ $t('{num}期', { num: mLottery.stateLoop?.state?.LastPeriod || '000000' }) }}
          </span>
          <view class="f-row f-a-c">
            <div v-show="animeState == 'none'" class="f-row">
              <component size="44rpx" :is="reqData.TypCode" :result="mLottery.stateLoop?.state?.LastNum || []" />
              <component
                size="44rpx"
                v-if="isRGBALL"
                :is="reqData.TypCode"
                :key="
                  (mLottery.stateLoop?.PeriodData?.Periods || [])
                    .slice(1, 5)
                    .map((x) => x.Result)
                    .join('')
                "
                :result="
                  (mLottery.stateLoop?.PeriodData?.Periods || [])
                    .slice(1, 5)
                    .map((x) => x.Result)
                    .flat(1)
                "
              />
            </div>
            <div v-show="!(animeState == 'none')" class="f-row">
              <component size="44rpx" :is="reqData.TypCode" :result="resultVals.animeData || []" />
              <component
                size="44rpx"
                v-if="isRGBALL"
                :is="reqData.TypCode"
                :key="
                  (mLottery.stateLoop?.PeriodData?.Periods || [])
                    .slice(0, 4)
                    .map((x) => x.Result)
                    .join('')
                "
                :result="
                  (mLottery.stateLoop?.PeriodData?.Periods || [])
                    .slice(0, 4)
                    .map((x) => x.Result)
                    .flat(1)
                "
              />
            </div>
            <uni-icons
              v-show="!isRGBALL"
              :type="reqData.showPop ? 'down' : 'right'"
              class="ml-[4rpx]"
              size="32rpx"
              @tap="showPop"
            />
          </view>
        </view>
        <view class="f-col f-a-e">
<!--          <view class="f-row f-a-c">-->
<!--            <view-->
<!--              v-if="reqData.LotteryCode"-->
<!--              @tap="openList(reqData.LotteryCode || '')"-->
<!--              class="bg-[#fff] mb-[10rpx] f-row f-cc w-[80rpx] rounded-[30rpx] px-[24rpx] border-[2rpx] border-[#6666]"-->
<!--            >-->
<!--              <uni-icons type="more" size="32rpx" />-->
<!--            </view>-->
<!--            <view-->
<!--              @tap="menuRef.open()"-->
<!--              class="bg-[#fff] mb-[10rpx] f-row f-cc rounded-[30rpx] ml-[16rpx] px-[16rpx] border-[2rpx] border-[#6666] mr-[0rpx]"-->
<!--            >-->
<!--              <uni-icons type="settings-filled" size="32rpx" />-->
<!--            </view>-->
<!--          </view>-->
          <view class="text-[#999] fz-12 text-end"
            >{{
              $t('{num}期', {
                num: mLottery.stateLoop?.state?.Period || '000000'
              })
            }}
          </view>
          <!-- <umy-countdown
            :width="196"
            :height="56"
            :fontSize="58"
            :text="mLottery.stateLoop?.CountDown?.strTime || '00:00:00'"
            :color="animeState != 'anime' ? '#000' : 'red'"
          /> -->
          <!-- <view class="text-[#000] fz-28 TNum text-end mt-[4rpx]" :class="animeState != 'anime' ? 'text-[#000]' : 'text-[red]'">
            {{ mLottery.stateLoop?.CountDown?.strTime || '00:00:00' }}
          </view> -->
          <umy-fps
            :time="mLottery.stateLoop?.CountDown?.endDate || 0"
            @finish="animeState = 'anime'"
            class="fz-24"
            :class="animeState != 'anime' ? 'text-[#000]' : 'text-[red]'"
          />
        </view>
      </view>
      <view
        v-show="reqData.showPop"
        class="history p-a w-[100%] bg-[#fff] left-[0] shadow-[0_4rpx_24rpx_rgba(50,50,51,0.12)] top-[176rpx] h-[54vh] bg-[#fff] over rounded-[0_0_20rpx_20rpx]"
      >
        <div v-show="reqData.LotteryCode && reqData.TypCode">
          <view class="f-col h-[calc(54vh-88rpx)]">
            <History
              :LotteryCode="reqData?.LotteryCode || ''"
              :stateLoop="mLottery.stateLoop"
              :TypCode="reqData?.TypCode || ''"
              :showTime="false"
              right-typ="tip"
            />
          </view>
        </div>
        <view class="h-[88rpx] f-row f-a-c j-auto">
          <nut-button type="info" style="width: 320rpx; height: 68rpx" @tap="reqData.showPop = false">{{ $t('关闭') }}</nut-button>
          <nut-button type="primary" style="width: 320rpx; height: 68rpx" @tap="goTrend">
            {{ reqData.TypCode == 'LHC' ? $t('历史记录') : $t('历史走势') }}
          </nut-button>
        </view>
      </view>
    </view>

    <view
      class="p-r w-[100%] z-1 bg-[#fff] f-g bg-[#100]"
      :class="[
        isRGBALL ? 'h-[calc(100%-372rpx-var(--layout-head-h)-var(--umy-bar-top)-var(--umy-nav-bottom))]' : showSmall?'h-[calc(100%-534rpx-var(--layout-head-h)-var(--umy-bar-top)-var(--umy-nav-bottom))]':'h-[calc(100%-460rpx-var(--layout-head-h)-var(--umy-bar-top)-var(--umy-nav-bottom))]',
        mLottery.stateLoop?.maintain ? 'pointer-events-none' : ''
      ]"
    >
      <view v-show="mLottery.stateLoop?.palyData" class="w-[100%] p-a left-[0] top-[0] h-[100%]">
        <scroll-view scroll-y v-if="reqData.TypCode && reqData.LotteryCode && oddSel.PlayType" class="h-[100%] w-[100%]">
          <view v-if="isRGBALL" class="p-r w-[100%] z-1 bg-[#fff] f-g bg-[#100] h-[100%]">
            <RGBALLWIN :stateLoop="mLottery.stateLoop" @nextPage="nextPeriodFun" />
          </view>
          <component
            v-else
            :is="closedDom ? 'Fallow' : oddSel.PlayType"
            :key="oddSel.PlayType"
            :tabCode="oddSel.PlayType"
            :gameCode="reqData.LotteryCode"
            :parent="oddSel"
            :data="oddSel.PalySubType"
          />
        </scroll-view>
        <view v-else class="h-[200rpx] w-[100%] f-row f-cc">
          <uni-load-more status="loading" :contentText="{ contentrefresh: $t('正在加载...') }" />
        </view>
      </view>
    </view>
    <betFoot
      :oddData="oddSel"
      ref="oddFooterRef"
      :class="{'pointer-events-none': mLottery.stateLoop?.maintain}"
      :odd-item="reqData.TypCode == 'PK6' ? [0, 1, 2, 3, 7] : [0, 1, 2, 3, 4, 7]"
      @lottery-history="
        if (reqData.TypCode && reqData.LotteryCode) {
          goRoute({
            url: '/pages/lottery/history',
            query: {
              TypCode: reqData.TypCode,
              Title: reqData.Title,
              LotteryCode: reqData.LotteryCode
            }
          });
        }
      "
    />
    <menus ref="menuRef" @tapPackUp="packUp" />
    <Remind />
    <umy-popup
      :modelValue="showPopover"
      @update:modelValue="(bool: boolean) => showPopover = bool"
      popupClass="bg-[linear-gradient(rgb(255,255,255)0%,rgb(235,243,255)100%)] rounded-[24rpx] service"
    >
      <div class="w-[100%] f-col f-a-c">
        <div class="bg-[var(--theme-n-color-3,#ffffff)]] rounded-[16rpx] overflow-y-auto px-[20rpx]">
          <div class="fz-22 font-semibold pt-[44rpx] w-full text-center">
            {{ $t('开奖说明') }}
          </div>
          <rich-text :nodes="richText" @itemclick="bindLinkClickEvent" class="rich-text-container max-h-[600rpx]" />
        </div>
      </div>
      <umy-modal></umy-modal>
    </umy-popup>
  </umy-theme>
</template>

<script lang="ts">
import { goBack, goRoute } from '@/utils/route';
import { onHide, onLoad, onShow } from '@dcloudio/uni-app';
import {computed, defineComponent, inject, nextTick, reactive, type Ref, ref, watch} from 'vue';
import viewHead from '../view/head.vue';
import { gameAnime, type StateLoopData } from '@/utils/anime';
import { openUrl } from '@/utils/loadH5';
import { animeTyps, popSelLottery } from '.';
import {useConfig, useLottery, useLotteryData, useUser} from '@/store';
import * as resultDom from './components/result/doms';
import pageBet from './page/pageBet';
import { parseHtmlInfo } from '@/utils/imgSrcReplace';
import History from './page/history.vue';
import Trend from './page/trend.vue';
import menus from './page/menus.vue';
import gsap from 'gsap';
import { useSelectionProvider } from './page/provider';
import Remind from './page/remind.vue';
import { t } from '@/i18n';
export default defineComponent({
  components: { viewHead, History, ...resultDom, ...pageBet, Trend, menus, Remind },
  setup() {
    const reqData = ref<{
      LotteryCode?: string;
      Title?: string;
      TypCode?: string;
      GroupCode?: string;
      showPop: boolean;
      trend: boolean;
    }>({
      trend: true,
      showPop: false
    });

    const closedDom = ref(false);
    const tabIndex = ref(0);
    const mLottery = useLottery();
    const animeState = ref('none');
    const showPopover = ref(false);
    const historyData=ref({} as any)
    const menuRef = ref();
    const { updateTypCodeList, removeTicker, initTicker } = useSelectionProvider(reqData);
    const mOldLottery = useLotteryData();
    const resultVals = ref<{ animeData: (string | number)[]; index: number }>({ animeData: [], index: 0 });
    function animeFun(TypCode: string) {
      console.log('动画开始');
      const ts = gsap.timeline();
      if (animeState.value != 'anime') {
        resultVals.value.animeData = mLottery.stateLoop?.state?.LastNum || [];
        return;
      }
      ts.data = { rl: 1 };
      const resultTyps = animeTyps[TypCode]?.back;
      const len = animeTyps[TypCode]?.num;
      const aniData: (string | number)[][] = [];
      for (let index = 0; index < 50; index++) {
        aniData.push((resultTyps || []).sort(() => Math.random() - 0.5).slice(0, len));
      }
      ts.to(resultVals, { duration: 0.5 }, 0).call(() => {
        ts.timeScale(ts.data.rl);
        if (animeState.value == 'anime') {
          ts.data.rl = Math.min(10, ts.data.rl + 1);
          resultVals.value.index = resultVals.value.index + 1;
          if (!(resultVals.value.index % aniData.length)) {
            resultVals.value.index = 0;
          }
          resultVals.value.animeData = aniData[resultVals.value.index];
          ts.play(0);
        }
        if (animeState.value == 'none') {
          //结束了
          ts.kill();
          resultVals.value.animeData = mLottery.stateLoop?.state?.LastNum || [];
        }
      });
    }

    let dataObj = {
      rmAnime: () => {},
      nextPeriod: () => {}
    };

    onLoad((opt: any) => {
      reqData.value = opt;
      // 彩种维护中：不进入详情
      mOldLottery.apiLotteryMaintain().then(() => {
        if (opt?.LotteryCode && mOldLottery.isLotteryInMaintain(opt.LotteryCode)) {
          const info = mOldLottery.getMaintainByLotteryCode(opt.LotteryCode);
          uni.showToast({ icon: 'none', title: info?.Text || t('维护中') });
          setTimeout(() => uni.navigateBack(), 0);
        }
      });
    });

    function init() {
      initTicker();
      if (reqData.value.LotteryCode && reqData.value.TypCode) {
        const opt = { ...reqData.value };
        mLottery.stateLoop = reactive({} as StateLoopData);
        dataObj.rmAnime();
        tabIndex.value = 0;
        mOldLottery.apiLotteryList().then(() => {
          reqData.value.GroupCode = mOldLottery.getLotteryItem(reqData.value.LotteryCode!)?.ImGroupCode;
        });

        if (opt.TypCode) {
          mOldLottery.apiLotteryPlayLimit(reqData.value.LotteryCode);
          const ts = gsap.timeline();
          reqData.value = opt;
          const { stateLoop, updateSize, removeAnime, nextPeriod } = gameAnime(
            opt.TypCode!,
            opt.LotteryCode!,
            "",
            (date) => {
              console.log({ date });

              //开始动画
              animeState.value = 'anime';
              // reqData.value.Title = stateLoop.state.LotteryName
              // animeFun(reqData.value.TypCode!);
            },
            (state, closed = false) => {
              if (closed) {
                //结束动画
                console.log('[oddbet] closed=', closed, 't=', Date.now());
                // setTimeout(0) 宏任务：确保在 umy-theme 渲染周期（含所有 rAF）结束后再切换组件
                setTimeout(() => {
                  console.log('[oddbet] setTimeout: closedDom 变更, t=', Date.now());
                  closedDom.value = closed;
                }, 0);
                return;
              }
              ts.clear();
              animeState.value = 'none';
              setTimeout(() => {
                updateSize(50);

              }, 500);
            },
            (oddlist) => {
              updateTypCodeList(oddlist);
            },
            (info, text) => {
              // 进入后被推送维护：提示后返回
              uni.showToast({ icon: 'none', title: text || info?.Text || t('维护中') });
            }
          );
          mLottery.stateLoop = stateLoop;
          dataObj.nextPeriod = nextPeriod;
          dataObj.rmAnime = removeAnime;
        }
      }
    }

    onShow(init);

    watch(
      () => mLottery.stateLoop?.state?.LotteryName,
      (title) => {
        reqData.value.Title = title;
      }
    );
    watch(
        () => mLottery.stateLoop?.PeriodData,
        () => {
          console.log( mLottery.stateLoop?.PeriodData)
          // historyData.value= mLottery.stateLoop
        },{immediate:true}
    );
    watch(
      () => showPopover.value,
      (title) => {
        if (richText.value.length == 0) {
          console.log(mOldLottery.Intro);

          richText.value = parseHtmlInfo(`<div class="Tron-Block-Hash-1">` + mOldLottery.Intro + '</div>');
        }
      }
    );

    watch(animeState, (anieTxt) => {
      if (anieTxt == 'anime') {
        animeFun(reqData.value.TypCode!);
      }
    });
    const { openList: open, pk6Live } = popSelLottery();

    const oddSel = computed(() => mLottery.stateLoop?.palyData?.[tabIndex.value] || {});
    const isRGBALL = computed(() => reqData.value.TypCode == 'RGBALL');

    function bindLinkClickEvent(e) {
      const href = e.detail?.node?.attrs?.href;
      if (href) {
        openUrl(href);
      }
    }

    onHide(() => {
      dataObj.rmAnime();
      removeTicker();

      mOldLottery.remind = 'none';
    });

    const oddFooterRef = ref();
    function packUp() {
      oddFooterRef.value && oddFooterRef.value.packUp();
    }
    const richText = ref([]);
    const mConfig=useConfig()
    const  mUser=useUser()
    const showSmall = computed(() => {
      return (
          mConfig.isSmallBet && (reqData.value.LotteryCode?.includes('BTSSC') || reqData.value.LotteryCode?.includes('C11X5')) && mUser.user.Currency == 'CNY'
      );
    });
    return {
      oddFooterRef,
      goBack,
      showSmall,
      mConfig,
      packUp,
      reqData,
      pk6Live,
      mLottery,
      tabIndex,
      showPopover,
      oddSel,
      isRGBALL,
      bindLinkClickEvent,
      richText,
      closedDom,
      historyData,
      showPop:()=>{
        reqData.value.showPop = !reqData.value.showPop
        if(reqData.value.showPop){
          dataObj.nextPeriod();
        }
      },
      showMul:()=>{
        mUser.showOddMul=true
        mUser.showMulCode =  reqData.value.TypCode
      },
      nextPeriodFun: () => {
        dataObj.nextPeriod();
      },
      openList: (e: string) => {
        open(e);
      },
      animeState,
      resultVals,
      goTrend() {
        if (reqData.value.TypCode && reqData.value.LotteryCode) {
          goRoute({
            url: '/pages/lottery/history',
            query: { ...reqData.value, showTyp: reqData.value.TypCode == 'LHC' ? undefined : 'trend' }
          });
        }
      },
      goRoute,
      menuRef
    };
  }
});
</script>

<style lang="scss" scoped>
:deep(.nut-tab-pane){
  overflow: unset;
}
:deep(.nut-tabs){
  overflow: unset;
}
</style>
