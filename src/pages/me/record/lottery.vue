<script setup lang="ts">
import {type PropType, reactive, ref, watch} from 'vue';
import {lotteryBetList, lotteryByLotteryBetList} from '@/api/lottery';
import {t} from '@/i18n';

import {useUser} from '@/store';
import {formatDateTime} from '@/utils/time';
import {imgSrc} from '@/api/axios';
import {onLoad, onShow} from '@dcloudio/uni-app';
import {goRoute} from '@/utils/route';
import {formatNumber} from "@/utils/loginTypes";

const emits = defineEmits(['update:total']);
const props = defineProps({
  Typ: {
    type: String,
    default: ''
  },
  Code: {
    type: String,
    default: ''
  },
  Mul: {
    type: Number,
    default: 0
  },
  date: {
    type: Array as PropType<Date[]>,
    default: () => [new Date(), new Date()]
  }
});
const mTotal = reactive({Idx: 1, Total: 0, Size: 30});
const list: any = ref([]);
const loading = ref(false);
const finished = ref(false);


const getData = () => {
  if (loading.value) {
    return;
  }
  loading.value = true;
  lotteryByLotteryBetList({
    Page: {
      Idx: mTotal.Idx,
      Size: mTotal.Size
    },
    LotteryCode: props.Code || '',
    TypCode: props.Typ || '',
    LiveMul: props.Mul || undefined,
    StartAt: props.date[0] ? formatDateTime(new Date(props.date[0])) : undefined,
    EndAt: props.date[1] ? formatDateTime(new Date(props.date[1]), true) : undefined
  }).then((res) => {
    loading.value = false;
    if (res.status?.Code === 'ES_1000') {
      const totalOrder = res.data.TotalOrder ||{}
      totalOrder.Total = res.data.Total
      list.value = (res.data?.Rows || []).map((x) => {
        return {
          ...x,
          more: false
        }
      });
      mTotal.Total = res.data.Total;
      emits('update:total', totalOrder);
      if (list.value.length === res.data.Total || res.data.Rows == null) {
        finished.value = true;
      }
    } else {
      // 500 就结束
      finished.value = true;
    }
  });
};


const goDetail = (item: any) => {
  // console.log(item)
  // uni.setStorageSync('lotteryRecordUniDetail', {
  //   ...item,
  //   type: item.TracePeriodNum != undefined ? 1 : 0,
  //   stateName: getStatusName(item),
  //   typeNameR: t(item.TracePeriodNum == undefined ? (item.State == 5 ? '<t=手动撤单' : '<t=普通注单') : '')
  // });
  // goRoute({
  //   url: '/pages/lottery/lotteryRecordDetail'
  // });
  //   router.push({ name: 'lotteryDetail' });
};

const getStatusName = (item: any) => {
  if(item.Bets[0].State==1){
    return t('未结算')
  }
  let cancel=true
  item.Bets.map((x)=>{
    if(!isCancel(x)){
      cancel=false
    }
  })
  if(cancel){
    return t('已取消')
  }
  if(item.ProfitAmount>0){
    return t('盈利')
  }else if(item.ProfitAmount<0){
    return t('亏损')
  }else{
    return t('和')
  }
};

const getStatusInt = (item: any) => {
  if(item.Bets[0].State==1){
    return 1
  }
  let cancel=true
  item.Bets.map((x)=>{
    if(!isCancel(x)){
      cancel=false
    }
  })
  if(cancel){
    return 4
  }
  if(item.ProfitAmount>0){
    return 2
  }else if(item.ProfitAmount<0){
    return 3
  }else{
    return 5
  }
};
const isCancel = (item: any) => {
  return item.State >= 5 && item.State <= 8;
};
const getResultName = (item: any) => {
  if(item.SumBSSP==0){
    return ''
  }
  if(item.SumBSSP==1){
    return t('(大单)')
  }else if(item.SumBSSP==2){
    return t('(小单)')
  }else if(item.SumBSSP==3){
    return t('(大双)')
  }else{
    return t('(小双)')
  }

};
onShow(() => {
  // TODO 分页
  if (uni.getStorageSync("lotteryRecordCancel")) {
    const targetId = uni.getStorageSync("lotteryRecordCancel");
    const index = list.value.findIndex((x: any) => x.Id === targetId);
    if (index !== -1) {
      list.value.splice(index, 1);
    }
    uni.removeStorageSync("lotteryRecordCancel")
  }
});
onLoad((opt: any) => {
  getData();
});

const formatWinFail = (val) => {
  const num = Number(val)
  if (isNaN(num)) return val
  return num > 0 ? `+${num}` : `${num}`
}
const hasLiveMul = (val) => {
  return val !== null && val !== undefined && val !== 0 && val !== '0'
}

const refresh=()=>{
  mTotal.Idx=1
  getData()
}
function sumNum(r: number[]): number {
  if (r?.length === 0 || r == undefined) {
    return 0;
  }
  return r.reduce((a, b) => a + (parseFloat(b) || 0), 0);
}
watch(props.date, refresh);
defineExpose({
  refresh,
});
</script>

<template>
  <view class="lotteryRecord f-col over">
    <view class="empty-content" v-if="list.length == 0">
      <nut-empty></nut-empty>
    </view>
    <view v-else>
      <view v-if="list.length > 0" class="record !pb-[100rpx]">
        <view class="record-item" v-for="(item, index) in list" :key="index" @tap.stop="goDetail(item)">
          <view class="f-row j-s-e mx-[27rpx] pt-[18rpx]">
            <view class="fz-16 text-[#565656]">{{ t('彩票') }}</view>
            <view class="fz-12 text-[white] px-[23rpx] text-c f-row f-a-c rounded-[8rpx]"
                  :class="getStatusInt(item)==1?'wait':getStatusInt(item)==3||getStatusInt(item)==4?'lost':getStatusInt(item)==2?'win':'wait'">
              {{ getStatusName(item) }}
            </view>
          </view>
          <view class="f-row p-r mx-[27rpx] mt-[27rpx] f-a-c j-s-e">
           <view class="f-row f-a-c">
             <view class="bg-[#ae5fff] w-[4rpx] h-[28rpx] rounded-[2rpx]"/>
             <view class="fz-10 text-[#565656] ml-[15rpx]">{{ hasLiveMul(item.LiveMul)?( item.LotteryCodeName + '-' + formatNumber(item.LiveMul)):(item.LotteryCodeName || item.LotteryCode) }}</view>
           </view>
            <view class="f-row f-a-c">
              <view class="fz-10 text-[#565656] ml-[15rpx]">{{ t('期号：  ') + item.PeriodNum }}</view>
            </view>
          </view>
          <view class="f-row p-r mx-[27rpx] mt-[32rpx] f-a-c fz-12 j-s-e" :class="item.more?'text-[#8c96b2]':'text-[#302e2e]'" v-if="hasLiveMul(item.LiveMul)&&item.more">
            <view class="" >{{ item.CreatedAt}}</view>
            <view class="f-row f-a-c" :class="getStatusInt(item)==1?'opacity-0':''">
              <view class="ml-[15rpx]">{{ t('开奖：') + item.OpenResult.replace(',','+')+'='+sumNum(item.OpenResult.split(','))+getResultName(item)  }}</view>
            </view>
          </view>
          <view class="f-col bg-[#e0e4ef] mx-[27rpx] mt-[21rpx] rounded-[13rpx] py-[16rpx] px-[106rpx]" v-if="item.more">
            <view v-for="info in item.Bets" class="f-row f-a-c j-s-e py-[12rpx] fz-14">
              <view class="f-row f-a-c">
                <view>{{info.BetsTr.join('')+':'+info.BetAmount}}</view>
              </view>
              <view :class="info.WinFail<0?'text-[#929dbc]':'text-[#ba0909]'">{{isCancel(info)?t('已取消'):formatWinFail(info.WinFail)}}</view>
            </view>
          </view>
          <view class="f-row fz-12 mx-[27rpx] j-s-e mt-[32rpx] f-a-c  text-[#1e1e1e]">
            <view>{{ t('投注：')+item.BetAmount }}</view>
            <view class="f-row f-a-c" v-if="getStatusInt(item)!=1&&getStatusInt(item)!=4">
              <view>{{ (getStatusInt(item)==5?t('盈利'):(getStatusName(item)) )+ ':' }}</view>
              <view class="ml-[10rpx]" :class="item.ProfitAmount>0?'text-[#b30606]':''">{{ formatWinFail(item.ProfitAmount) }}
              </view>
            </view>
          </view>
          <view class="bg-[#2a2b2c] w-[100%] h-[1rpx] mt-[39rpx] opacity-20"/>
          <view class="py-[29rpx] pb-[25rpx] text-[#8c96b2] fz-13 f-row f-a-c f-cc" @tap.stop="item.more=!item.more">
            <umy-img src="@/static/electric_purple/order_show_more.png" class="w-[38rpx]" v-if="item.more"/>
            <umy-img src="@/static/electric_purple/order_show_more.png" class="w-[38rpx]" v-else/>
            <view class="ml-[10rpx]">{{item.more?t('收起注单'):t('展开注单')}}</view>
          </view>
        </view>
      </view>
    </view>
    <div class="f-row f-cc p-f bottom-[0] pb-[var(--umy-nav-bottom)] bg-[#fff] w-[100%]">
      <nut-pagination
          class="my-[10rpx]"
          v-model="mTotal.Idx"
          @change="getData"
          :page-count="Math.ceil(mTotal.Total / mTotal.Size)"
          v-if="!(mTotal.Idx == 1 && mTotal.Total < mTotal.Size)"
      />
    </div>
  </view>
</template>

<style lang="scss" scoped>
.listArea {
  -webkit-overflow-scrolling: touch;
}

.bg_total_bet {
  background-color: #fff;
  text-align: center;

  p {
    height: 70rpx;
    justify-content: space-between !important;
  }
}

.lotteryRecord {
  .record {
    padding: 16rpx;

    .record-item {
      background-color: #fff;
      border-radius: 40rpx;
      margin-bottom: 16rpx;
    }
  }

  .empty-content {
    height: 100%;
  }
}

.win {
  background-image: linear-gradient(to top, #ffc756, #fc7826);
}

.lost {
  background-image: linear-gradient(to top, #b5bcd9, #828ec8);
}

.wait {
  background-image: linear-gradient(to top, #b163ff, #c331f6);
}

.orange .bg-\[\#ae5fff\] {
  background-color: #fc5800 !important;
}
</style>
