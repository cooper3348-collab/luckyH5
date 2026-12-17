<template>
  <nut-popup v-model:visible="popupIndex" teleport="body"  position="bottom" round pop-class="!rounded-[12rpx]" :z-index="4004">
    <div class="baskets_box f-col w-[100%] h-[100%]  j-s-e bg-[white] "  >
      <view class="f-row j-s-e f-a-c px-[20rpx] py-[20rpx] ">
        <view class="f-row f-a-c" @tap="popupIndex = false">
          <nut-icon name="triangle-down" custom-color="#65a4f6"/>
          <view class="text-[#65a4f6] fz-13 " >
            {{$t('收起')}}
          </view>
        </view>
        <view class="f-row fz-16 ">
          {{$t('追号')}}
        </view>
        <view class="f-row f-a-c opacity-0" >
          <view class="text-[#65a4f6] fz-13" >
            {{$t('收起')}}
          </view>
        </view>
      </view>
      <view class="bg-[#bfbfbf] w-full h-[2rpx] opacity-58"/>

      <scroll-view scroll-y :class="[showDisabled?'opacity-55 pointer-events-none':'',!unfold?'h-[800rpx]':'h-[900rpx]']">
        <view class="w-[100%]  f-col ">
          <view class="f-row j-s-e f-row f-a-c mt-[20rpx]  px-[24rpx]">
            <view class="left_color_box fz-14">{{ track[0].text }}</view>
            <view class="p-r">
              <nut-popover v-model:visible="showPeriod"  location="bottom" custom-class=" !left-[0] !top-[44rpx] w-[330rpx]" :show-arrow="false">
                <template #reference>
                  <view class="f-row f-a-c f-j-e w-[330rpx]">
                    <view class="mr-[16rpx] fz-14 text-[#3c3a3a]">
                      {{track[0].value}}
                    </view>
                    <nut-icon name="triangle-down" custom-color="#848BA6" v-if="showPeriod"/>
                    <nut-icon name="triangle-up" custom-color="#848BA6" v-else/>
                  </view>
                </template>
                <template #content>
                  <scroll-view scroll-y class="!max-h-[300rpx] overflow-y-auto" :show-scrollbar="false">
                    <div class="f-row f-j-e f-a-c m-[10rpx]" v-for="(item, index) in periods" :key="index" @tap.stop="showPeriod=false;track[0].value=item.value">
                      <view v-if="index==0" class="bg-[#eaf3ff] border-[#6faaf8] border-1 rounded-[7rpx] text-[#63a1f4] p-[12rpx] fz-10 mr-[20rpx]">{{$t('当前期')}}</view>
                      <div class="fz-14 text-[#3c3a3a]">{{ item.text }}</div>
                    </div>
                  </scroll-view>
                </template>
              </nut-popover>
            </view>
          </view>
          <view class="bg-[#e3e5f8] opacity-60 w-full h-[2rpx] mt-[27rpx]"/>
          <view class="f-row j-s-e f-row f-a-c mt-[48rpx]  px-[24rpx]">
            <view class="left_color_box fz-10">{{ track[1].text }}</view>
            <nut-input-number
                v-model.number="track[1].value"
                input-width="3rem"
                style="height: 1rem"
                button-size="1.8rem"
                :min="track[1].min"
                :max="track[1].max"
                :decimal-length="0"
            >
              <template #leftIcon>
               <umy-img src="@/static/lottery/track_reduce.png" class="w-[50rpx]"/>
              </template>

              <template #rightIcon>
                <umy-img src="@/static/lottery/track_add.png" class="w-[50rpx]"/>
              </template>
            </nut-input-number>
          </view>
          <view class="f-row f-a-c mt-[27rpx] ml-[auto] fz-13">
            <view class="rounded-[8rpx] border-1 py-[12rpx] px-[22rpx] mr-[8rpx]" :class="selectNum!=0?'border-[#dddfed] text-[#7e8692]':'border-[#58b7f6] text-[#f7fbff] sel_num'" @tap.stop="track[1].value=5;selectNum=0">{{$t('5期')}}</view>
            <view class="rounded-[8rpx] border-1 py-[12rpx] px-[22rpx] mr-[8rpx]" :class="selectNum!=1?'border-[#dddfed] text-[#7e8692]':'border-[#58b7f6] text-[#f7fbff] sel_num'" @tap.stop="track[1].value=10;selectNum=1">{{$t('10期')}}</view>
            <view class="rounded-[8rpx] border-1 py-[12rpx] px-[22rpx] mr-[8rpx]" :class="selectNum!=2?'border-[#dddfed] text-[#7e8692]':'border-[#58b7f6] text-[#f7fbff] sel_num'" @tap.stop="track[1].value=15;selectNum=2">{{$t('15期')}}</view>
            <view class="rounded-[8rpx] border-1 py-[12rpx] px-[22rpx] mr-[24rpx]" :class="selectNum!=3?'border-[#dddfed] text-[#7e8692]':'border-[#58b7f6] text-[#f7fbff] sel_num'" @tap.stop="track[1].value=20;selectNum=3">{{$t('20期')}}</view>
          </view>
          <view class="bg-[#e3e5f8] opacity-60 w-full h-[2rpx] mt-[46rpx]"/>
          <view class="f-row j-s-e f-row f-a-c mt-[25rpx]  px-[24rpx]">
            <view class="left_color_box fz-10">{{ $t('追号类型') }}</view>
            <view class="f-row f-a-c fz-13">
              <view class="rounded-[8rpx] border-1 py-[12rpx] px-[22rpx] mr-[8rpx]" :class="track_mul?'border-[#dddfed] text-[#7e8692]':'border-[#58b7f6] text-[#f7fbff] sel_num'" @tap.stop="track[3].value=1;track[4].value=1;track_mul=false">{{$t('平倍追号')}}</view>
              <view class="rounded-[8rpx] border-1 py-[12rpx] px-[22rpx] mr-[8rpx]" :class="!track_mul?'border-[#dddfed] text-[#7e8692]':'border-[#58b7f6] text-[#f7fbff] sel_num'" @tap.stop="track_mul=true">{{$t('翻倍追号')}}</view>
            </view>
          </view>
          <view class="bg-[#e3e5f8] opacity-60 w-full h-[2rpx] mt-[42rpx]"/>
          <view class="f-row j-s-e f-row f-a-c mt-[48rpx]  px-[24rpx]">
            <view class="left_color_box fz-10">{{ track[2].text }}</view>
            <nut-input-number
                v-model.number="track[2].value"
                input-width="3rem"
                style="height: 1rem"
                button-size="1.8rem"
                :min="track[2].min"
                :max="track[2].max"
                :decimal-length="0"
            >
              <template #leftIcon>
                <umy-img src="@/static/lottery/track_reduce.png" class="w-[50rpx]"/>
              </template>

              <template #rightIcon>
                <umy-img src="@/static/lottery/track_add.png" class="w-[50rpx]"/>
              </template>
            </nut-input-number>
          </view>
          <view class="bg-[#e3e5f8] opacity-60 w-full h-[2rpx] mt-[42rpx]"/>
          <view class="f-row f-row f-a-c mt-[48rpx] j-s-e px-[24rpx]" v-if="track_mul">
            <view class="f-row f-a-c">
              <view class="left_color_box fz-10 mr-[47rpx]">{{ track[3].text }}</view>
              <nut-input-number
                  v-model.number="track[3].value"
                  input-width="3rem"
                  style="height: 1rem"
                  button-size="1.8rem"
                  :min="track[3].min"
                  :max="track[3].max"
                  :decimal-length="0"
              >
                <template #leftIcon>
                  <umy-img src="@/static/lottery/track_reduce.png" class="w-[50rpx]"/>
                </template>

                <template #rightIcon>
                  <umy-img src="@/static/lottery/track_add.png" class="w-[50rpx]"/>
                </template>
              </nut-input-number>
              <view class="left_color_box fz-10 ">{{ track[3].unit }}</view>
            </view>
            <view class="f-row f-a-c">
              <view class="left_color_box fz-10 mr-[20rpx]">{{ track[4].text }}</view>
              <nut-input-number
                  v-model.number="track[4].value"
                  input-width="3rem"
                  style="height: 1rem"
                  button-size="1.8rem"
                  :min="track[4].min"
                  :max="track[4].max"
                  :decimal-length="0"
              >
                <template #leftIcon>
                  <umy-img src="@/static/lottery/track_reduce.png" class="w-[50rpx]"/>
                </template>

                <template #rightIcon>
                  <umy-img src="@/static/lottery/track_add.png" class="w-[50rpx]"/>
                </template>
              </nut-input-number>
              <view class="left_color_box fz-10">{{ track[4].unit }}</view>
            </view>
          </view>
          <view class="bg-[#e3e5f8] opacity-60 w-full h-[2rpx] mt-[34rpx]" v-if="track_mul"/>
          <view class="f-row px-[24rpx] mt-[24rpx] f-a-c" @tap.stop="track[5].value !=2 ? (track[5].value =2) : (track[5].value = 1)">
            <umy-img src="/src/static/chat/chat_check.png" class="w-[30rpx] h-[30rpx]"  v-if="track[5].value==1"/>
            <umy-img src="/src/static/chat/chat_checked.png" class="w-[30rpx]  h-[30rpx]" v-else/>
            <view class="fz-10 text-[#333] ml-[5rpx]"> {{  track[5].text }}</view>
          </view>
          <view class="h-[36rpx] bg-[#F2F3FA] w-full mt-[40rpx]"/>
          <view class="f-row f-a-c text-[#65a4f6] f-j-c mt-[24rpx] fz-12"  @tap="unfold = !unfold">
            <view>{{$t('追号详情')}}</view>
            <nut-icon name="triangle-down" custom-color="#65a4f6" v-if="!unfold"/>
            <nut-icon name="triangle-up" custom-color="#65a4f6" v-else/>
          </view>
          <view class="w-[100%] ">
            <div class="f-col j-s-e mb-[10rpx] mt-[38rpx] mx-[55rpx]  text-[#3f4142]" v-if="unfold">
              <div class="f-row j-s-e bg-[#f1f2f9] pt-[25rpx] pb-[20rpx] fz-10">
                <span class="w-[15%] text-center">{{ $t('期数') }}</span>
                <span class="w-[45%] text-center">{{ $t('期号') }}</span>
                <span class="w-[15%] text-center">{{ $t('倍数') }}</span>
                <span class="w-[25%] text-center">{{ $t('投注金额') }}</span>
              </div>
              <div class="f-row j-s-e mt-[16rpx] py-[12rpx] fz-10" v-for="(k, i) in infodata" :key="k.Order">
                <span class="w-[15%] text-center">{{ $t('第') + (i + 1) + $t('期') }}</span>
                <span class="w-[45%] text-center">{{ k.Order }}</span>
                <span class="w-[15%] text-center">{{ k.Mul }}</span>
                <span class="w-[25%] text-center">{{ k.Sum }}</span>
              </div>
            </div>
          </view>
          <view class="h-[2rpx] bg-[#e3e5f8] w-full mt-[20rpx] opacity-50"/>
        </view>
      </scroll-view>

      <div class="w-[100%] bg-[#F2F3FA] f-row pt-[36rpx] pb-[20rpx] px-[36rpx]  j-s-e bsall f-a-c" :class="showDisabled?'opacity-55 pointer-events-none':''">
        <view class="f-row fz-12 f-col">
          <p class=" textbasket ">
            {{ $t('共') }}
            <b> {{ data.length * (infodata.length || 1) }} </b>
            {{ $t('注') }}
            <b> {{ totalVal }} </b>
          </p>
          <p >
            {{ $t('余额:') }}
            <span v-numcomma="mUser.getWalletItem().Balance" class="text-[#e43928]"/>
          </p>
        </view>
        <view class="track_enter fz-13 text-[#f1f2f9] px-[41rpx] py-[35rpx]"  :class="( !totalVal)?'pointer-events-none opacity-50':''" @tap="betPopup">  {{ $t('确认追号') }}</view>
      </div>
    </div>
  </nut-popup>
  <bet-track teleport="body" ref="betTrackRef" :betLoading="betLoading" :totalVal="totalVal" @betConfime="bet" />
  <bet-suc teleport="body" ref="betSucRef" />
</template>

<script lang="ts" setup>
import {  computed, reactive, ref, watch } from 'vue';
import {  useUser } from '@/store';
import Decimal from 'decimal.js';
import { t } from '@/i18n';
import {lotteryPeriodNum, lotteryTraceCalc, lotteryBetTraceAdd, lotteryBetTraceLiveAdd} from '@/api/lottery';
import { getBasket } from './basket';
import { useLotteryData as useLottery } from '@/store';
import betTrack from './betTrack.vue';
import betSuc from './betSuc.vue';
import UmyImg from "@/components/umy-img.vue";

const showPeriod=ref(false)
const mUser = useUser();
const selectNum=ref(0)
const track_mul=ref(false)
const betSucRef = ref<{ setData: (d?: any, c?: boolean) => void }>();
const betTrackRef = ref<{ setData: (d: any,nowLength:number,list:any) => void }>();
const { mSelNume, reqData,simplexCode,locationSimplexCode } = getBasket();
const initData = [
  { key: 'StartPeriod', text: t('起始期号'), value: '' },
  { key: 'TracePeriodNum', text: t('追号期数'), max: 120, min: 1, value: 5 },
  { key: 'FirstMul', text: t('起始倍数'), max: 99999, min: 1, value: 1 },
  { key: 'Interval', text: t('每隔'),unit:t('期'), max: 120, min: 1, value: 1 },
  { key: 'Mul', text: t('金额翻'),unit:t('倍'), max: 99999, min: 1, value: 1 },
  {
    key: 'TraceStopMethod',
    text: t('中奖即停'),
    options: [
      { title: t('中奖即停'), value: 2 },
      { title: t('不中即停'), value: 3 }
    ],
    value: 1
  }
];
const track = reactive(JSON.parse(JSON.stringify(initData)));


const unfold = ref(false);
const periods = ref<{ text: string; value: string }[]>([]);
let inter: number | undefined;
watch(
  () => [track[0].value, track[1].value, track[2].value, track[3].value, track[4].value, track[5].value],
  () => {
    // lotteryPeriodTrend
    if (inter) {
      clearTimeout(inter);
      inter = undefined;
    }

    inter = setTimeout(() => {
      betInfo();
    }, 800);
  }
);
const infodata = ref<{ Mul: string; Sum: number; Order: string }[]>([]);
function betInfo() {
  const data = betData() as ILotteryBetAddTrace;
  if (!data.List?.length || Object.values(data).findIndex((x) => !x) > -1) {
    return;
  }
  lotteryTraceCalc(data).then((x) => {
    infodata.value = [];
    (x.data?.Details || []).forEach((res) => {
      res.Data.forEach((d, i) => {
        if (!infodata.value[i]) {
          infodata.value[i] = {
            Mul: d.TimeNum,
            Sum: +d.Amount,
            Order: d.PeriodNo
          };
        } else {
          infodata.value[i].Sum += +d.Amount;
        }
      });
    });
  });
}
const totalVal = computed(() => {
  return infodata.value.reduce((v, r) => v + r.Sum, 0);
});
const props = defineProps({
  Mul: {
    type: Number,
    default: 0
  },
  show: {
    type: Boolean,
    default: false
  },
  showDisabled: {
    type: Boolean,
    default: false
  },
  data:{
    type:Array,
    default:[]
  }
})



const emits = defineEmits(['update:show', 'confirm']);
const popupIndex = computed({
  get() {
    return props.show;
  },
  set(str: boolean) {
    emits('update:show', str);
  }
});

watch(popupIndex, (newBool) => {
  if (newBool) {
    if (mUser.isLogin) {
      getPeriodNum();
    }
  }
});

function getPeriodNum() {
  lotteryPeriodNum({
    LotteryCode: reqData.value.LotteryCode,
    Num: 10
  }).then((x) => {
    periods.value = (x.data || []).map((text) => ({ text, value: text }));
    track[0].value = periods.value[0]?.value || '';
    betInfo();
  });
}

function betData() {
  const LotteryCode = reqData.value.LotteryCode as string;
  const List = props.data
    .map((x) => {
      const { TabCode, PageCode } = mSelNume.value(x.code);
      if (TabCode) {
        if (simplexCode.value.some((x) => PageCode?.includes(x))) {
          return {
            Bets: x.Fss?.map((item) => {
              return item.code;
            }),
            Amount: x.value + '',
            PlayCode: [TabCode, PageCode].join(',')
          };
        } else if (locationSimplexCode.value.some((x) => PageCode?.includes(x))) {
          return {
            Bets: [
              ...new Set([
                // 使用 Set 去重
                ...x.code.split(','), // 第一部分：x.code 按逗号分隔
                ...(x.Input // 优先使用 x.Input
                    ? x.Input.map((item) => item.code) || [] // 如果 x.Input 存在，按逗号分隔
                    : []) // 提取 code 属性
              ])
            ],
            Amount: x.value + '',
            PlayCode: [TabCode, PageCode].join(',')
          };
        } else {
          return {
            Bets: x.code.split(','),
            Amount: x.value + '',
            PlayCode: [TabCode, PageCode].join(',')
          };
        }
      }
    })
    .filter((X) => X) as ILotteryBetAdd['List'];

  const lottery: { [k in string]: any } = {
    List,
    LotteryCode,
    Currency: mUser.user.Currency
  };
  track.forEach((x: any) => {
    if (x.key != 'StartPeriod') {
      lottery[x.key] = +x.value;
    } else {
      lottery[x.key] = x.value;
    }
  });
  return lottery;
}
const mLottery = useLottery();
const betLoading = ref(false);
function betPopup() {
  const bools = props.data.map((se) => !!mLottery.getNumRule(se.value, se.code)) as boolean[];
  if (bools.includes(true)) {
    return uni.showToast({ icon: 'fail', title: t('请先在购物篮设置金额') });
  }
  if (new Decimal(totalVal.value).gt(mUser.getWalletItem().Balance)) {
    return uni.showToast({ icon: 'fail', title: t('余额不足') });
  }
  if (betTrackRef.value) {
    betTrackRef.value.setData(props.data.length , props.data,infodata.value);
  }
}

function bet() {
  if (betLoading.value) {
    return;
  }
  const betdata = betData();
  if (
    Object.values(betdata)
      .map((x) => !!x)
      .includes(false)
  ) {
    track.forEach((x: any, i: number) => {
      if (i) {
        x.value = initData[i].value;
      }
    });
    // showToast('操作失败');
    return;
  }
  betLoading.value = true;
  let fun =lotteryBetTraceAdd
  if(props.Mul!=0){
    fun =lotteryBetTraceLiveAdd
    betdata.LiveMul = parseFloat(props.Mul)
  }
  fun(betdata as any)
    .then((r) => {
      if (r.status.Code == 'ES_1000') {
        if (betTrackRef.value) {
          betTrackRef.value.setData(0,[]);
        }
        emits('update:show', false);
        if (betSucRef.value) {
          betSucRef.value.setData(r.data, true);
        }
        mUser.apiWallet();
      } else {
        // showToast({ type: 'fail', message: r.status.Msg });
      }
    })
    .finally(() => {
      betLoading.value = false;
    });
}
</script>

<style lang="scss">
.dark {
  .left_color_box {
    color: #fff;
  }

  .bodyColor,
  .headColor {
    color: #b9a37a;
  }
}

.dark_green {
  .left_color_box {
    color: #fff;
  }

  .bodyColor,
  .headColor {
    color: #c9fc01;
  }
}

.ShowInputBox {
  height: 88vh;
}

.bodertext {
  border: 1px solid #ddd;

  &.isSel {
    border-color: #101f91;
    box-shadow: 0 0 3px 0 #1367ff;
  }
}

.baskets_box {
  // width: 1;
  .main_basket {
    height: calc(100% - 100px);
    overflow: hidden auto;
    -webkit-overflow-scrolling: touch;
  }

  .textbasket {
    color: var(--theme-color, #0c186c);
  }
}
.sel_num{
  background-image: linear-gradient(to top, #58b7f6, #58b7f6);
}
.track_enter{
  background-image:url('@/static/lottery/track_enter.png');
  background-size:100% 100%
}
</style>
