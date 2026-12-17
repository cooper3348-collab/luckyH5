<template>
  <div class="f-col text-[#000] w-[100%] h-[100%] over">
    <view class="h-[20rpx] bg-[#eee]" v-show="!hideType" />
    <div class="f-row f-cc" v-show="!items.length">
      <uni-load-more status="loading" />
    </div>
    <scroll-view
      scroll-y
      scroll-with-animation
      id="lottery_scrollView"
      :scroll-into-view="'content-' + act"
      :show-scrollbar="false"
      @scroll="
        (e) => {
          e.detail.scrollTop > 0 && $emit('posList');
        }
      "
      class="top-area w-[100%_!important] h-[100%]"
    >
      <view class="px-[24rpx] mt-[4rpx]" v-for="item in items" :key="item.Code" :id="'content-' + item.Code">
        <view class="fz-16 text-[#000] mt-[20rpx] f-row f-a-c">
          <umy-img class="h-[46rpx] mr-[10rpx]" :src="getLotteryIcon(item.Code)" :defaultImg="defaultImage" v-if="item.Code != 'HOT'" />
          <umy-img v-else class="h-[46rpx] mr-[10rpx]" src="src/static/home/tabs/hot02.png" :defaultImg="defaultImage" />

          <view>
            {{ item.Name }}
          </view>
        </view>
        <view class="grid grid-cols-2 gap-[10rpx] mt-[20rpx] pb-[20rpx]">
          <view
            class="item p-[20rpx] f-row rounded-[16rpx] border border-[#fbe7c6] relative min-h-[120rpx]"
            :key="data.Code"
            v-for="data in item.List"
            @tap="clickToItem(data)"
          >
            <view class="f-col">
              <view class="fz-13 text-[#000]">
                {{ data.Name }}
              </view>
              <view class="f-row mt-[8rpx] f-a-c">
                <umy-fps class="fz-14" :time="data.endTime" />
              </view>
              <view class="fz-11 text-[#898c99]" v-if="!hideType">
                {{ $t('最高奖金') + parseInt(data.MaxBonus + '').toLocaleString() }}
              </view>
            </view>
            <view class="absolute right-[20rpx]">
              <view class="w-[80rpx] h-[80rpx] rounded-[80rpx] over p-r" v-if="data.Image != ''">
                <umy-img :src="imgSrc(data.Image)" class="w-[80rpx] h-[80rpx]" :defaultImg="defaultImage" />
                <view v-if="mLotData.isLotteryInMaintain(data.Code)"
                      class="p-a left-[0] right-[0] top-[0] bottom-[0] rounded-[80rpx] bg-[rgba(0,0,0,0.55)] f-row f-cc  f-a-c pointer-events-none">
                  <umy-img class="w-[44rpx] h-[44rpx]" src="/static/home/icon/maintain.png" />
                </view>
              </view>
              <view class="p-r" v-else>
                <image class="w-[80rpx] h-[80rpx] rounded-[80rpx] over" mode="aspectFill" :src="getIcon(data.Code)" />
                <view v-if="mLotData.isLotteryInMaintain(data.Code)"
                      class="p-a left-[0] right-[0] top-[0] bottom-[0] rounded-[80rpx] bg-[rgba(0,0,0,0.55)]  f-row f-cc  f-a-c pointer-events-none">
                  <umy-img class="w-[44rpx] h-[44rpx]" src="/static/home/icon/maintain.png" />
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </div>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import { openOther } from '@/utils/openOther';
import { defineComponent, ref, onDeactivated, computed, onUnmounted, getCurrentInstance, onMounted, reactive, nextTick, watch } from 'vue';
import type { PropType } from 'vue';
import { t } from '@/i18n';
import defaultImage from '@/static/home/icon/PG.png';
import { lotteryImgbgs } from '@/pages/view/casino/component/index';
// import { lotteryList, lotteryState } from '@/api/lottery';
import { onHide, onShow } from '@dcloudio/uni-app';
import { goRoute } from '@/utils/route';
import { useLottery, useLotteryData } from '@/store';
interface OLotteryItem {
  Name: string;
  Code: string;
  Image: string;
  List: OLotteryList[];
}

export default defineComponent({
  props: {
    items: {
      type: Object as PropType<OGameRowDataPlatList[]>,
      required: true
    },
    across: {
      type: Boolean
    },
    searchKey: {
      type: String,
      default: '' // 默认值为空字符串
    },
    selectKey: {
      type: String,
      default: '' // 默认值为空字符串
    },
    hideType: {
      type: Boolean,
      default: false
    }
  },
  setup(props, context) {
    const act = ref('');

    function getIcon(title: string) {
      return `/src/static/lottery/typeicon/${lotteryImgbgs[title]}`;
    }
    function getLotteryIcon(title: string) {
      return `/src/static/home/icon/${title}.png`;
    }
    function clickToItem(item: OLotteryList) {
      const m = mLotData.getMaintainByLotteryCode(item.Code);
      if (m) {
        uni.showToast({ icon: 'none', title: m.Text || t('维护中') });
        return;
      }
      goRoute('/pages/lottery/oddbet?' + `TypCode=${item.TypCode}&LotteryCode=${item.Code}`);
    }


    const mLot = useLottery();
    const mLotData = useLotteryData();
    mLotData.apiLotteryMaintain().then();
    onShow(() => {
      mLot.startAnimeCountDown(undefined, false).then(() => {
        setTimeout(() => {
          nextTick(() => {
            if (props.selectKey != '') {
              act.value = props.selectKey;
            }
          });
        }, 1000);
      });
    });
    onHide(() => {
      mLot.stopAnimeCountDown();
    });

    // const list = ref([] as OLotteryList[]);
    const getList = computed(() => {
      if (props.searchKey == '') {
        return mLot.LotteryList;
      }
      return mLot.LotteryList.filter((x) => x.Name.includes(props.searchKey));
    });

    const items = computed(
      () =>
        [
          ...props.items.map((x) => {
            return {
              List: getList.value.filter((listX) => listX.TypCode == x.Code&&(listX.Code!='LHC_003'&&listX.Code!='LHC_001')),
              Name: x.Name,
              Code: x.Code,
              Image: getIcon(x.Code)
            };
          })
        ].filter((x) => x.List.length > 0) as OLotteryItem[]
    );

    return {
      imgSrc,
      act,
      clickToItem,
      getIcon,
      items,
      mLotData,
      // list,
      jumpPage: openOther,
      defaultImage,
      getLotteryIcon
      // observerFun,
      // clickBut
    };
  }
});
</script>

<style scoped lang="scss">
.item {
  background-image: linear-gradient(to left, #f9eddc, #fff);
}
:deep(.nut-countdown__content) {
  color: #000;
  font-size: 28rpx;
}
</style>
