<template>
  <view class="f-col h-[100%] w-[100%]  over">
    <view class="f-row f-a-c f-s h-[100rpx] w-[100%] px-[20rpx] py-[10rpx]">
      <view class="left f-g f-row f-a-c h-[100%]">
        <view
          class="flex-1 border-b-[2px] f-row f-cc h-[100%]"
          :class="tav.tab == selval.showTyp ? 'text-[var(--theme-color)]' : 'border-[#0000]'"
          v-for="tav in tabs"
          @tap="selval.showTyp = tav.tab"
          :key="tav.tab"
        >
          {{ $t(tav.name) }}
        </view>
      </view>
      <view class="right f-s w-[220rpx] h-[100%] f-row f-a-c f-j-e">
        <slot>
          <uni-data-select v-model="selval.pagenum" :localdata="pages" @change="upPage" v-if="rightTyp == 'page'" />
          <view class="f-row f-cc w-[160rpx] h-[60rpx] text-[#000] rounded-[10rpx]" @tap="tigRef.open()" v-else>
            {{ $t('标记') }} <uni-icons type="gear" color="#fff" size="32rpx" />
          </view>
        </slot>
        <uni-popup ref="tigRef" type="center">
          <view class="h-[35vh] p-[20rpx] bg-[#fff] f-col f-a-c j-s-e w-[60vw] fz-12">
            <b class="fz-15 p-r w-[100%] text-center h-[42rpx]">
              {{$t('标记')}}
              <span class="p-a right-[0] fz-13 font-[400] f-row f-cc text-[red] top-[0]" @tap="selval.showTip = {}">{{$t('清空')}}</span>
            </b>
            <scroll-view scroll-y class="py-[20rpx] h-[calc(100%-102rpx)] w-[100%]">
              <div class="f-row f-w w-[100%]">
                <view class="w-[calc(100%/6)] h-[54rpx] f-s f-cc mb-[20rpx] f-row" v-for="item in signs[TypCode]" :key="item">
                  <view
                    class="f-row mr-[4rpx] p-r f-cc fz-12 f-s h-[54rpx] leading-[24rpx] font-[600] bg-size-[100%,100%]"
                    :style="{
                      opacity: selval.showTip[item] ? 1 : 0.6
                    }"
                    @tap="selval.showTip[item] = !selval.showTip[item]"
                  >
                    <umy-img class="p-a h-[54rpx]" :src="imgitem(+item).src"></umy-img>
                    <span class="p-r z-2" v-if="TypCode != 'PK6' && TypCode != 'KC3'">
                      {{ item }}
                    </span>
                  </view>
                </view>
              </div>
            </scroll-view>
            <nut-button type="info" class="f-s" block style="height: 60rpx" @tap="tigRef.close()">{{ $t('完成') }}</nut-button>
          </view>
        </uni-popup>
      </view>
    </view>
    <view class="h-[148rpx] p-[10rpx_30rpx_10rpx] f-row f-a-c j-s-e" v-if="showTime">
      <view class="f-col">
        <span class="fz-14"> {{ $t('{num}期', { num: stateLoop?.state.Period || '----' }) }}</span>
        <!-- <span class="TNum fz-26">
          {{ stateLoop?.CountDown?.strTime || '00:00:00' }}
        </span> -->
        <umy-fps :time="stateLoop?.CountDown?.endDate || 0" class="TNum fz-26" />
        <!-- <umy-countdown style="margin: 0" :text="stateLoop?.CountDown?.strTime || '00:00:00'" :height="52" :fontSize="52" :width="180" /> -->
      </view>
      <nut-button type="primary" @tap="betOdd" style="line-height: 64rpx; height: 64rpx; border-radius: 8rpx; padding: 0 20rpx; font-size: 26rpx">
        {{ $t('马上投注') }}
      </nut-button>
    </view>
    <view class="f-col  h-[calc(54vh-188rpx)] flex-1">
      <scroll-view scroll-y class="w-[100%] h-[100%]">
        <div class="f-col px-[10rpx]">
          <component
            class="p-[10rpx]"
            v-for="item in stateLoop?.PeriodData?.Periods || []"
            :key="item.Id"
            :is="item.TypCode"
            :BsBorder="stateLoop?.PeriodData.BsBorder"
            :SumBsBorder="stateLoop?.PeriodData.SumBsBorder"
            :result="item.Result"
            :time="item.OpenAt"
            :issue="item.PeriodNo"
            showLeft
            :showTyp="selval.showTyp"
            :showTip="selval.showTip"
          />
        </div>
      </scroll-view>
    </view>
  </view>
</template>
<script lang="ts">
import { t } from '@/i18n';
import { gameAnime, type StateLoopData } from '@/utils/anime';
import { computed, defineComponent, reactive, ref, watch, type PropType } from 'vue';
import * as resultDom from '../components/result/doms';
import { imgitemBg, signs, tabTyps } from '../components/result';
import { goRoute } from '@/utils/route';
import { onHide } from '@dcloudio/uni-app';

export default defineComponent({
  components: { ...resultDom },
  props: {
    TypCode: { type: String, required: true },
    LotteryCode: { type: String, required: true },
    rightTyp: { type: String as PropType<'page' | 'tip'>, default: 'page' },
    showTime: { type: Boolean, default: true },
    stateLoop: { type: Object as PropType<StateLoopData> }
  },
  setup(props, ctx) {
    const selval = reactive({
      showTyp: 'number',
      pagenum: 30,
      showTip: {} as { [k in any]: boolean }
    });
    const tigRef = ref();

    let localStateLoop: StateLoopData | null = null;
    let upPage = () => {
      ctx.emit('upPage');
    };
    if (!props.stateLoop) {
      const { stateLoop, updateSize, removeAnime } = gameAnime(
        props.TypCode,
        props.LotteryCode,
        "",
        (date) => {
          ///开始动画
          setTimeout(() => {
            try {
            } catch {}
          }, (date || 0.5) * 1000);
        },
        (state) => {
          ///结束动画
          updateSize(selval.pagenum);
        }
      );
      localStateLoop = stateLoop;
      upPage = () => updateSize(selval.pagenum);
      onHide(() => {
        removeAnime();
      });
    }
    const stateLoopData = computed(() => props.stateLoop ?? localStateLoop);

    const pages = [
      { value: 30, text: t('{num}期', { num: 30 }) },
      { value: 50, text: t('{num}期', { num: 50 }) },
      { value: 100, text: t('{num}期', { num: 100 }) }
    ];

    function imgitem(num: number = 0) {
      const c = props.TypCode as keyof typeof imgitemBg;
      return imgitemBg[c](num) || { src: 'src/static/lottery/typeicon/Hei.png' };
    }

    watch(
      () => stateLoopData.value?.state?.LotteryName,
      (T: any) => {
        T && ctx.emit('upTitle', T);
      }
    );
    watch(
        () =>props.stateLoop,
        (T: any) => {
          console.log(props.stateLoop)
        }
    );

    return {
      tabs: tabTyps[props.TypCode],
      pages,
      selval,
      upPage,
      tigRef,
      stateLoop: stateLoopData,
      imgitem,
      signs,
      betOdd() {
        goRoute('/pages/lottery/oddbet', { TypCode: props.TypCode, LotteryCode: props.LotteryCode });
      }
    };
  }
});
</script>

<style lang="sass" scoped></style>
