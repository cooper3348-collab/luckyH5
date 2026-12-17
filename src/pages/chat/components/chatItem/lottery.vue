<template>
  <view class="p-r w-[100%] h-[var(--layout-view-h)] bg-[#eee]">
    <view class="h-[10rpx] bg-[#fff]" />
    <nut-tabs
      v-if="mLot && mLot.getBetTabs(true).length"
      custom-class="h-[calc(100%-20rpx)]"
      style="--nut-tabs-horizontal-tab-line-color: #0000; --nut-tabs-titles-background-color: #fff"
      :title-gutter="0"
      :ellipsis="false"
      v-model="mLot.tabObjs.tabsel"
    >
      <!-- 上方滚动tab -->
      <template #titles>
        <div class="f-row w-[100%] h-[100%] bg-[#eee]">
          <scroll-view
            scroll-with-animation
            :scroll-into-view="'tab_' + mLot.tabObjs.tabsel"
            scroll-x
            class="w-[100%] h-[100%] px-[10rpx] bg-[#fff] rounded-[0_0_30rpx_30rpx]"
          >
            <div class="f-row f-a-c h-[100%]">
              <view
                v-for="item in mLot.getBetTabs(true)"
                :key="item.TypCode"
                :id="'tab_' + item.TypCode"
                class="w-[144rpx] f-col f-s f-a-c f-j-s h-[100%]"
                @tap="onTabClick(item.TypCode)"
              >
                <umy-img
                  :src="item.Image ? imgSrc(item.Image) : 'src/static/lottery/typeicon/' + lotteryImgbgs[item.TypCode]"
                  class="w-[108rpx] h-[72rpx]"
                />
                <view class="fz-14 mt-[10rpx]" :class="mLot.tabObjs.tabsel === item.TypCode ? 'text-[#000] font-[600]' : 'text-[#666]'">
                  {{ item.Name }}
                </view>
              </view>
            </div>
          </scroll-view>
        </div>
      </template>

      <!-- 下方内容滚动 -->
      <nut-tab-pane class="h-[100%] bg-[#eee]">
        <scroll-view scroll-y class="w-[100%] h-[100%] p-r" :scroll-into-view="contentViewId" @scroll="onContentScroll">
          <div class="f-col py-[20rpx]">
            <view class="bg-[#fff] mb-[20rpx] rounded-[40rpx]" v-for="data in mLot.getAllPeriodLis" :id="'group_' + data.Code" :key="data.Code">
              <!-- 分组标题加 ID -->
              <view :id="'groupTitle_' + data.Code" class="fz-16 text-[var(--theme-color-txt,#000)] mt-[20rpx] ml-[20rpx]">
                {{ data.Name }}
              </view>
              <open-card
                v-for="item in data.list"
                :key="item.LotteryCode"
                :order="mLot.getPeriod(item.LotteryCode).PeriodNo"
                @tap="toBet({ LotteryCode: item.LotteryCode, TypCode: item.TypCode })"
                :title="mLot.getPeriod(item.LotteryCode).Name"
                :src="'src/static/lottery/typeicon/' + lotteryImgbgs[item.LotteryCode]"
                :time="mLot.getPeriod(item.LotteryCode).endTime || 0"
              />
            </view>
          </div>
        </scroll-view>
      </nut-tab-pane>
    </nut-tabs>

    <view v-else class="h-[300rpx] f-row f-cc">
      <uni-load-more status="loading"></uni-load-more>
    </view>
  </view>
</template>

<script lang="ts">
import { onHide, onShow } from '@dcloudio/uni-app';
import { defineComponent, ref, getCurrentInstance, nextTick, onMounted } from 'vue';
import { useLottery } from '@/store';
import { imgSrc } from '@/api/axios';
import { lotteryImgbgs } from '@/pages/view/casino/component';
import openCard from './openCard.vue';
import { goRoute } from '@/utils/route';

export default defineComponent({
  components: { openCard },
  props: { showTitle: { type: Boolean, default: true } },
  setup(props) {
    const mLot = useLottery();
    const drawIframe = ref();
    const contentViewId = ref('');
    const isClickingTab = ref(false);
    const groupPositions = ref<{ id: string; top: number }[]>([]);

    onShow(() => {
      mLot.apiLotteryPeriod();
      mLot.apiLotteryTaps();
      mLot.startAnimeCountDown();
    });
    onHide(() => {
      mLot.stopAnimeCountDown();
    });

    // 缓存分组偏移量
    onMounted(() => {
      nextTick(() => {
        const instance = getCurrentInstance();
        uni
          .createSelectorQuery()
          .in(instance?.proxy)
          .selectAll('[id^="groupTitle_"]')
          .boundingClientRect((res) => {
            groupPositions.value = res.map((r) => ({ id: r.id, top: r.top }));
          })
          .exec();
      });
    });

    function toBet(item: { TypCode: string; LotteryCode: string }) {
      goRoute('/pages/lottery/oddbet', item);
    }

    function onTabClick(typCode: string) {
      isClickingTab.value = true;
      mLot.tabObjs.tabsel = typCode;
      contentViewId.value = 'group_' + typCode;
      setTimeout(() => (isClickingTab.value = false), 300);
    }

    // 滚动监听，使用缓存偏移量计算当前分组
    function onContentScroll(e) {
      if (isClickingTab.value) return;
      const scrollTop = e.detail.scrollTop;
      // 倒序找到第一个 scrollTop >= top 的分组
      for (let i = groupPositions.value.length - 1; i >= 0; i--) {
        if (scrollTop >= groupPositions.value[i].top - 10) {
          const code = groupPositions.value[i].id.replace('groupTitle_', '');
          if (mLot.tabObjs.tabsel !== code) mLot.tabObjs.tabsel = code;
          break;
        }
      }
    }

    return {
      drawIframe,
      imgSrc,
      mLot,
      lotteryImgbgs,
      toBet,
      showTitle: props.showTitle,
      contentViewId,
      onTabClick,
      onContentScroll
    };
  }
});
</script>

<style lang="scss" scoped>
:deep(.nut-tabs) {
  --nut-tabs-horizontal-titles-height: 140rpx;
  --nut-tab-pane-background: #eee;
  .nut-tabs__content {
    height: calc(100% - var(--nut-tabs-horizontal-titles-height));
  }
  .nut-tab-pane {
    padding: 0 0;
  }
}
</style>
