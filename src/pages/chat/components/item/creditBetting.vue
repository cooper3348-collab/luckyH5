<script setup lang="ts">
import {ref, computed,watch} from 'vue';
import { t } from '@/i18n';
import {lotterybetLiveAdd, statPlayCountHit} from "@/api/lottery";
import UmyImg from "@/components/umy-img.vue";
import trackingPop from '@/pages/lottery/page/electric_tracking.vue';
import {useLotteryData, useUser} from "@/store";
import {getBasket} from "@/pages/lottery/page/basket";
import Decimal from "decimal.js";
const emits = defineEmits(['update:show','update:showOrder','update:send','update:goSetting','update:goRecharge']);
const { updateBaskets,basketsArrs,isBasket,getSmallValue,basketsLen,baskets,basketsVal,mSelNume,formatToTwoDecimals,delBaskets } = getBasket();
const mLeftIndex=ref(-1)
const showHot = ref(false);
const showOmission = ref(false);
const showHotInfo = ref(false);
const showOmissionInfo = ref(false);
const showOmissionInfoDialog = ref(false);
const showHotInfoDialog = ref(false);
const showBasketDetail = ref(false);
const showRule = ref(false);
const showSaveDialog = ref(false);
const showQuick = ref(false);
const showQuickError = ref(false);
const tracking = ref(false);
const selectIndex=ref(-1)
const mButs = ref([])
const editMButs=ref([])
const fastAll = ref(10);
const CntNum = ref(0);
const showBasketTip = ref(false);
const showBetTip = ref(false);
const mUser=useUser()
const mLottery=useLotteryData()
const mLeft=ref([
  {
    text:t('两面'),
    code:[]
  },
  {
    text:t('龙虎'),
    code:['DRAGON','TIGER','LPD']
  },
  {
    text:t('趣味'),
    code:['APAIR','STRAIGHT','LEOPARD']
  },
  {
    text:t('和值'),
    code:[]
  },
])
watch(()=>showHot.value,()=>{
  if(showHot.value&&!showHotInfoDialog.value){
    showHotInfo.value=true
  }
})

watch(()=>showOmission.value,()=>{
  if(showOmission.value&&!showOmissionInfoDialog.value){
    showOmissionInfo.value=true
  }
})
watch(()=>mLeftIndex.value,()=>{
  let type= ''

  if(mLeftIndex.value==3){
    type = props.TypeCode+'_SUM'
  }else{
    type =props.TypeCode+'_BS'
  }
  mLottery.TabCode = type
})
const clickHideHotTip=()=>{
  showHotInfo.value=false
  uni.setStorageSync('showHotInfoDialog', showHotInfoDialog.value)
}
const clickHideOmissionInfoTip=()=>{
  showOmissionInfo.value=false
  uni.setStorageSync('showOmissionInfoDialog', showOmissionInfoDialog.value)
}
const selectBasketsVal =  computed(() => {
  return fastAll.value*selectedList.value.length
})
const rightList = computed(() => {
  const allData = props.data || [];
  const item = mLeft.value[mLeftIndex.value];
  if (!item) return [];

  // 把所有 PlayCodeOdd 展开成一个平面数组
  const allPlayCodeOdds = allData.flatMap(d => d.PalySubType?.[0]?.PlayCodeOdd || []).filter(o => o.PlayCode.includes('BS'));
  if (mLeftIndex.value === 0) {
    // “两面” → 排除龙虎 + 趣味 code
    const excludeCodes = [
      ...mLeft.value[1].code,
      ...mLeft.value[2].code,
    ];
    return allPlayCodeOdds.filter(o => !excludeCodes.some((item)=>{
      return o.PlayCode.includes(item)
    }));
  }

  if (mLeftIndex.value === 3) {
    // “和值” → 匹配 SUM
    return  allData.flatMap(d => d.PalySubType?.[0]?.PlayCodeOdd || []).filter(o => o.PlayCode.includes('SUM'));
  }

  // “龙虎” 或 “趣味” → 精确匹配 code
  const codes = item.code || [];
  return allPlayCodeOdds.filter(o => codes.some((item)=>{
    return o.PlayCode.includes(item)
  }));
});


const props = defineProps<{
  showCreditPop: boolean;
  showDisabled: boolean;
  Code: string;
  TypeCode: string;
  Mul:number;
  data:any[]
}>();
const popupIndex = computed({
  get() {
    return props.showCreditPop;
  },
  set(str: boolean) {
    emits('update:show', str);
  }
});

// ✅ 当 showCreditPop 变化时才初始化逻辑
watch(() => props.showCreditPop, (val) => {
  if (val) {
    console.log('弹窗打开，执行初始化');
    mLeftIndex.value=0
    getOddInfo();
    mButs.value = uni.getStorageSync("credit") ||
        (mLottery.getRuleFromCode(props.TypeCode + '_BS').QuickAmounts || '10,50,100,500')
            .split(/,|，/g)
            .slice(0, 4);
    CntNum.value = Number(uni.getStorageSync('CntNum')|| '30') ;
    showHotInfoDialog.value = uni.getStorageSync('showHotInfoDialog') || false;
    showOmissionInfoDialog.value = uni.getStorageSync('showOmissionInfoDialog') || false;
  }
});

function clickEditMBut(value,index){
  editMButs.value[index]=value
  checkEdit(value,index)
}
function clickQuickDe(){
  editMButs.value=(mLottery.getRuleFromCode(props.TypeCode+'_BS').QuickAmounts||('10,50,100,500')).split(/,|，/g).slice(0, 4).map((x)=>{
    return x
  })
  showQuickError.value=false
  uni.showToast({
    title:t('已恢复默认值')
  })
}

function clickShowQuick(){
  editMButs.value=uni.getStorageSync("editCredit")|| (mLottery.getRuleFromCode(props.TypeCode+'_BS').QuickAmounts||('10,50,100,500')).split(/,|，/g).slice(0, 4).map((x)=>{
    return x
  })
  showQuick.value=true
}

function hideQuick(){
  const oldVal = uni.getStorageSync("editCredit")
  // 判断长度是否一致
  if (!oldVal || oldVal.length !==  editMButs.value.length) {
    console.log('数据有变化')
    return true
  }

  // 判断每一项是否相同
  const changed =  editMButs.value.some((v, i) => v !== oldVal[i])
  if(changed){
    showSaveDialog.value=true
  }else{
    showQuick.value=false
  }
}
function saveQuick(){
  uni.setStorageSync("editCredit",editMButs.value)
  const unique = Array.from(new Set(editMButs.value))
  uni.setStorageSync("credit", unique)
  mButs.value=uni.getStorageSync("credit")
  showQuick.value=false
}

function checkEdit(value,tIndex){
  showQuickError.value=false
  editMButs.value.map((x,index)=>{
    if(tIndex!=index&&x==value){
      showQuickError.value=true
    }
  })
}
function getOddInfo() {
  const allData = props.data || [];
  statPlayCountHit(
      props.Code,
      [...allData.flatMap(d => d.PalySubType?.[0]?.PlayCodeOdd || []).filter(o => o.PlayCode.includes('BS')|| o.PlayCode.includes('SUM')).map((x) => x.PlayCode)],
      2,
      CntNum.value
  ).then((res) => {
    props.data.map((item) => {
      item.PalySubType.map((child) => {
        child.PlayCodeOdd.map((value) => {
          const foundItem = res.Data[value.PlayCode];
          if (foundItem) {
            Object.assign(value, {
              Omission: foundItem
            });
          } else {
            Object.assign(value, {
              Omission: 0
            });
          }
        });
      });
    });
  });
  statPlayCountHit(
      props.Code,
      [...allData.flatMap(d => d.PalySubType?.[0]?.PlayCodeOdd || []).filter(o => o.PlayCode.includes('BS')|| o.PlayCode.includes('SUM')).map((x) => x.PlayCode)],
      1,
      CntNum.value
  ).then((res) => {
    props.data.map((item) => {
      item.PalySubType.map((child) => {
        child.PlayCodeOdd.map((value) => {
          const foundItem = res.Data[value.PlayCode];
          if (foundItem) {
            Object.assign(value, {
              Hot: foundItem
            });
          } else {
            Object.assign(value, {
              Hot: 0
            });
          }
        });
      });
    });
  });
}
const selectedList = ref([]) // 存选中 PlayCode

function toggleSelect(item:any) {
  const code = item.PlayCode ||''
  const index = selectedList.value.indexOf(code)
  if (index > -1) {
    // 已选 -> 取消
    selectedList.value.splice(index, 1)
  } else {
    // 未选 -> 添加
    selectedList.value.push(code)
  }

  // 如果需要外部监听，可以 emit
  // emit('update:selected', selectedList.value)
}

// 计算最大值，用于比例映射
const maxHot = computed(() => Math.max(...(rightList.value.map(i => i.Hot || 0)), 0))
const maxOmission = computed(() => Math.max(...(rightList.value.map(i => i.Omission || 0)), 0))

// 根据比例生成颜色（蓝 -> 红）
const getGradientColor = (value, max) => {
  if(value==max){
    return 'bg-[#dc3c3c]'
  }else if(value == 0){
    return 'bg-[#06c0ff]'
  }else{
    return 'bg-[#999db2]'
  }
}
watch(()=>selectBasketsVal.value,()=>{
  if(selectedList.value.length>0){
    showBasketTip.value=false
    showBetTip.value=false
  }
})
const clearSelect=()=>{
  selectedList.value=[]
}
const clickBasket=()=>{
  if(basketsLen.value==0){
    showBasketTip.value=!showBasketTip.value
    showBetTip.value=false
  }else{
    showBasketDetail.value=true
  }
}
const addToBasket=()=>{
  if(selectedList.value.length==0){
    showBetTip.value=!showBetTip.value
    showBasketTip.value=false
  }else{
    selectedList.value.map((x)=> {
      props.data.map((item) => {
        item.PalySubType.map((child) => {
          child.PlayCodeOdd.map((value) => {
            if (value.PlayCode == x) {
              if(isBasket(x, child.SubType)) {
                basketsArrs.value.filter(bask => bask.code === x).map((X) => {
                  const num = parseFloat(X.value)+parseFloat(fastAll.value);
                  X.value = num || '';
                  X.total = getSmallValue(num,X.Fss?.length||1) || '';
                });
              }else{
                updateBaskets(x, child.SubType,fastAll.value)
              }
            }
          })
        })
      })
    })
    selectedList.value=[]
  }
}
const trackList =ref([])
const productTrackData=()=>{
  trackList.value=[]
  selectedList.value.map((x)=> {
    props.data.map((item) => {
      item.PalySubType.map((child) => {
        child.PlayCodeOdd.map((value) => {
          if (value.PlayCode == x) {
            trackList.value.push({ code:x, value: fastAll.value, disabled:true, betNum: 1 })
          }
        })
      })
    })
  })
  tracking.value=true
  selectedList.value=[]
}

const loadingBet = ref(false);
const showBalance = ref(false);
function startBet(){
  const LotteryCode = props.Code as string;
  if (basketsVal.value.gt(mUser.getWalletItem().Balance)) {
    showBalance.value=true
    return
  }
  let sendStr= selectedList.value.map((x) => {
    const { Name } = mSelNume.value(x);
    return [
      Name,
      fastAll.value
    ].join(':')
  }).filter(Boolean).join(' | ')
  const baskLis = selectedList.value
      .map((x) => {
        const { TabCode, PageCode,Name } = mSelNume.value(x);
        if (TabCode) {
          return {
            Bets: x.split(','),
            Amount: fastAll.value,
            Mul:1,
            LotteryCode,
            PlayCode: [TabCode, PageCode].join(',')
          };
        }
      })
      .filter((X) => X) as ILotteryBetAdd['List'];
  mLottery.oldBasket = {
    List: baskLis.map((x) => ({ ...x })),
    Currency: mUser.user.Currency,
    LiveMul:parseFloat(String(props.Mul || 0)),
    LotteryCode
  };
  bet(sendStr)
}
function basketBet(){
  const LotteryCode = props.Code as string;
  if (basketsVal.value.gt(mUser.getWalletItem().Balance)) {
    showBalance.value=true
    return
  }
  let sendStr= basketsArrs.value.map((x) => {
    const { Name } = mSelNume.value(x.code);
    return [
      Name,
      x.value
    ].join(':')
  }).filter(Boolean).join(' | ')
  const baskLis = basketsArrs.value
      .map((x) => {
        const { TabCode, PageCode,Name } = mSelNume.value(x.code);
        if (TabCode) {
          return {
            Bets: x.code.split(','),
            Amount: x.value,
            Mul:1,
            LotteryCode,
            PlayCode: [TabCode, PageCode].join(',')
          };
        }
      })
      .filter((X) => X) as ILotteryBetAdd['List'];
  mLottery.oldBasket = {
    List: baskLis.map((x) => ({ ...x })),
    Currency: mUser.user.Currency,
    LiveMul:parseFloat(String(props.Mul || 0)),
    LotteryCode
  };
  bet(sendStr)
}
function bet(sendStr) {
  loadingBet.value = true;
  lotterybetLiveAdd(mLottery.oldBasket)
      .then((x) => {
        if (x.status?.Code == 'ES_1000') {

          mUser.apiWallet();
          getOddInfo()
          emits('update:send', {
            content:sendStr,
            extra:mLottery.oldBasket.List
          });
          selectedList.value=[]
          baskets.value = {};
          popupIndex.value=false
          showBasketDetail.value=false
        } else {
          uni.showToast({ icon: 'none', title: x.status.Msg });
        }
      })
      .finally(() => {
        loadingBet.value = false;
      });
}
</script>

<template>
  <nut-popup
      v-model:visible="popupIndex"
      @close="popupIndex = false"
      pop-class="!bg-[#ECEDF5] "
      position="bottom"
      :z-index="4001"
  >
    <view class="f-col h-full " @tap="showBasketTip=false;showBetTip=false">
      <view class="f-row j-s-e f-a-c px-[20rpx] py-[20rpx] bg-[white]">
        <view class="f-row f-a-c" @tap="popupIndex = false">
          <nut-icon name="triangle-down" custom-color="#65a4f6"/>
          <view class="text-[#65a4f6] fz-13" >
            {{$t('收起')}}
          </view>
        </view>
        <view class="f-row fz-16 ">
         {{$t('信用投注')}}
        </view>
        <view class="f-row f-a-c opacity-0" >
          <nut-icon name="triangle-down" custom-color="#65a4f6"/>
          <view class="text-[#65a4f6] fz-13" >
            {{$t('收起')}}
          </view>
        </view>
      </view>
      <view class="f-row mt-[21rpx] p-r" :class="showDisabled?'opacity-55 pointer-events-none':''">
        <view class="bg-[white] rounded-[0_60rpx_60rpx_0] w-[132rpx] ">
          <view v-for="(item,index) in mLeft"
                class="border-b-1 border-[#8796ab45] py-[25rpx] text-center fz-13 f-row j-s-e f-a-c"
                :class="[index==mLeftIndex?'bg-[#d0e4ff] text-[#46b4f6]':'text-[#70767f]',mLeftIndex==0?'rounded-[0_60rpx_0rpx_0]':'']"
                @tap.stop="mLeftIndex=index">
            <view class="bg-[#46b4f6] w-[5rpx] h-[30rpx]" :class="index==mLeftIndex?'':'opacity-0'"/>
            <view>
              {{item.text}}
            </view>
            <view class="bg-[#46b4f6] w-[5rpx] h-[40rpx] opacity-0"/>
          </view>
        </view>
        <view class="flex-1 ml-[10rpx]">
         <view class="f-row f-a-c mt-[15rpx] pb-[15rpx] j-s-e border-b-1 border-[#dfe0ee]">
           <view class="f-row f-a-c" @tap.stop="showRule=true">
             <view class="text-[#70767f] fz-13" >{{$t('玩法说明')}}</view>
             <uni-icons type="help-filled" color="#858BA4 !important" size="20"/>
           </view>
           <view class="f-row f-a-c fz-13" :class="showDisabled?'opacity-55 pointer-events-none':''">
             <view :disabled="showDisabled" class="border-1  rounded-[6rpx] px-[23rpx] py-[10rpx]" :class="showHot?'border-[#dfe1ef] bg-[#02B0FF] text-[#d7e0ff]':'border-[#dfe1ef] bg-[white] text-[]'" @tap.stop="showHot=!showHot">
               {{$t('冷热')}}
             </view>
             <view :disabled="showDisabled" class="border-1  rounded-[6rpx] px-[23rpx] py-[10rpx] ml-[12rpx] mr-[27rpx]" :class="showOmission?'border-[#dfe1ef] bg-[#02B0FF] text-[#d7e0ff]':'border-[#dfe1ef] bg-[white] text-[]'" @tap.stop="showOmission=!showOmission">
               {{$t('遗漏')}}
             </view>
           </view>
         </view>
          <scroll-view scroll-y  class="h-[320rpx] overflow-y-auto f-col scrollBOX">
            <view class="mt-[21rpx] mb-[29rpx] fz-13 text-[#181818]">{{mLeft[mLeftIndex].text}}</view>
            <view >
              <view class="flex flex-wrap ">
                <view
                    v-for="(item, idx) in rightList"
                    :key="item.PlayCode || idx"
                    class="w-1/4 pl-[10rpx] mb-[16rpx] p-r pr-[20rpx]"
                    :class="showDisabled ? 'pointer-events-none opacity-50' : ''"
                    @tap="toggleSelect(item)"
                >
                  <!-- 主内容块 -->
                  <view
                      class="f-col f-j-c f-cc rounded-[12rpx] fz-12 border-1 pt-[14rpx] pb-[20rpx]"
                      :class="[
        selectedList.includes(item.PlayCode)
          ? 'bg-[#68a6f7] text-[white] border-[#68a6f7]'
          : 'bg-[#ffffff] text-[#515354] border-[#9ec5f8]'
      ]"
                  >
                    <text>{{ item.Name }}</text>
                    <text>{{ item.Odd }}</text>
                  </view>

                  <!-- Hot 标签 -->
                  <view
                      class="p-a top-[0] right-[10rpx] rounded-[6rpx] min-w-[36rpx] fz-10 text-[white] text-center"
                      :class="getGradientColor(item.Hot, maxHot)"
                      v-if="showHot"
                  >
                    {{ item.Hot }}
                  </view>

                  <!-- Omission 标签 -->
                  <view
                      class="p-a bottom-[0] right-[10rpx] rounded-[6rpx] min-w-[36rpx] fz-10 text-[white] text-center"
                      :class="getGradientColor(item.Omission, maxOmission)"
                      v-if="showOmission"
                  >
                    {{ item.Omission }}
                  </view>
                </view>
              </view>
            </view>
          </scroll-view>
        </view>
       <view class="p-a  f-row w-[100%] f-j-c bottom-[10rpx] fz-12" v-show="selectedList.length>0">
         <view  class="f-row bg-[#fe6464] rounded-[26rpx] px-[58rpx] py-[5rpx] text-[white]">
           <view>
             {{ $t('共') }}
           </view>
           <view class="mx-[2rpx]">
             {{ selectedList.length }}
           </view>
           <view> {{ $t('单,') }}</view>
           <b  class="mr-[2rpx]"> {{ mUser.user.Unit }}</b>
           <b v-numfmt="selectBasketsVal" class="ml-[2rpx]"/>

         </view >
       </view>
      </view>
      <view class="bg-[white] f-col mt-[16rpx]">
        <view class="f-row px-[20rpx] mt-[24rpx] f-j-c">
          <view class="pop_btn f-row f-j-c px-[30rpx] py-[15rpx]" @tap.stop="clearSelect">
            <umy-img src="/src/static/chat/chat_credit_betting_del.png" class="w-[28rpx] h-[32rpx]"/>
          </view>
          <view class="pop_quick_btn f-row f-j-c  fz-10 text-[#000] w-[496rpx] ml-[6rpx] mr-[16rpx] f-a-c">
            <view class="f-row fz-10 text-[#000] text-center  border-r-1 border-[#b4c2d4] h-[100%] f-a-c f-row f-j-c px-[13rpx]" @tap.stop="clickShowQuick">
              <nut-icon name="edit"/>
              <view class="ml-[5rpx]">{{$t('快捷')}}</view>
            </view>
            <view v-for="item in mButs" class="flex-1 text-center border-r-1 border-[#b4c2d4] h-[100%] f-a-c f-row f-j-c fz-10 text-[#000] font-[700]" @tap.stop="fastAll=item">
              {{item}}
            </view>
          </view>
          <b class="w-[80rpx] f-row">
            <nut-input
                type="number"
                autocomplete="off"
                v-model="fastAll"
                format-trigger="onBlur"
                class="!p-[6rpx] !m-[0] text-center f-j-c border-1 border-[#82b0ec] !border-b-[#82b0ec] rounded-[10rpx] fz-12 text-[#82b0ec] "
            ></nut-input>
          </b>

        </view>
        <view class="f-row  px-[20rpx] mt-[24rpx] mb-safe j-s-e" :class="showDisabled?'opacity-55 pointer-events-none':''">
          <view class="pop_btn f-col f-j-c flex-1 mr-[10rpx] f-a-c py-[15rpx] fz-12 text-[#4a5056] " @tap.stop="emits('update:showOrder')">
            <view>{{$t('近期')}}</view>
            <view>{{$t('投注')}}</view>
          </view>

          <view class="pop_btn f-col f-j-c mr-[10rpx] flex-1 f-a-c py-[15rpx] fz-12 text-[#4a5056] f-a-c p-r"  @tap.stop="clickBasket">
            <view class="pop_bg p-a text-[white] text-center top-[-66rpx] fz-10 pt-[10rpx]" v-show="showBasketTip"  @tap.stop="showBasketTip=false">
              {{$t('空空如也')}}
            </view>
            <umy-img src="/src/static/chat/chat_credit_basket.png" class="w-[26rpx] h-[26rpx]" :class="basketsLen==0?'opacity-50':''"/>
            <view :class="basketsLen==0?'opacity-50':''">{{$t('购物篮')}}</view>
          </view>
          <view class="pop_btn f-col f-j-c mr-[10rpx] flex-1 f-a-c py-[15rpx] fz-12 text-[#4a5056] f-a-c p-r" @tap.stop="addToBasket">
            <view class="pop_bg p-a text-[white] text-center top-[-66rpx] fz-10 pt-[10rpx]" v-show="showBetTip" @tap.stop="showBetTip=false">
              {{$t('至少选一注')}}
            </view>
            <umy-img src="/src/static/chat/chat_credit_add.png" class="w-[26rpx] h-[26rpx]" :class="selectedList.length==0?'opacity-50':''"/>
            <view :class="selectedList.length==0?'opacity-50':''">{{$t('添加选号')}}</view>
          </view>
          <view class="f-col f-j-c mr-[10rpx] f-a-c flex-1 py-[15rpx] fz-12 text-[#4a5056] rounded-[7rpx] f-a-c" :class="selectedList.length==0?'bg-[#ebeef8] opacity-55 text-[#b1b2b7] pointer-events-none':'pop_add_bet text-[white]'" @tap.stop="startBet">
            <view>{{$t('立刻投注')}}</view>
            <span v-numcomma="mUser.getWalletItem().Balance" />
          </view>
          <view class="pop_btn f-col f-j-c flex-1  f-a-c py-[15rpx] fz-12 text-[#4a5056]" :class="selectedList.length==0 || !mLottery.getRule.CanTrace || basketsArrs.map((se) => !!mLottery.getNumRule(se.value, se.code)).includes(true)?'opacity-55 pointer-events-none':''" @tap.stop="productTrackData">
            {{$t('追号')}}
          </view>
        </view>
      </view>
    </view>
  </nut-popup>
  <nut-popup
      v-model:visible="showBasketDetail"
      @close="showBasketDetail = false"
      pop-class="!bg-[#F2F3FA] "
      position="bottom"
      :z-index="4001"
  >
    <view class="f-col h-full ">
      <view class="f-row j-s-e f-a-c px-[20rpx] py-[40rpx] bg-[white]">
        <view class="f-row f-a-c" @tap="showBasketDetail = false">
          <nut-icon name="triangle-down" custom-color="#65a4f6"/>
          <view class="text-[#65a4f6] fz-13" >
            {{$t('收起')}}
          </view>
        </view>
        <view class="f-row fz-16 ">
          {{$t('购物篮')}}
        </view>
        <view class="f-row f-a-c" @tap.stop="baskets={}">
          <view class="text-[#2d2d2d6e] fz-13" >
            {{$t('清空')}}
          </view>
        </view>
      </view>
      <view class="bg-[white] h-[720rpx] overflow-y-auto scrollBOX f-col">
        <view class="f-row j-s-e f-a-c border-t-1  border-[#2d2d2d60] px-[21rpx] pt-[36rpx] pb-[20rpx]" v-for="(se, basketId) in basketsArrs" :key="se.code" :class="basketId==basketsArrs.length-1?'border-b-1 ':''">
          <div class="f-cc">
            <span class="w-[100%] fz-12 text-[#000000ae]" >{{ mSelNume(se.code).cName || '--' }}</span>
          </div>
          <b class=" w-[150rpx] f-row bg-[#f1f2f9]">
            <nut-input-number
                type="number"
                autocomplete="off"
                v-model="se.value"
                @focus="(se.value = +se.value || '')"
                :placeholder="$t('投注金额')"
                @input="(t, e) => (se.value = formatToTwoDecimals(e.detail.value) || '')"
                format-trigger="onBlur"
                class="text-center f-j-c border-1 border-[#d8daea] !border-b-[#d8daea] rounded-[10rpx] fz-12 text-[#222222a3]"
            ></nut-input-number>
          </b>
          <umy-img src="/src/static/chat/chat_credit_betting_del.png" class="w-[28rpx] h-[32rpx]" @tap.stop="delBaskets(se.code, se.isInput)" />
        </view>
      </view>
      <view class="f-row j-s-e mt-[32rpx] mb-[19rpx] px-[20rpx] f-a-c">
        <view class="f-col text-[#4b4b50] fz-12">
          <view  class="f-row">
            <view>
              {{ $t('共') }}
            </view>
            <view class="mx-[2rpx] text-[#e43928]">
              {{ basketsLen }}
            </view>
            <view> {{ $t('单,合计') }}</view>
            <b v-numfmt="basketsVal" class="ml-[2rpx] text-[#e43928]"/>
            <b  class="ml-[2rpx] text-[#e43928]"> {{ mUser.user.Currency }}</b>
          </view >
          <view class="f-row">
            <span v-numcomma="mUser.getWalletItem().Balance" />
            <b  class="ml-[2rpx] text-[#e43928]"> {{ mUser.user.Currency }}</b>
          </view>
        </view>
        <view class="pop_add_bet fz-12 text-[white] f-cc f-row text-center h-[100rpx] w-[200rpx] rounded-[20rpx]" :class="basketsLen==0||basketsVal.gt(mUser.getWalletItem().Balance)?'opacity-50 pointer-events-none':''" @tap.stop="basketBet">{{$t('立即投注')}}</view>
      </view>
    </view>
  </nut-popup>
  <nut-popup v-model:visible="showHotInfo" @close="showHotInfo = false" pop-class="!bg-[white] w-[80%] !p-[0]" :close-on-click-overlay="false" round :z-index="4002">
    <view class="pop_top w-[245rpx] h-[8rpx] ml-[auto] mr-[auto]"/>
    <div class="f-col py-[40rpx] px-[22rpx]">
      <b class=" fz-15 text-[#000] font-[700]">{{ $t('冷热说明:') }}</b>
      <div class="fz-14 text-[#000] mt-[10rpx]">{{ $t('最近') + CntNum + $t('期开奖结果中，出现每个选项的次数每个选项右上角数字为冷热统计') }}</div>
      <view class="j-s-e f-row mt-[25rpx] fz-14 ">
        <view class="text-[#000]">{{$t('统计期数可去房间设置')}}</view>
        <view class="text-[#09adff] mr-[64rpx] f-row f-a-c" @tap.stop="showHotInfo=false,emits('update:goSetting')">
          <view>{{$t('前去修改')}}</view>
          <uni-icons type="right" color="#09adff !important"/>
        </view>
      </view>
      <view class="mt-[47rpx] f-j-c f-row f-a-c" @tap.stop="showHotInfoDialog = !showHotInfoDialog">
        <umy-img src="/src/static/chat/chat_check.png" class="w-[37rpx] h-[37rpx]"  v-if="!showHotInfoDialog"/>
        <umy-img src="/src/static/chat/chat_checked.png" class="w-[37rpx]  h-[37rpx]" v-else/>
        <view class="fz-14 text-[#000] ml-[5rpx]"> {{ $t('不再弹窗') }}</view>
      </view>
      <div class="mt-[40rpx] text-center fz-14 text-[#2b2b2b] font-[700]" @tap.stop="clickHideHotTip">
        {{ $t('我知道了') }}
      </div>
    </div>
  </nut-popup>
  <nut-popup v-model:visible="showOmissionInfo" @close="showOmissionInfo = false" pop-class="!bg-[white] w-[80%] !p-[0]" :close-on-click-overlay="false" round :z-index="4002">
    <view class="pop_top w-[245rpx] h-[8rpx] ml-[auto] mr-[auto]"/>
    <div class="f-col py-[40rpx] px-[22rpx]">
      <b class=" fz-15 text-[#000] font-[700]">{{ $t('遗漏:') }}</b>
      <div class="fz-14 text-[#000] mt-[10rpx]">{{ $t('距离上次出现后，统计有多少期再没有出现') }}</div>
      <view class="mt-[47rpx] f-j-c f-row f-a-c" @tap.stop="showOmissionInfoDialog = !showOmissionInfoDialog">
        <umy-img src="/src/static/chat/chat_check.png" class="w-[37rpx] h-[37rpx]"  v-if="!showOmissionInfoDialog"/>
        <umy-img src="/src/static/chat/chat_checked.png" class="w-[37rpx]  h-[37rpx]" v-else/>
        <view class="fz-14 text-[#000] ml-[5rpx]"> {{ $t('不再弹窗') }}</view>
      </view>
      <div class="mt-[40rpx] text-center fz-14 text-[#2b2b2b] font-[700]" @tap.stop="clickHideOmissionInfoTip">
        {{ $t('我知道了') }}
      </div>
    </div>
  </nut-popup>
  <nut-popup v-model:visible="showRule" @close="showRule = false" pop-class="!bg-[white] w-[80%] !p-[0] !max-h-[60%]"  round :z-index="4002">
    <view class="pop_top w-[245rpx] h-[8rpx] ml-[auto] mr-[auto]"/>
    <div class="f-col py-[40rpx] px-[22rpx]">
      <b class=" fz-15 text-[#000] font-[700]">{{ $t('玩法说明:') }}</b>
      <scroll-view scroll-y class="h-[800rpx]">
        <view class="f-col" v-for="item in mLottery.getRules.filter((x)=>x.Code.includes('BS')||x.Code.includes('SUM'))">
          <b class="w-[100%] fz-14 mt-[18rpx]" >{{ item.TypName }}</b>
          <div class="w-[100%] mt-[18rpx] fz-13 whitespace-pre-wrap leading-[2]" >
            {{ item.BetPlan }}
          </div>
          <div class="w-[100%] mt-[20rpx] fz-13 whitespace-pre-wrap leading-[2]" >
            {{ item.Intro }}
          </div>
        </view>
      </scroll-view>
      <div class="mt-[20rpx] text-center fz-14 text-[#2b2b2b] font-[700]" @tap.show="showRule = false">
        {{ $t('我知道了') }}
      </div>
    </div>
  </nut-popup>
  <nut-popup v-model:visible="showSaveDialog" @close="showSaveDialog = false" pop-class="!bg-[white] w-[80%] !p-[0] !max-h-[60%]"  round :z-index="4004">
    <view class="pop_top w-[245rpx] h-[8rpx] ml-[auto] mr-[auto]"/>
    <div class="f-col   f-a-c">
      <b class=" fz-15 text-[#000] font-[700] mt-[50rpx]">{{ $t('有修改内容未保存') }}</b>
      <b class=" fz-15 text-[#000] font-[700]">{{ $t('确定离开吗？') }}</b>
      <view class="f-row w-full border-t-1 border-[#cdd1df] mt-[50rpx] f-a-c h-[100rpx]">
        <view class="flex-1 text-center h-full f-row f-cc" @tap.stop="showSaveDialog=false">{{$t('取消')}}</view>
        <view  class="flex-1 text-center border-l-1 border-[#cdd1df] h-full f-row f-cc text-[#68a6f7]" @tap.stop="showSaveDialog=false;showQuick=false">{{$t('离开')}}</view>
      </view>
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
  <nut-popup v-model:visible="showQuick" @close="showQuick = false"  position="bottom" pop-class="!bg-[white] w-[80%] !p-[0] !max-h-[60%]"   :z-index="4002">
    <view class="f-row j-s-e f-a-c px-[20rpx] py-[20rpx] bg-[white]">
      <view class="f-row f-a-c" @tap="hideQuick">
        <nut-icon name="triangle-down" custom-color="#65a4f6"/>
        <view class="text-[#65a4f6] fz-13" >
          {{$t('收起')}}
        </view>
      </view>
      <view class="f-row fz-16 ">
        {{$t('编辑快捷金额')}}
      </view>
      <view class="f-row f-a-c opacity-0">
        <view class="text-[#2d2d2d6e] fz-13" >
          {{$t('清空')}}
        </view>
      </view>
    </view>
    <view class="f-row py-[40rpx] px-[20rpx] ">
        <view v-for="(item,index) in editMButs" class="p-r">
          <nut-input
              type="number"
              autocomplete="off"
              format-trigger="onBlur"
              v-model="editMButs[index]"
              :placeholder="t('请输入')"
              placeholder-style="text-align:center;color:#C5C9D8"
              @focus="(e)=>{selectIndex=index}"
              @input="(t,e)=>{checkEdit(e.detail.value,index)}"
              :class="selectIndex==index?'save_item_bg_sel':''"
              class="!p-[0rpx] !mx-[20rpx] text-center f-j-c save_item_bg !border-b-[#82b0ec] rounded-[10rpx] fz-12 text-[#000] !w-[unset] flex-1 !h-[80rpx]"
          ></nut-input>
          <umy-img src="/src/static/chat/chat_credit_quick_clear.png" class="w-[30rpx] h-[30rpx] p-a right-[5rpx] top-[-10rpx]" v-if="item!=''" @tap.stop="clickEditMBut('',index)"/>
        </view>
    </view>
    <view class="text-[#ea8590] fz-12 mb-[20rpx] mx-[33rpx]" v-if="showQuickError">{{$t('*相同金额的只会显示前面一个')}}</view>
    <view class="f-row mx-[33rpx] mb-[50rpx]">
      <view class="save_de text-center flex-1 mr-[20rpx]" @tap.stop="clickQuickDe">{{t('恢复默认')}}</view>
      <view class="save text-center flex-1" @tap.stop="saveQuick">{{t('保存')}}</view>
    </view>
    <view class="flex px-[33rpx] text-end bg-[#F1F2F3] py-[20rpx] f-j-e fz-16 text-[#0aabff]" @tap.stop="saveQuick">{{$t('完成')}}</view>
  </nut-popup>
  <tracking-pop v-model:show="tracking" :Mul="Mul" :data="trackList" :showDisabled="showDisabled"/>
</template>

<style lang="scss" scoped>
.pop_top{
  background-image: linear-gradient(to top, #01d0ff, #09adff)
}
.pop_btn{
  background: url('@/static/chat/chat_btn.png');
  background-size: 100% 100%;
}
.pop_quick_btn{
  background: url('@/static/chat/chat_quick_btn.png');
  background-size: 100% 100%;
}
.pop_add_bet{
  background-image: linear-gradient(to top, #02cdff, #09acff);
}
.pop_bg{
  background: url('@/static/chat/chat_credit_pop_bg.png');
  background-size: 100% 100%;
  height: 66rpx;
  width: 112rpx;
}
:deep(.uni-input-input){
  text-align: center;
}
.save_de{
  background: url('@/static/chat/chat_credit_quick_de_bg.png');
  background-size: 100% 100%;
  padding-top: 30rpx;
  padding-bottom: 30rpx;
  color:white;
}
.save{
  background: url('@/static/chat/chat_credit_quick_save_bg.png');
  background-size: 100% 100%;
  padding-top: 30rpx;
  padding-bottom: 30rpx;
  color:white;
}
.save_item_bg{
  box-shadow: -1.4rpx 1.4rpx 18rpx 0 rgba(66,82,90,.37);
  border: solid 2rpx #bcd9ff;
}
.save_item_bg_sel{
  box-shadow: -1.4rpx 1.4rpx 18rpx 0 rgba(39, 37, 37, 0.21);;
  border: solid 2rpx #7ec5f8;
}
.mb-safe {
  padding-bottom: max(35rpx, var(--umy-nav-bottom));
}
</style>
