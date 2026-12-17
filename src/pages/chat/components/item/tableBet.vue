<template>
  <nut-popup
      v-model:visible="popupIndex"
      pop-class="!bg-[#ECEDF5] !max-h-[70%] h-full"
      :z-index="4000"
      position="bottom"
  >
    <div class="f-col h-full " >
      <div class="f-row j-s-e f-a-c px-[20rpx] py-[10rpx] bg-[white]">
        <div class="f-row f-a-c" @tap="popupIndex = false">
          <nut-icon name="triangle-down" custom-color="#65a4f6"/>
          <div class="text-[#65a4f6] fz-13">
            {{ $t('收起') }}
          </div>
        </div>
        <div class="f-row fz-12 bg-[#e6e6ee] rounded-[6rpx] p-[4rpx]">
          <div class="px-[23rpx] py-[10rpx] "
               :class="[showIndex==0?'text-[#65a4f6] rounded-[6rpx] bg-[white]':'text-[#acafc1] ']" @tap="showIndex=0">
            {{ $t('热门玩法') }}
          </div>
          <div class="px-[23rpx] py-[10rpx] "
               :class="[showIndex==1?'text-[#65a4f6] rounded-[6rpx] bg-[white]':'text-[#acafc1] ']" @tap="showIndex=1">
            {{ $t('数字玩法') }}
          </div>
        </div>
        <view class="f-row f-a-c">
          <uni-icons type="help-filled" color="#858BA4 !important" size="20"/>
          <view class="text-[#363739] fz-13" @tap="goInfo">{{ $t('桌投说明') }}</view>
        </view>

      </div>
      <scroll-view scroll-y class="overflow-y-auto flex-1 mt-[20rpx] bg-[#ECEDF5] " :class="disabled?'opacity-50 pointer-events-none':''">
        <div class="grid grid-cols-4 gap-[8px]  mx-[12rpx] pb-[20rpx]">
          <div
              v-for="(item, index) in getOddList"
              :key="`${showIndex}-${index}`"
              @tap="()=>clickItem(item)"
              class="rounded-[16rpx] py-[12rpx] px-[10rpx]  f-col item"
              :class="[
        'text-center',
        index < 4&&showIndex==0 ? 'col-span-2' : 'col-span-1',
        index < 4 ? 'relative' : '',
        isBasket(item.PlayCode,  getPlayTyp[0])?'selBg':''
      ]"
          >
            <div class="text-[#2a2b2a] fz-15 name font-[700]">
              {{ item.Name }}
            </div>
            <div class="text-[#2a2b2ab5] fz-12 odd" v-if="!isBasket(item.PlayCode,  getPlayTyp[0])">
              {{ item.Odd }}
            </div>
            <div class="text-[#ffffff] bg-[#469afe] fz-12 odd w-[auto] mx-[auto] px-[5rpx]" v-else>
              {{ getBasketsValue(item.PlayCode) }}
            </div>
            <div class="f-row j-s-e text-[#6880a3] bottom">
              <div class="f-row f-a-c">
                <umy-img src="@/static/lottery/bet_num.svg"/>
                <div class="fz-8">{{ item.BetNum }}</div>
              </div>
              <div class="f-row f-a-c">
                <umy-img src="@/static/lottery/amout_num.svg"/>
                <div class="fz-8">{{ item.Amount }}</div>
              </div>
            </div>
          </div>
        </div>
      </scroll-view>

      <div class="bet_bottom f-col shrink-0 pb-safe" :class="disabled?'opacity-50 pointer-events-none':''">
        <div class="f-row f-a-c">
          <view
              class="fz-10 f-row f-cc   rounded-[8rpx] flex-1 border-1 mr-[11rpx] h-[54rpx]"
              :class="fallIndex==index?'bg-[#58b7f6] text-[#fff] border-[#58b7f6]':'bg-[white] border-[#d5d7e8] text-[#63a3f7]'"
              @tap.stop="setMoney(but);fallIndex=index"
              v-for="(but, index) in mButs"
              :key="but"
          >
            {{ but!=t('梭哈')?mUser.user.Unit:'' }}
            {{ but }}
          </view>
          <view class="bg-[white] border-[#d5d7e8] border-1 flex-1 f-row f-j-c  rounded-[8rpx] h-[54rpx]" @tap.stop="clickShowQuick">
            <uni-icons type="gear-filled" size="20" color="#858BA4 !important"/>
          </view>

        </div>
        <div class="fz-10 textbasket  f-row p-r w-[100%] f-a-c j-s-e text-[#000] mt-[12rpx]">
          <view @tap.stop="clickShowDetail"
                class="bg-[#ebecf5] text-[#49494a] border-1 f-row border-[#c6c8e1] px-[17rpx] py-[20rpx] flex-1 rounded-[8rpx] f-a-c">
            <view>
              {{ $t('已投') }}
            </view>
            <view class="text-[#df1a1a] mx-[2rpx]">
              {{ nowOrder.length }}
            </view>
            <view> {{ $t('单,共') }}</view>
            <b  class="mr-[2rpx]"> {{ mUser.user.Unit }}</b>
            <b v-numfmt="nowOrderTotal" class="text-[#df1a1a] ml-[2rpx]"/>
            <uni-icons class="ml-[auto]" type="right" color="#49494a75 !important"/>
          </view>
          <view
              class="mx-[12rpx] bg-[#ebecf5] border-1 border-[#c6c8e1] text-[#404040e3] fz-15 px-[25rpx] py-[16rpx] rounded-[8rpx]"
              @tap.stop="clear"
          >
            {{ $t('清空') }}
          </view>
          <nut-button
              class="!bg-[#58b7f6] border-1 border-[#c6c8e1] !text-[white] fz-15 px-[25rpx] !pt-[10rpx] !pb-[14rpx] !rounded-[8rpx]"
              :loading="loadingBet"
              :disabled="basketsLen == 0 ||basketsVal.lessThanOrEqualTo(0)"
              @tap="bet"
          >
            {{ $t('确认投注') }}
          </nut-button>
        </div>
      </div>
    </div>
  </nut-popup>
  <nut-popup
      v-model:visible="showDetail"
      @close="showDetail = false"
      pop-class="!bg-[white] !max-h-[60%]"
      :z-index="400002"
      round
  >
    <div class="f-col p-[10rpx]">
      <div class="f-row w-[100%] px-[24rpx] pt-[30rpx] pb-[12rpx]" v-for="(se, basketId) in basketsArrs"
           :key="se.code">
        <div class="f-col  f-s f-cc mx-[40rpx] w-[80rpx]">
          <span class="fz-12 sel_cname_p">{{ mSelNume(se.code).cName || '--' }}</span>
        </div>
        <div class="f-row">
          <div
              class="h-[80rpx] w-[360rpx] rounded-[10rpx] pr-[8rpx] pl-[20rpx] text-n-c f-row f-a-c bodertext fz-16 p-r"
          >
            <b class="numBet f-row">
              <nut-input
                  type="number"
                  autocomplete="off"
                  @focus=" (se.value = +se.value || ''), (fastAll = '')"
                  v-model="se.value"
                  :placeholder="$t('投注金额')"
                  @input="(t, e) => (se.value = formatToTwoDecimals(e.detail.value) || '')"
                  class="p-[0] m-[0] numcell bg-[#fff0]"
              ></nut-input>
            </b>
          </div>
        </div>
        <div class="f-col ml-10 f-j-c f-a-e f-s">
          <umy-img src="@/static/lottery/chat_bet_close.svg" @tap.stop="delItem(se)"/>
        </div>

      </div>
    </div>
  </nut-popup>
  <nut-popup v-model:visible="showBalance" @close="showBalance = false" pop-class="!bg-[white] w-[80%] !p-[0] !max-h-[60%]"  round :z-index="4004">
    <view class="pop_top w-[245rpx] h-[8rpx] ml-[auto] mr-[auto]"/>
    <div class="f-col   f-a-c">
      <b class=" fz-15 text-[#000] font-[700] mt-[50rpx]">{{ $t('钱包余额不足,请前往充值') }}</b>
      <view class="f-row w-full border-t-1 border-[#cdd1df] mt-[50rpx] f-a-c h-[100rpx]">
        <view class="flex-1 text-center h-full f-row f-cc" @tap.stop="showBalance=false">{{$t('取消')}}</view>
        <view  class="flex-1 text-center border-l-1 border-[#cdd1df] h-full f-row f-cc text-[#68a6f7]" @tap.stop="showBalance=false;emits('update:goRecharge')">{{$t('前往充值')}}</view>
      </view>
    </div>
  </nut-popup>
  <nut-popup v-model:visible="showQuick" @close="showQuick = false"  position="bottom" pop-class="!bg-[white] w-[80%] !p-[0] h-[calc(100%-var(--umy-bar-top))]"   :z-index="4002">
    <view class="f-row j-s-e f-a-c px-[20rpx] py-[20rpx] pop_title text-[white]">
      <view class="f-row f-a-c" @tap="hideQuick">
        <uni-icons type="left" color="#ffffff !important"/>
      </view>
      <view class="f-row fz-16 ">
        {{$t('设置筹码金额')}}
      </view>
      <view class="f-row f-a-c " @tap.stop="clickQuickDe">
        <view class=" fz-13" >
          {{$t('恢复默认')}}
        </view>
      </view>
    </view>
    <view class="fz-12 text-[#4a4c4f] ml-[20rpx]  mt-[20rpx]">{{$t('设置上场筹码(可添加')+(6-editMButs.length)+t(')')}}</view>
    <view class="f-row py-[40rpx] px-[20rpx] ">
      <view v-for="(item,index) in editMButs" class="p-r w-[calc(100%/6-20rpx)] mx-[10rpx] mb-[20rpx]">
        <view class="text-center f-j-c  border-1 border-[#e4e5f1] rounded-[10rpx] fz-12 text-[#000]  py-[10rpx] bg-[#F2F3FA]">{{item}}</view>
        <umy-img src="/src/static/chat/chat_table_quick_del.png" class="w-[30rpx] h-[30rpx] p-a right-[-10rpx] top-[-10rpx]" v-if="item!=''" @tap.stop="clickEditMBut(item,index)"/>
      </view>
    </view>
    <view class="fz-12 text-[#4a4c4f] ml-[20rpx]">{{$t('未上场筹码')}}</view>
    <view class="flex flex-wrap py-[40rpx] px-[20rpx]">
      <view
          v-for="(item, index) in noSelect"
          :key="index"
          @tap.stop="clickQuickItem(item,index)"
          class="relative w-[calc(100%/6-20rpx)] mx-[10rpx] mb-[20rpx]"
      >
        <view
            class="text-center border border-[#e4e5f1] rounded-[10rpx] fz-12 text-[#000] py-[10rpx]"
        >
          {{ item }}
        </view>
      </view>
    </view>

  </nut-popup>
</template>

<script lang="ts" setup>
import {computed, ref, watch} from 'vue';

import {getBasket} from "@/pages/lottery/page/basket";
import {lotterybetLiveAdd, statPlayCountBet} from "@/api/lottery";
import {useLottery, useLotteryData, useUser} from "@/store";
import {t} from '@/i18n';
import UmyImg from "@/components/umy-img.vue";
import Decimal from "decimal.js";

const emits = defineEmits(['update:show', 'update:send', 'update:goInfo','update:goRecharge','update:showDetail']);
const {
  updateBaskets,
  isBasket,
  basketsArrs,
  getSmallValue,
  delBaskets,
  mSelNume,
  basketsLen,
  basketsVal,
  getRebate,
  allValue: fastAll,
  baskets
} = getBasket();
const showIndex = ref(0);
const showDetail = ref(false);
const fallIndex = ref(0);
const showBalance = ref(false);
const showQuick = ref(false);
const mUser = useUser();
const mLottery = useLotteryData();
const mOldLottery = useLottery();
const loadingBet = ref(false);
const mButs = ref([])
const editMButs=ref([])
const allMButs=ref('1,5,10,50,100,500,1k,2k,5k,10k,'+t('梭哈'))
const noSelect=ref([])
const props = defineProps<{
  showTableBetPop: boolean;
  Code: string;
  disabled: boolean;
  TypeCode: string;
  Mul: number;
  nowOrder:[];
  TypCodeList: OLotteryListOdd[];
}>();
function toKFormat(val) {
  if (val === '' || val == null) return ''

  // 转成数值
  let num = parseFloat(val.toString().toUpperCase().replace(/K|M/, ''))

  if (isNaN(num)) {
    // 非数字（如 "梭哈"）直接返回原值
    return val
  }

  // 检测原值是否包含 K/M
  const str = val.toString().toUpperCase()
  if (str.includes('K') || str.includes('M')) {
    return str
  }

  // 根据数值大小自动转为 K/M
  if (num % 1000 === 0 && num >= 1000 && num < 1000000) {
    return num / 1000 + 'K'
  } else if (num % 1000000 === 0 && num >= 1000000) {
    return num / 1000000 + 'M'
  }

  return val.toString()
}
function sortMButs(arr) {
  // 排序规则：从小到大，"梭哈"最大
  arr.sort((a, b) => {
    // 如果有 "梭哈"，它总是最大
    if (a === t('梭哈')) return 1
    if (b === t('梭哈')) return -1

    // 数字排序：转成数字后比较
    const numA = normalizeValue(a)
    const numB = normalizeValue(b)

    return numA - numB
  })
}

function clickEditMBut(value,index){
  editMButs.value.splice(index,1)
  // 转换为带 K 的格式（只对数字进行）
  const displayVal = toKFormat(value)
  // 添加回 noSelect
  if (displayVal) {
    noSelect.value.push(displayVal)
  }
  // 排序：从小到大，梭哈最大
  sortMButs(editMButs.value)
  sortMButs(noSelect.value)
}
function clickQuickItem(value,index){
  if(editMButs.value.length>=6){
    uni.showToast({
      title:t('最多6个上场筹码'),
      icon:"none"
    })
    return
  }
  noSelect.value.splice(index,1)
  editMButs.value.push(value)
  // 排序：从小到大，梭哈最大
  sortMButs(editMButs.value)
  sortMButs(noSelect.value)
}
function clickQuickDe(){
  editMButs.value=(mLottery.getRuleFromCode(props.TypeCode+'_BS').QuickAmounts||('1,5,10,50,100,500')).split(/,|，/g).slice(0, 6).map((x)=>{
    return x
  })
  noSelect.value = allMButs.value.split(/,|，/g).filter((a) => {
    const aNum = normalizeValue(a);
    return !editMButs.value.some((b) => normalizeValue(b) === aNum);
  });
  uni.showToast({
    title:t('已恢复默认值')
  })
}
function normalizeValue(val) {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  val = val.toString().trim().toUpperCase();

  // 支持 K/M 等缩写
  if (val.endsWith('K')) {
    return parseFloat(val) * 1000;
  } else if (val.endsWith('M')) {
    return parseFloat(val) * 1000000;
  }
  return parseFloat(val);
}
function clickShowQuick(){
  editMButs.value=uni.getStorageSync("tableQuick")|| (mLottery.getRuleFromCode(props.TypeCode+'_BS').QuickAmounts||('1,5,10,50,100,500')).split(/,|，/g).slice(0, 6).map((x)=>{
    return x
  })
  noSelect.value = allMButs.value.split(/,|，/g).filter((a) => {
    const aNum = normalizeValue(a);
    if(a==t('梭哈')){
      return !editMButs.value.some((b) =>b === a);
    }else{
      return !editMButs.value.some((b) => normalizeValue(b) === aNum);
    }
  });
  showQuick.value=true
}

function hideQuick(){
  if(editMButs.value.length<6){
    uni.showToast({
      title:t('上场筹码最少6个'),
      icon:"none"
    })
    return
  }else{
    uni.setStorageSync("tableQuick",editMButs.value)
    mButs.value=uni.getStorageSync("tableQuick")
  }
  showQuick.value=false
}



const getBasketsValue = (code: string) => {
  return basketsArrs.value.find(x => x.code === code)?.value || 0;
};
const nowOrderTotal = computed(() => {
  let total=0
  props.nowOrder.forEach((x:any)=>{
    total+=parseFloat(x.BetAmount||'0')
  })
  return total
});
const getOddList = computed(() => {
  if (showIndex.value == 0) {
    return props.TypCodeList.filter((item) => item.PlayType.includes('BS')).map((item => {
      ``
      return item.PalySubType[0].PlayCodeOdd
    })).flat(1)
  } else {
    return props.TypCodeList.filter((item) => item.PlayType.includes('SUM')).map((item => {
      ``
      return item.PalySubType[0].PlayCodeOdd
    })).flat(1)
  }
});
const getPlayTyp = computed(() => {
  let type = []
  if (showIndex.value == 0) {
    type = props.TypCodeList.filter((item) => item.PlayType.includes('BS')).map((item => {
      return item.PlayType
    })).flat(1)
  } else {
    type = props.TypCodeList.filter((item) => item.PlayType.includes('SUM')).map((item => {
      return item.PlayType
    })).flat(1)
  }
  mLottery.TabCode = type[0]
  return type
});
watch(() => props.showTableBetPop, (newVal) => {
  if (newVal) {
    getOddInfo();
  }
});
const popupIndex = computed({
  get() {
    if (props.showTableBetPop) {
      mButs.value=uni.getStorageSync("tableQuick")||(mLottery.getRuleFromCode(props.TypeCode+'_BS').QuickAmounts||('1,5,10,50,100,500')).split(/,|，/g).slice(0, 6)
      setMoney(mButs.value[fallIndex.value])
    }
    return props.showTableBetPop;
  },
  set(str: boolean) {
    if (!str) {
      clear()
    }
    emits('update:show', str);
  }
});

function goInfo() {
  emits('update:goInfo');
}

function clickShowDetail() {
  if(props.nowOrder.length==0){
    uni.showToast({
      title:t('暂无订单'),
      icon:"none",
    })
    return
  }
  emits('update:showDetail', {});
  // if (basketsArrs.value.length > 0) {
  //   showDetail.value = true
  // }
}

function getOddInfo() {
  statPlayCountBet(props.Code, getOddList.value.map((x) => x.PlayCode),mUser.user.Currency,props.Mul ).then((res) => {
    props.TypCodeList.map((item) => {
      item.PalySubType.map((child) => {
        child.PlayCodeOdd.map((value) => {
          const foundItem = res[value.PlayCode];
          if (foundItem) {
            Object.assign(value, {
              Amount: foundItem.Amount,
              BetNum: foundItem.BetNum,
            });
          } else {
            Object.assign(value, {
              Amount: 0,
              BetNum: 0,
            });
          }
        })
      })
    })
  })
}

function clickItem(item: any) {
  if (isBasket(item.PlayCode, getPlayTyp.value[0])) {
    mOldLottery.playAudio()
    basketsArrs.value.filter(x => x.code === item.PlayCode).map((X) => {
      const num = parseFloat(X.value) + parseFloat(fastAll.value);
      X.value = num || '';
      X.total = getSmallValue(num, X.Fss?.length || 1) || '';
    });
  } else {
    updateBaskets(item.PlayCode, getPlayTyp.value[0])
  }
}
function delItem(item: any) {
  delBaskets(item.code, item.isInput)
  if(basketsArrs.value.length==0){
    showDetail.value=false
  }
}

function clear() {
  baskets.value = {};
}

function setMoney(num: any) {
  if(num==t('梭哈')){
    fastAll.value = mUser.getWalletItem().Balance
  }else{
    fastAll.value = normalizeValue(num)
  }
}

function bet() {
  const LotteryCode = props.Code as string;
  if (basketsVal.value.gt(mUser.getWalletItem().Balance)) {
    showBalance.value=true
    return
  }
  const baskLis = basketsArrs.value
      .map((x) => {
        const {TabCode, PageCode} = mSelNume.value(x.code);
        if (TabCode) {
          let rebate = getRebate(PageCode || '');
          return {
            Bets: x.code.split(','),
            Amount: x.value,
            Mul: 1,
            Rebate: rebate,
            LotteryCode,
            PlayCode: [TabCode, PageCode].join(',')
          };
        }
      })
      .filter((X) => X) as ILotteryBetAdd['List'];
  mLottery.oldBasket = {
    List: baskLis.map((x) => ({...x})),
    Currency: mUser.user.Currency,
    LiveMul: parseFloat(props.Mul),
    LotteryCode
  };
  loadingBet.value = true;
  lotterybetLiveAdd(mLottery.oldBasket)
      .then((x) => {
        if (x.status?.Code == 'ES_1000') {
          // showToast({ type: 'success', message: t('投注成功') });
          let sendStr = basketsArrs.value.map((x) => {
            const {Name} = mSelNume.value(x.code);
            return [
              Name,
              x.value
            ].join(':') // or whatever default value you want for non-matching items
          }).filter(Boolean).join(' | ')
          fastAll.value = 0;
          baskets.value = {};
          mUser.apiWallet();
          getOddInfo()

          emits('update:send', {
            content: sendStr,
            extra: baskLis.map((x) => ({...x}))
          });
          popupIndex.value = false
        } else {
          uni.showToast({icon: 'none', title: x.status.Msg})
        }
      })
      .finally(() => {
        loadingBet.value = false;
      });
}

</script>

<style lang="scss" scoped>
.selBg {
  background: #ffffff;
  border: 2rpx solid #58b7f6 !important;
  //.name{
  //  color: #fff;
  //}
  //.odd{
  //  color: #dbdbdb;
  //}
  //.bottom{
  //  color: #c9dfff;
  //}
}

.bet_bottom {
  box-shadow: 0 -4rpx 16rpx 0 #2725255c;
  background-color: #FFFFFF;
  margin-top: 20rpx;
  padding: 20rpx;
}

.betBtn {
  display: flex !important;
  border-radius: 16rpx !important;
  justify-content: center;
  font-weight: 600 !important;
  font-size: 15px !important;
}

.betBtn1 {
  margin-left: 20rpx !important;
}

.betBtn2 {
  background-color: white !important;
  border: solid 2rpx var(--theme-color, #0c186c) !important;
}

//.bodertext {
//  border: 2rpx solid #ddd;
//
//  &.isSel {
//    border-color: #101f91;
//    box-shadow: 0 0 6rpx 0 #1367ff;
//  }
//}
.item {
  box-shadow: 0 6rpx 7rpx 0 rgba(39, 37, 37, 0.15);
  background-image: linear-gradient(to top, #e9eaf1, #fbfcfd);
  border: 2rpx solid #e9eaf1;
}
.pop_top{
  background-image: linear-gradient(to top, #01d0ff, #09adff)
}
.pop_title{
  background-image: linear-gradient(to top, #4f8dfe, #36b8fe);
}
.pb-safe {
  padding-bottom: max(27rpx, var(--umy-nav-bottom)) !important;
}
</style>
