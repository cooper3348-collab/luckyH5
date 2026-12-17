<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useLottery, useLotteryData } from '@/store';
import { t } from '@/i18n';
import { gameList } from '@/api/third';
import GameDom from './game.vue';
import SportDom from './sport.vue';
import LotteryDom from './lottery.vue';
import { electricHead } from "@/pages/view/heads";
import UmyImg from "@/components/umy-img.vue";
import { formatDate, formatDateStr } from '@/utils/time';
import { formatNumber } from "@/utils/loginTypes";
import { onLoad } from "@dcloudio/uni-app";
import { gameCity } from "@/pages/view/home/game";

const GameRef = ref();
const SportRef = ref();
const LotteryRef = ref();
const tabIndex = ref(2);
const now = ref('');
const nowCode = ref('');
const nowTypCode = ref('');
const list = ref([] as any);
const selectIndex = ref(0);
const mulIndex = ref(0);
const liveMul = ref(1)
const mulList = ref([] as any)
const showLottery = ref(false);
const isFb = ref(false);
const showType = ref(false);
const showTime = ref(false);
const total = ref({} as any)
const mLottery = useLottery()
const mLotteryData = useLotteryData()
const date = ref([new Date(), new Date()]);
const popDate = ref([new Date(), new Date()]);
const { citys } = gameCity(false, true);
onLoad((opt) => {
  isFb.value = opt?.tabIndex != undefined;
})
onMounted(() => {
  citys.apiGameHome()
});
watch(() => citys.homeList, () => {
  mLottery.apiLotteryTaps().then(() => {
    mLotteryData.apiLotteryList().then(() => {
      const summaryLotteryList = [...(mLotteryData.getTabs || []).filter((x) => (x.TypCode != 'LUK28' && x.Code != 'LHC_001' && x.Code != 'LHC_003')).map(xx => ({
        Title: xx.Name,
        Id: xx.Code,
        TypCode: xx.TypCode,
        FB: false,
        LiveMul: [],
      }))]

      const result = [
        ...mLottery.getTabsList.flatMap(x => {
          if (x.TypCode === 'LUK28') {
            return (mLotteryData.getTabs || [])
              .filter(t => t.TypCode === 'LUK28')
              .map(xx => ({
                Title: xx.Name,
                Id: xx.Code,
                TypCode: xx.TypCode,
                FB: false,
                LiveMul: xx.LiveMul || [],
              }))
          } else if (x.TypCode === 'LHC') {
            return (mLotteryData.getTabs || [])
              .filter(t => t.Code === 'LHC_001' || t.Code === 'LHC_003')
              .map(xx => ({
                Title: xx.Name,
                Id: xx.Code,
                TypCode: xx.TypCode,
                FB: false,
                LiveMul: xx.LiveMul || [],
              }))
          }
          return []
        }),
        ...(summaryLotteryList.length > 0 ? [{
          Title: t('综合彩票'),
          Id: '',
          TypCode: '',
          FB: false,
          LiveMul: [],
        }] : []), ...citys.homeList.filter(x => x.FrontThemeGameCode != 'HOT' && x.FrontThemeGameCode != "LOTTERY" && x.Gamelist?.length > 0)
          .flatMap(row => {
            const baseList = row.Gamelist.filter(x => x.GameId == 0 && x.GameCode != 'FB').map(item => {
              console.log(item)
              const baseName = item.ShowName || item.Name || ''
              const parentName = row.Name || ''
              const title = baseName.includes(parentName)
                ? baseName
                : baseName + parentName

              return {
                Title: title,
                Id: item.GameCode,
                Parent: row.Code,
                TypCode: '',
                LiveMul: [],
                FB: false
              }
            })

            if (row.Code === 'SPORT') {
              baseList.unshift({
                Id: '1000',
                Title: t('FB体育'),
                LiveMul: [],
                TypCode: '',
                FB: true
              })
            }
            return baseList
          })
      ]


      /* ================== 核心排序逻辑 ================== */

      // 1️⃣ 28
      const luk28List = result.filter(x => x.TypCode === 'LUK28').sort((a, b) => {
        const pa = a.IsPopular === true ? 1 : 0
        const pb = b.IsPopular === true ? 1 : 0
        return pb - pa // true 在前
      })

      // 2️⃣ LHC_001 / LHC_003
      const lhcList = result.filter(
        x => x.Id === 'LHC_001' || x.Id === 'LHC_003'
      )

      // 3️⃣ 综合彩票
      const summaryList = result.filter(
        x => x.Title === t('综合彩票')
      )

      // 4️⃣ 其他
      const otherList = result.filter(
        x =>
          x.TypCode !== 'LUK28' &&
          x.Id !== 'LHC_001' &&
          x.Id !== 'LHC_003' &&
          x.Title !== t('综合彩票')
      )

      // ✅ 最终顺序
      list.value = [
        ...luk28List,
        ...lhcList,
        ...summaryList,
        ...otherList
      ]
      if (isFb.value) {
        let isHave = false
        list.value.forEach((item, index) => {
          if (item.FB) {
            clickItem(item, index)
            isHave = true
          }
        })
        if (!isHave) {
          clickItem(list.value[0], 0)
        }
      } else {
        let isHave = false
        list.value.forEach((item, index) => {
          if (item.Parent == 'SLOT' && (item.Id == 'PG' || item.Id == 'OPG')) {
            clickItem(item, index)
            isHave = true
          }
        })
        if (!isHave) {
          clickItem(list.value[0], 0)
        }
      }
      clickEnter()
    })
  })
}, { immediate: true })
const clickItem = (item, index) => {
  selectIndex.value = index
  mulIndex.value = -1
  showLottery.value = false
  if (item.LiveMul.length == 0 && item.Id != '') {
    mulList.value = []
  } else if (item.Id == '') {
    showLottery.value = true
    mulIndex.value = 0
    mulList.value = [...(mLotteryData.getTabs || []).filter((x) => (x.TypCode != 'LUK28' && x.Code != 'LHC_001' && x.Code != 'LHC_003')).map(xx => ({
      Title: xx.Name,
      Id: xx.Code,
      TypCode: xx.TypCode,
    }))]
  } else {
    mulIndex.value = 0
    mulList.value = [...[{
      Title: t('全部'),
      Id: 0,
    }], ...item.LiveMul.map((x) => {
      return {
        Title: item.Title + '-' + formatNumber(x),
        Id: x
      }
    })]
  }
}

const clickTime = () => {
  date.value = popDate.value
  showTime.value = false
}
const clickEnter = () => {
  const item = list.value[selectIndex.value]
  if (mulIndex.value == -1) {
    if (item.FB) {
      tabIndex.value = 1
    } else {
      if (item.TypCode != '') {
        tabIndex.value = 3
        nowTypCode.value = item.TypCode
        nowCode.value = ''
      } else {
        tabIndex.value = 2
        nowCode.value = item.Id
        nowTypCode.value = ''
      }
    }
    now.value = item.Title
    liveMul.value = ''
  } else {
    tabIndex.value = 3
    if (mulIndex.value != 0) {
      if (mulList.value[mulIndex.value].TypCode != undefined) {
        console.log(mulList.value[mulIndex.value])
        nowTypCode.value = mulList.value[mulIndex.value].TypCode
        nowCode.value = mulList.value[mulIndex.value].Id
        now.value = mulList.value[mulIndex.value].Title
        liveMul.value = 0
        QueryList();
        showType.value = false
        return
      } else {
        now.value = mulList.value[mulIndex.value].Title
        nowCode.value = item.Id
      }
    } else {
      now.value = item.Title + '-' + mulList.value[mulIndex.value].Title
      nowCode.value = item.Id
    }
    nowTypCode.value = ''
    liveMul.value = mulList.value[mulIndex.value].Id
  }
  QueryList();
  showType.value = false
}

async function OrderList() {
  if (tabIndex.value == 2) {
    GameRef.value?.getData();
  } else if (tabIndex.value == 3) {
    LotteryRef.value?.refresh();
  }
}

let inter: any;

function QueryList() {
  if (inter) {
    clearInterval(inter);
  }
  inter = setTimeout(() => {
    OrderList();
  }, 800);
}

watch(
  () => [date.value],
  () => {
    QueryList();
  }
);

</script>

<template>
  <div class="common-content f-col h-[100%]" style="--nut-button-border-width: 1px">
    <!-- <div class="flex-1 bg-[#fff]"> -->
    <electricHead :title="$t('投注记录')" bar-class="!bg-[#F5F6FA]">
      <template #right>
        <umy-img class="f-row fz-12 right w-[114rpx]" src="@/static/electric_purple/record_fresh_btn.png"
          @tap="OrderList" />
      </template>
    </electricHead>
    <view class="f-col bg-[#f4f6fa] border-1 border-[white] px-[21rpx] py-[27rpx] mx-[26rpx]  rounded-[32rpx]">
      <view class="f-row f-a-c  j-s-e px-[21rpx] j-s-e  bg-[white] border-1 border-[#e0e4ef] rounded-[10rpx] py-[5rpx]">
        <umy-img class="w-[29rpx] flex-shrink-0" src="@/static/electric_purple/record_filter.png"
          @tap.stop="showType = true" />
        <view class="mx-[20rpx] fz-14 ellipsis flex-1 min-w-0" @tap.stop="showType = true">{{ now }}</view>
        <view class="h-[41rpx] w-[2rpx] bg-[#e0e4ef]" />
        <view class="f-row fz-12 text-[#393939] mr-[20rpx] ml-[14rpx] f-a-c flex-shrink-0" @tap="showTime = true">
          <view v-if="date.length == 0">{{ t('自选日期') }}</view>
          <view v-else class="f-row f-a-c">
            <view> {{ formatDate(date[0]) }}</view>
            <view class="text-[#7986a7] mx-[15rpx]"> {{ t('至') }}</view>
            <view> {{ formatDate(date[1]) }}</view>
          </view>
        </view>
      </view>
      <view
        class="f-row f-a-c  j-s-e mt-[23rpx] bg-[#e0e4ef]  rounded-[13rpx] px-[24rpx] py-[10rpx] fz-12 text-[#4c4c4d]">
        <view class="f-row f-a-c">
          <view>{{ $t('笔数:') }}</view>
          <view class="record-stat-num ml-[10rpx]">{{ total.Total }}</view>
        </view>
        <view class="f-row f-a-c">
          <view>{{ $t('投注:') }}</view>
          <view class="record-stat-num ml-[10rpx]">{{ total.BetAmount }}</view>
        </view>
        <view class="f-row f-a-c">
          <view>{{ $t('盈亏:') }}</view>
          <view class="record-stat-num ml-[10rpx]">{{ total.ProfitAmount }}</view>
        </view>
      </view>
    </view>
    <scroll-view scroll-y class="w-[100%] bg[#E1E5F0] px-[10rpx]"
      style="height: calc(var(--layout-nonav-view-h) - 94rpx)">
      <view>
        <game-dom v-if="tabIndex == 2" ref="GameRef" :PlatformCode="list[selectIndex]?.Id"
          :PlatformGame="list[selectIndex]?.Parent" :date="date" @update:total="(e) => (total = e)" />
        <SportDom v-if="tabIndex == 1" ref="SportRef" :date="date" @update:total="(e) => (total = e)" />
        <LotteryDom v-if="tabIndex == 3" :date="date" ref="LotteryRef" :Mul="liveMul" :Code="nowCode" :Typ="nowTypCode"
          @update:total="(e) => (total = e)" />
      </view>
    </scroll-view>
    <!-- 记录 -->
  </div>
  <nut-popup v-model:visible="showTime" safe-area-inset-bottom @close="showTime = false" position="top" :z-index="4000"
    pop-class="!bg-[#ECEDF6] h-[100vh] !p-[0] !pt-[var(--umy-bar-top)]">
    <view class="!bg-[#ECEDF6] f-col fz-14">
      <umy-logo :barClass="`light_green_bar p-[0_20rpx] !bg-[#ECEDF6]`" height="var(--layout-head-h)">
        <template #logo>
          <nut-icon name="left" custom-color="#000" @tap="showTime = false"></nut-icon>
        </template>
        <span></span>
        <template #close>
          <div class="text-[#121b34] fz-19 bottom2 p-a font-[600] title">
            <slot>
              {{ $t('投注记录') }}
            </slot>
          </div>
          <div class="min-w-[40rpx]">
            <slot name="right">
              <umy-img class="f-row fz-12 right w-[114rpx]" src="@/static/electric_purple/record_fresh_btn.png"
                @tap.stop="QueryList" />
            </slot>
          </div>
        </template>
      </umy-logo>
      <view class="f-col bg-[white] py-[20rpx]">
        <umy-date v-model="popDate" />
      </view>
      <view class="mt-[55rpx] f-row fz-15 mx-[26rpx]">
        <view class="h-[78rpx] f-row rounded-[8rpx]  f-a-c f-cc flex-1 text-center text-[#38393a] bg-[white]"
          @tap.stop="showTime = false">
          {{ $t('取消') }}
        </view>
        <view class="ml-[22rpx] h-[78rpx] rounded-[8rpx] f-row f-a-c f-cc flex-1 text-center text-[white] bg-[#9331F5]"
          @tap.stop="clickTime">{{ $t('确定') }}
        </view>
      </view>
    </view>
  </nut-popup>
  <nut-popup v-model:visible="showType" safe-area-inset-bottom @close="showType = false" position="top" :z-index="4000"
    pop-class="!bg-[#ECEDF6] h-[100vh] !p-[0] !pt-[var(--umy-bar-top)] ">
    <scroll-view class="!bg-[#ECEDF6] f-col fz-14 h-[calc(100%-var(--umy-nav-bottom))]" scroll-y>
      <umy-logo :barClass="`light_green_bar p-[0_20rpx] !bg-[#ECEDF6]`" height="var(--layout-head-h)">
        <template #logo>
          <nut-icon name="left" custom-color="#000" @tap="showType = false"></nut-icon>
        </template>
        <span></span>
        <template #close>
          <div class="text-[#121b34] fz-19 bottom2 p-a font-[600] title">
            <slot>
              {{ $t('投注记录') }}
            </slot>
          </div>
          <div class="min-w-[40rpx]">
            <slot name="right">
              <umy-img class="f-row fz-12 right w-[114rpx]" src="@/static/electric_purple/record_fresh_btn.png"
                @tap.stop="QueryList" />
            </slot>
          </div>
        </template>
      </umy-logo>
      <view class="f-col">
        <view class="border-l-4 border-[#9231f5] ml-[26rpx] pl-[16rpx] mb-[20rpx]">{{ $t('选择平台') }}</view>
        <view class="mx-[15rpx]">
          <view class="flex flex-wrap">
            <view v-for="(item, index) in list" :key="item.Id" class="w-1/4 p-[11rpx] fz-12">
              <!-- 你的内容 -->
              <view class=" text-center py-[10rpx] rounded-[8rpx]  border-1 whitespace-nowrap  text-ellipsis"
                :class="selectIndex == index ? 'border-[#9231f5] bg-[#9231f5] text-[white]' : 'border-[#aeb5ce] bg-[white] text-[#393939]'"
                @tap.stop="clickItem(item, index)">
                {{ item.Title }}
              </view>
            </view>
          </view>
        </view>
        <view class="border-l-4 border-[#9231f5] ml-[26rpx] pl-[16rpx] mt-[60rpx] mb-[20rpx]" v-if="mulList.length > 0">
          {{ showLottery ? $t('选择彩票') : $t('选择倍场') }}
        </view>
        <view class="mx-[15rpx]" v-if="mulList.length > 0">
          <view class="flex flex-wrap">
            <view v-for="(item, index) in mulList" :key="item.Id" class="w-1/2 p-[11rpx] fz-12">
              <!-- 你的内容 -->
              <view class=" text-center py-[10rpx] rounded-[8rpx]  border-1 whitespace-nowrap  text-ellipsis"
                :class="mulIndex == index ? 'border-[#9231f5] bg-[#9231f5] text-[white]' : 'border-[#aeb5ce] bg-[white] text-[#393939]'"
                @tap.stop="mulIndex = index">
                {{ item.Title }}
              </view>
            </view>
          </view>
        </view>
        <view class="mt-[35rpx] f-row fz-15 mx-[26rpx]">
          <view class="h-[78rpx] f-row rounded-[8rpx] f-a-c f-cc flex-1 text-center text-[#38393a] bg-[white]"
            @tap.stop="showType = false">
            {{ $t('取消') }}
          </view>
          <view
            class="ml-[22rpx] h-[78rpx] rounded-[8rpx] f-row  f-a-c f-cc flex-1 text-center text-[white] bg-[#9331F5]"
            @tap.stop="clickEnter">
            {{ $t('确定') }}
          </view>
        </view>
      </view>
    </scroll-view>
  </nut-popup>
</template>

<style lang="scss" scoped>
.title {
  font-family: SourceHanSansSC；
}

.ellipsis {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.record-stat-num {
  color: #ae5fff;
}

.orange .record-stat-num {
  color: #fc5800;
}

.orange .bg-\[\#9331F5\] {
  background-color: #fc5800 !important;
}

.orange .border-\[\#9231f5\] {
  border-color: #fc5800 !important;
}

.orange .bg-\[\#9231f5\] {
  background-color: #fc5800 !important;


}

.orange .text-\[\#121b34\] {
  color: #4e3629 !important;
}

.bottom2 {
  left: 50% !important;
  top: 50% !important;
  transform: translate(-50%, -50%) !important
}
</style>
