<template>
  <div class="f-col f-a-c w-[100%]  j-s-e">
    <div class="f-row h-[88rpx] w-[100%] f-s">
      <div
        class="h-[80rpx] w-[50%] f-row f-cc rounded-[12rpx] butTyp"
        v-for="item in tabs"
        :key="item.tabId"
        :class="{ isSel: item.tabId == tabValue }"
        @tap.stop="tabValue = item.tabId"
      >
        {{ $t(item.name) }}
      </div>
    </div>
    <scroll-view scroll-y class="f-g f-col w-[100%]" style="height: 60vh">
      <div class="f-col f-a-c" v-if="!data.Periods?.length">
        <div class="none_box w-[540rpx] h-[320rpx] mt-[20rpx]"></div>
        <p class="mt10 fz-13">{{ $t('暂无数据') }}</p>
      </div>
      <div class="w-[100%] h-[100%]" v-else>
        <div
          class="f-row f-a-c w-[100%] p-[24rpx] rounded-[20rpx] bsall mt-[16rpx] mb-[16rpx] itembg"
          v-for="d in data.Periods"
          :key="d.OrderId"
          @tap.stop="goDetail(d)"
          style="border: 1px #f5f5f5 solid"
        >
          <umy-img :src="`/static/lottery/typeicon/${lotteryImgbgs[d.LotteryCode]}`" class="w-[64rpx] h-[64rpx] mr-[16rpx] f-s" />
          <!-- <i class="w-[64rpx] h-[64rpx] mr-[16rpx] f-s" :lottery_typeicon="lotteryImgbgs[d.LotteryCode]"></i> -->
          <div class="f-col f-s f-g">
            <b class="fz-14">{{ d.LotteryCodeName }}</b>
            <span class="fz-12" style="opacity: 0.6">{{ d.OrderId }}</span>
            <b class="fz-12">{{ [d.PlayTypName, d.PlaySubTypName,d.BetsTr.join('')].join('-') }}</b>
          </div>
          <div class="f-col f-a-e f-s flex-1">
            <span>{{ getStatusName(d) }}</span>
            <div class="f-row f-a-c">
              <img :src="chooseItemUrl(d.Currency)" alt="" class="w-[32rpx] h-[32rpx] mr-[8rpx]" /><span>{{
                d.State == 1 || d.State == 5 ? d.BetAmount : d.WinFail
              }}</span>
            </div>
          </div>
        </div>
        <div class="h-[50rpx] f-row"></div>
      </div>
    </scroll-view>
    <nut-pagination
      class="f-s  mx-[auto]"
      v-model="data.Idx"
      :total-items="data.Total"
      :show-page-size="4"
      mode="simple"
      @change="getLotteryPeriod"
    />
  </div>
</template>

<script lang="ts" setup>
import { lotteryBetList } from '@/api/lottery';
// import { ItemResult } from ".";
import { onMounted, ref, reactive, watch, computed } from 'vue';
// import { useRoute, useRouter } from 'vue-router';
// import {type Ref, toRef } from 'vue';
// import { lotteryImgbgs } from '..';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { lotteryImgbgs } from '@/pages/view/casino/component';
import { imgSrc } from '@/api/axios';
import { getBasket } from './basket';
import { goRoute } from '@/utils/route';
const { reqData } = getBasket();
// const query = toRef(useRoute(), 'query') as Ref<{
//   Code: string;
// }>;
const userStore = useUser();
const chooseItemUrl = computed(() => (Currency: string) => imgSrc(userStore.wallet.find((wallet) => wallet.Code == Currency)?.Image));
const data = reactive<{
  Loading?: number;
  Total: number;
  Idx: number;
  Periods: OLotteryBetList[];
}>({ Total: 0, Periods: [], Idx: 1 });

const tabs = [
  { name: '未结注单', tabId: 1 },
  { name: '已结注单', tabId: 2 }
];
// const router = useRouter();
async function goDetail(item: any) {
  uni.setStorageSync('lotteryRecordUniDetail', {
    ...item,
    type:0,
    stateName: getStatusName(item)
  });
  goRoute({
    url: '/pages/lottery/lotteryRecordDetail'
  });
  // router.push({ name: 'lotteryDetail' });
}
const statusList3: { [k in number]: string } = {
  1: '未结算',
  2: '输',
  3: '赢',
  4: '和',
  5: '已取消'
};
const getStatusName = (item: any) => {
  if (item.AwardLevel !== '' && item.AwardLevel !== undefined) {
    return item.AwardLevel;
  }
  return t(statusList3[item.State]);
};
const tabValue = ref(tabs[0].tabId);

watch(tabValue, () => {
  // data.Idx = 1;
  getLotteryPeriod();
});
function getLotteryPeriod() {
  if (data.Loading) {
    clearTimeout(data.Loading);
    return;
  }
  data.Loading = setTimeout(async () => {
    data.Periods = [];
    const res = await lotteryBetList({
      Page: { Idx: data.Idx, Size: 10 },
      State: tabValue.value,
      LotteryCode: reqData.value.LotteryCode
    });
    if (res.status.Code == 'ES_1000') {
      data.Periods = res.data.Rows;
      data.Total = res.data.Total;
    }
    delete data.Loading;
  }, 500);
}
onMounted(getLotteryPeriod);
</script>

<style lang="scss" scoped>
.dark {
  .butTyp {
    background-color: #f5f5f5;
    color: #333;
    &.isSel {
      background: linear-gradient(90deg, #b9a37a 0%, #a28f6a 100%);
      color: #fff;
    }
  }
  .itembg {
    background-color: #b9a37a59;
    border-color: #b9a37a88 !important;
  }
}
.dark_green {
  .butTyp {
    background-color: #f5f5f5;
    color: #333;
    &.isSel {
      background: linear-gradient(90deg, #c9fc01 0%, #a4fc01 100%);
      color: #fff;
    }
  }
  .itembg {
    background-color: #a4fc0159;
    border-color: #a4fc0188 !important;
  }
}
.butTyp {
  scale: 0.86;
  background-color: #f5f5f5;
  color: #333;
  &.isSel {
    background: var(--theme-color, #0c186c);
    color: #fff;
  }
}
.overy {
  overflow: hidden auto;
  -webkit-overflow-scrolling: touch;
  .none_box {
    // background-image: url(@/assets/images/lottery/none.png);
    background-size: 100%;
  }
}
</style>
