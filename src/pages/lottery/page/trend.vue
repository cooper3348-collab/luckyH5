<template>
  <view class="f-col w-[100%]  ">
    <scroll-view scroll-x :show-scrollbar="false" v-if="tabs" class="w-[100%] h-[100rpx]">
      <view class="f-row f-a-c f-s h-[100rpx] w-[100%] px-[20rpx] py-[10rpx_0]">
        <view
          class="f-s f-row f-cc p-[8rpx_20rpx] rounded-[60rpx] mr-[10rpx]"
          :class="key == selval.tab ? 'text-[#fff] bg-[var(--theme-color)]' : 'bg-[#eee]'"
          v-for="(tav, key) in tabs"
          @tap="selval.tab = key"
          :key="key"
        >
          {{ $t(tav) }}
        </view>
      </view>
    </scroll-view>
    <view class="f-row f-a-c f-s h-[100rpx] w-[100%] px-[20rpx] py-[0_10rpx]" v-if="tabs">
      <view
        class="flex-1 border-b-[2px] f-row f-cc h-[100%]"
        :class="tav.value == selval.date ? 'text-[var(--theme-color)]' : 'border-[#0000]'"
        v-for="tav in pages"
        @tap="selval.date = tav.value"
        :key="tav.value"
      >
        {{ tav.text }}
      </view>
    </view>
    <scroll-view :scroll-y="true" class="w-[100%] h-[calc(100%-200rpx-var(--umy-nav-bottom))]" :show-scrollbar="false">
      <view class="f-row f-a-c">
        <view class="w-[185rpx] f-s f-col f-a-c fz-12">
          <b class="h-[42rpx] leading-[42rpx]">
            {{ $t('期号') }}
          </b>
          <p
              class="h-[42rpx] leading-[42rpx]"
              v-for="(_p, i) in selval.mPeriodTrend?.Data?.length"
              :key="JSON.stringify(selval.mPeriodTrend.Data[i])"
          >
            {{ selval.mPeriodTrend.PeriodNums[i] }}
          </p>
        </view>
        <scroll-view scroll-x class="w-[calc(100%-185rpx)] h-[100%]" :show-scrollbar="false">
          <div class="f-col fz-12">
            <div class="f-row j-s-e">
              <div class="w-[42rpx] h-[42rpx] f-s text-center" v-for="s in selval.mPeriodTrend?.BetSample" :key="s">
                {{ s }}
              </div>
            </div>
            <div
                class="w-[100%] f-g f-row f-a-c j-s-e"
                style="flex: 1"
                v-for="(_p, i) in selval.mPeriodTrend?.Data?.length"
                :key="JSON.stringify(selval.mPeriodTrend.Data[i])"
            >
                <span
                    v-for="data in selval.mPeriodTrend.Data[i]"
                    :key="JSON.stringify(selval.mPeriodTrend.Data[i]) + data"
                    class="w-[42rpx] h-[42rpx] fz-11 leading-[40rpx] rounded-[42rpx] text-center f-s"
                    :class="{ 'bg-[red] text-[#fff]': data.indexOf(',') > -1 }"
                >
                  {{ +data.replace(',', '') }}
                </span>
            </div>
          </div>
        </scroll-view>
      </view>
    </scroll-view>
  </view>
</template>
<script lang="ts">
// import { t } from '@/i18n';
// import { gameAnime } from '@/utils/anime';
import { lotteryPeriodTrend } from '@/api/lottery';
import { t } from '@/i18n';
import { defineComponent, reactive, watch } from 'vue';

export default defineComponent({
  components: {},
  props: {
    TypCode: { type: String, required: true },
    LotteryCode: { type: String, required: true }
  },
  setup(props) {
    const tabData: { [k: string]: { [k: string]: string } } = {
      SSC: { s0: '<t=万位', s1: '<t=千位', s2: '<t=百位', s3: '<t=十位', s4: '<t=个位' },
      BTSSC: { s0: '<t=万位', s1: '<t=千位', s2: '<t=百位', s3: '<t=十位', s4: '<t=个位' },
      PK10: {
        p0: '<t=第一位',
        p1: '<t=第二位',
        p2: '<t=第三位',
        p3: '<t=第四位',
        p4: '<t=第五位',
        p5: '<t=第六位',
        p6: '<t=第七位',
        p7: '<t=第八位',
        p8: '<t=第九位',
        p9: '<t=第十位'
      },
      C11X5: { s0: '<t=万位', s1: '<t=千位', s2: '<t=百位', s3: '<t=十位', s4: '<t=个位' },
      KLSF: {
        p0: '<t=第一位',
        p1: '<t=第二位',
        p2: '<t=第三位',
        p3: '<t=第四位',
        p4: '<t=第五位',
        p5: '<t=第六位',
        p6: '<t=第七位',
        p7: '<t=第八位'
      },
      KC3: { k0: '<t=和值走势' },
      LUK28: { k0: '<t=和值走势' },
      C3D: { s0: '<t=百位', s1: '<t=十位', s2: '<t=个位' },
      PK6: { p0: '<t=第一', p1: '<t=第二', p2: '<t=第三', p3: '<t=第四', p4: '<t=第五', p5: '<t=第六' }
    };
    const tabs = tabData[props.TypCode];
    const selval = reactive({
      tab: Object.keys(tabs)[0] as any,
      date: 30,
      mPeriodTrend: {} as any
    });

    const pages = [
      { value: 30, text: t('{num}期', { num: 30 }) },
      { value: 50, text: t('{num}期', { num: 50 }) },
      { value: 100, text: t('{num}期', { num: 100 }) }
    ];

    function getPeriodTrend() {
      lotteryPeriodTrend({
        LotteryCode: props.LotteryCode,
        Limit: selval.date,
        Num: +(selval.tab.match(/\d+/)?.[0] || '0'),
        EndAt: undefined,
        StartAt: undefined
      }).then((X) => {
        if (X.status.Code == 'ES_1000') {
          selval.mPeriodTrend = X.data;
        }
      });
    }

    watch(() => [selval.date, selval.tab], getPeriodTrend, { immediate: true });

    return {
      selval,
      tabData,
      pages,
      tabs
    };
  }
});
</script>

<style lang="sass" scoped></style>
