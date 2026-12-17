<template>
  <umy-theme class="h5page text-[#000]">
    <!--    <view-head>-->
    <!--      <view class="pr-[10rpx]" @tap="goBack">-->
    <!--        <uni-icons type="arrow-left" color="var(&#45;&#45;theme-color) !important" size="40rpx" />-->
    <!--      </view>-->
    <!--    </view-head>-->
    <view class="h-[72rpx] f-row f-cc bg-[#fff]  px-[46rpx] p-r">
      <view @tap=" uni.navigateBack();" class="p-a left-[46rpx]">
        <uni-icons type="left" color="var(--theme-color) !important" size="40rpx" />
      </view>
      <b class="f-row f-a-c">{{ $t('开奖结果') }} </b>
    </view>
    <view class="p-r w-[100%] bg-[#fff] ">
      <view class="f-a-c f-col pt-[15rpx]">
        <view class="f-row f-a-c  h-[88rpx]">
          <view class="h-[68rpx] f-row f-cc fz-14 leading-[68rpx] px-[64rpx] rounded-[8rpx]" v-for="item in tabs"
            :key="item.name" @tap="item.click" :class="item.id == tab ? 'bg-[#4A8FFA] text-[#fff]' : 'bg-[#ECECF6]'">
            {{ $t(item.name) }}
          </view>
        </view>
      </view>
      <view v-if="reqData">
        <umy-date class="w-[100%] f-s" v-model="dates" :showQuick="false" @change="getData" />
        <div v-if="tab != 'num'" class="f-row p-[10rpx]  bg-[#f2f2f2]">
          <div class="f-row  rounded-[10rpx] bg-[white] flex-1 fz-13 text-[#606980] py-[18rpx]">
            <div class="ml-[20rpx]">
              {{ $t('期号') }}
            </div>
            <div class="ml-[108rpx]">
              {{ $t('和值') }}
            </div>
            <div class="ml-[36rpx]">
              {{ $t('大/小') }}
            </div>
            <div class="ml-[36rpx]">
              {{ $t('单/双') }}
            </div>
            <div class="ml-[36rpx]">
              {{ $t('大/小单') }}
            </div>
            <div class="ml-[36rpx]">
              {{ $t('大/小双') }}
            </div>
          </div>
        </div>
        <view class="f-col f-g over">
          <scroll-view scroll-y class="w-[100%]"
            :class="tab != 'num' ? 'h-[calc(var(--layout-nonav-view-h)-260rpx)]' : 'h-[calc(var(--layout-nonav-view-h)-186rpx)]'"
            :show-scrollbar="false">
            <div class="flex-1  bg-[#f2f2f2]">
              <div class="f-col" id="showPopoverBox">
                <div class="pt-[20rpx]"></div>
                <template v-if="tab == 'num'">
                  <div class="py-[40rpx] f-col f-a-c mb-[30rpx] bg-[white] rounded-[12rpx] mx-[22rpx] "
                    v-for="p in data.Periods || []" :key="p.Id">
                    <div class=" f-row f-a-c w-[100%]  flex-1 pl-[43rpx] pr-[34rpx] j-s-e">
                      <div class="f-row">
                        <div v-for="(item, index) in p.Result.split(',')" class="f-row f-a-c">
                          <div
                            class="itemBg rounded-full w-[52rpx] h-[52rpx] text-center fz-12 text-[white] content-center text-c">
                            {{ item }}
                          </div>
                          <span v-if="index < p.Result.split(',').length - 1"
                            class="fz-12 text-[#000] mx-[6rpx]">+</span>
                          <!-- 如果是最后一个元素，显示 = -->
                          <span v-else class="fz-12 text-[#000] mx-[6rpx]">=</span>
                        </div>
                        <div
                          class="itemResult rounded-full w-[52rpx] h-[52rpx] text-center fz-12 text-[white] content-center text-c">
                          {{ sumNum(p.Result.split(',')) }}
                        </div>
                      </div>
                      <div class="fz-12 text-[#000] ml-[40rpx] mr-[20rpx] text-end">
                        {{ p.Win.join('/') }}
                      </div>
                    </div>
                    <div class="f-row  flex-1 j-s-e f-g  w-[100%] mt-[25rpx] pl-[43rpx] pr-[34rpx]">
                      <b class="fz-12 text-[#8e90b1]">{{ $t('第') + p.PeriodNo + $t('期') }}</b>
                      <span class="fz-12 text-[#8e90b1] mt-[4rpx]">{{ dayjs(p.OpenAt).format('MM-DD HH:mm') }}</span>
                    </div>
                  </div>
                </template>
                <template v-else>
                  <div class="w-[100%] py-[20rpx]  f-row f-a-c border-b border-[#eee] bg-[white]"
                    v-for="p in data.Periods" :key="p.Id">
                    <div class="f-col ml-[20rpx] mr-[4rpx]">
                      <b class="fz-11 text-[#000]">{{ p.PeriodNo }}</b>
                    </div>
                    <b class="rounded-[8rpx] bg-[#f5f5f5] w-[72rpx] h-[72rpx]  text-center content-center fz-12 text-[#333] text-c"
                      :class="p.PeriodNo.length > 10 ? 'ml-[16rpx] ' : 'ml-[56rpx] '">
                      {{ sumNum(p.Result.split(',')) }}
                    </b>

                    <!-- 大小（必定显示） -->
                    <b class="ml-[20rpx] rounded-[8rpx] bg-[#f5f5f5] px-[30rpx] h-[52rpx] text-center content-center fz-12 text-[#333] text-c"
                      :class="{
                        'itemResultBig': p.WinCodes.some(c => ['BIG'].some(b => c.includes(b))),
                        'itemResultSmall': !p.WinCodes.some(c => ['BIG'].some(b => c.includes(b)))
                      }">
                      {{p.WinCodes.some(c => ['BIG'].some(b => c.includes(b))) ? $t('大') : $t('小')}}
                    </b>

                    <!-- 单双（必定显示） -->
                    <b class="ml-[20rpx] rounded-[8rpx] bg-[#f5f5f5] px-[30rpx] h-[52rpx] text-center content-center fz-12 text-[white] text-c"
                      :class="{
                        'itemResultBig': p.WinCodes.some(c => ['SINGLE'].some(s => c.includes(s))),
                        'itemResultSmall': !p.WinCodes.some(c => ['SINGLE'].some(s => c.includes(s)))
                      }">
                      {{p.WinCodes.some(c => ['SINGLE'].some(s => c.includes(s))) ? $t('单') : $t('双')}}
                    </b>

                    <!-- 大单/小单（条件显示） -->
                    <b class="ml-[20rpx] rounded-[8rpx] bg-[#f5f5f5] min-w-[50px]  h-[52rpx] text-center content-center fz-12 text-[#333] text-c"
                      :class="{
                        'itemResultBig': p.WinCodes.some(c => ['BIG_SINGLE'].some(s => c.includes(s))),
                        'itemResultSmall': p.WinCodes.some(c => ['SMALL_SINGLE'].some(s => c.includes(s)))
                      }">
                      {{
                        p.WinCodes.some(c => ['BIG_SINGLE'].some(bs => c.includes(bs)))
                          ? $t('大单')
                          : p.WinCodes.some(c => ['SMALL_SINGLE'].some(ss => c.includes(ss)))
                            ? $t('小单')
                            : '-'
                      }}
                    </b>

                    <!-- 大双/小双（条件显示） -->
                    <b class="ml-[20rpx] rounded-[8rpx] bg-[#f5f5f5] min-w-[45px] h-[52rpx] text-center content-center fz-12 text-[#333] text-c"
                      :class="{
                        'itemResultBig': p.WinCodes.some(c => ['BIG_PAIR'].some(s => c.includes(s))),
                        'itemResultSmall': p.WinCodes.some(c => ['SMALL_PAIR'].some(s => c.includes(s)))
                      }">
                      {{
                        p.WinCodes.some(c => ['BIG_PAIR'].some(bp => c.includes(bp)))
                          ? $t('大双')
                          : p.WinCodes.some(c => ['SMALL_PAIR'].some(sp => c.includes(sp)))
                            ? $t('小双')
                            : '-'
                      }}
                    </b>
                  </div>
                </template>
              </div>
            </div>
          </scroll-view>
        </view>

      </view>
      <view v-else>
        <nut-empty :description="$t('参数错误')" image="empty" />
      </view>
    </view>
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import viewHead from '../view/head.vue';
import { goBack } from '@/utils/route';
import { onLoad } from '@dcloudio/uni-app';
import { ref, reactive } from 'vue';
import dayjs from "dayjs";
import { useLottery } from "@/store";
import { formatDateTime } from "@/utils/time";
export default defineComponent({
  components: { viewHead },
  setup() {
    const reqData = ref<{
      LotteryCode: string;
      Title: string;
      TypCode: string;
    }>();
    const dates = ref<(Date | string)[]>([new Date(), new Date()]);
    const Idx = ref(1);
    const mLottery = useLottery()
    const tab = ref<'num' | 'trend'>('num');
    interface LotteryPeriod {
      LotteryCode: string;
      PeriodNo: string;
      Result: string;
      WinCodes: string[];
      Win: string[];
      Id: number;
      OpenAt: string;
    }
    const data = reactive<{
      Loading: boolean;
      Total: number;
      Periods: LotteryPeriod[];
    }>({ Total: 0, Periods: [], Loading: false });
    onLoad((opt: any) => {
      if (opt.LotteryCode) {
        reqData.value = opt;
        if (opt.showTyp == 'trend') {
          tab.value = 'trend';
        }
      }
      getData()
    });
    function getData() {
      console.log(dates.value)
      mLottery.apiLotteryTrendPlay(reqData.value?.TypCode || '', reqData.value?.LotteryCode, Idx.value, 100, dates.value.length > 0 ? formatDateTime(new Date(dates.value[0]), false) : undefined,
        dates.value.length > 1 ? formatDateTime(new Date(dates.value[1]), true) : undefined).then((x) => {
          data.Periods = x
        })
    }
    const tabs = [
      {
        id: 'num',
        name: '<t=历史记录',
        click() {
          tab.value = 'num';
        }
      },
      {
        id: 'trend',
        name: '<t=开奖走势',
        click() {
          tab.value = 'trend';
        }
      }
    ];

    return {
      goBack,
      tabs,
      tab,
      reqData,
      data,
      getData,
      dayjs,
      dates,
      sumNum(r: string[]): number {
        return r.reduce((a, b) => a + (parseFloat(b) || 0), 0);
      }
    };
  }
});
</script>

<style lang="scss" scoped>
.isSel {
  color: #ffffff;
  background-color: var(--theme-color, #0c186c);
}

.itemBg {
  background-image: linear-gradient(to bottom, #7af, #2e7dff)
}

.itemResult {
  background-image: linear-gradient(to bottom, #ff7782, #f43948)
}

.itemResultBig {
  color: white;
  background-image: linear-gradient(to bottom, #7af, #2e7dff);
}

.itemResultSmall {
  color: white;
  background-image: linear-gradient(to bottom, #ff7782, #f43948);
}

.text-c {
  display: flex;
  justify-content: center;
  justify-items: center;
  align-items: center;
}
</style>
