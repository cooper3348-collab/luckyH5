<template>
  <nut-popup v-model:visible="popupIndex" teleport="body" round position="bottom" class="ShowInputBox bsall" z-index="4004">
    <div class="baskets_box f-col w-[100%] h-[100%]  j-s-e bg-[#fff]">
      <div class="w-[100%] pl-[40rpx] pr-[40rpx] pt-[20rpx] f-row f-a-c j-s-e h-[88rpx] fz-14">
        <div class="f-row f-a-c">
          <div class="w-[48rpx] fz-18 h-[48rpx] f-row f-cc mr-[10rpx]">
            <nut-icon name="rect-down" size="1em" @tap="popupIndex = false" />
          </div>
          <span class="ml-[32rpx]">{{ $t('追号') }}</span>
        </div>
        <div class="f-row f-a-c">
          <!-- <WalletInfoBar v-show="!!mUser.getToken" /> -->
          <!-- <p class="f-row f-a-c">
            <i class="wh14 mr1 lh14" lottery_typeicon="0.png"></i>
            <span v-numfmt="mUser.getWalletItem().Balance"></span>
          </p> -->
        </div>
      </div>
      <div class="w-[100%] main_basket f-col pb-[80rpx] px-[24rpx]">
        <div class="f-row j-s-e f-row f-a-c mt-[20rpx]">
          <div class="left_color_box fz-14">{{ track[0].text }}</div>
          <!-- <van-dropdown-menu class="w-[400rpx] rounded-[10rpx]" style="background: #f2f2f2" @tap="getPeriodNum">
            <van-dropdown-item class="DropdownLis" v-model="track[0].value" :options="periods" />
          </van-dropdown-menu> -->
          <div class="w-[400rpx]">
            <uni-data-select v-model="track[0].value" @tap="getPeriodNum" :localdata="periods" />
          </div>
        </div>
        <div class="f-row j-s-e f-row f-a-c mt-[20rpx]" v-for="text in track.slice(1, -1)" :key="text.text">
          <div class="left_color_box fz-14">{{ text.text }}</div>
          <nut-input-number
            v-model.number="text.value"
            input-width="6rem"
            style="height: 1rem"
            button-size="1.8rem"
            :min="text.min"
            :max="text.max"
            :decimal-length="0"
          />
        </div>
        <div class="f-row j-s-e f-row f-a-c mt-[20rpx]">
          <div class="left_color_box fz-14">{{ track[track.length - 1].text }}</div>
          <div class="f-row f-a-c">
            <div v-for="m in track[track.length - 1].options || []" :key="m.value" class="ml-[10rpx]">
              <nut-button
                size="mini"
                @tap.stop="track[track.length - 1].value != m.value ? (track[track.length - 1].value = m.value) : (track[track.length - 1].value = 1)"
                :type="track[track.length - 1].value == m.value ? 'primary' : 'default'"
                :custom-style="{ color: track[track.length - 1].value != m.value ? undefined : '#fff' }"
              >
                {{ m.title }}
              </nut-button>
            </div>
          </div>
        </div>
        <div class="w-[100%] mt-[40rpx]">
          <div class="f-col j-s-e fz-12 mb-[10rpx]" v-if="unfold">
            <div class="f-row j-s-e headColor">
              <span class="w-[15%] text-center">{{ $t('期数') }}</span>
              <span class="w-[45%] text-center">{{ $t('期号') }}</span>
              <span class="w-[15%] text-center">{{ $t('倍数') }}</span>
              <span class="w-[25%] text-center">{{ $t('总投注/折扣') }}</span>
            </div>
            <scroll-view scroll-y class="max-h-[30vh]">
              <div class="f-row j-s-e mt-[16rpx] py-[12rpx] bodyColor" v-for="(k, i) in infodata" :key="k.Order">
                <span class="w-[15%] text-center">{{ $t('第') + (i + 1) + $t('期') }}</span>
                <span class="w-[45%] text-center">{{ k.Order }}</span>
                <span class="w-[15%] text-center">{{ k.Mul }}</span>
                <span class="w-[25%] text-center">{{ k.Sum }}</span>
              </div>
            </scroll-view>
          </div>
          <nut-button
            @tap="unfold = true"
            block
            type="primary"
            custom-color="var(--theme-color)"
            size="mini"
            v-if="!unfold"
            class="w-[100%] f-row f-cc f-s"
          >
            {{ $t('展开追号详情') }} +
          </nut-button>
          <nut-button @tap="unfold = false" block type="primary" custom-color="var(--theme-color)" size="mini" v-else class="w-[100%] f-row f-cc f-s">
            {{ $t('收起追号详情') }} -
          </nut-button>
        </div>
      </div>
      <div class="w-[100%] butinfo h-[120rpx] f-row p-[16rpx] mb-[var(--umy-nav-bottom)] j-s-e bsall">
        <p class="fz-12 textbasket mt-[24rpx] mb-[24rpx]">
          {{ $t('共') }}
          <b> {{ basketsLen * (infodata.length || 1) }} </b>
          {{ $t('注') }}
          <b> {{ totalVal }} </b>
        </p>
        <div>
          <nut-button
            :loading="betLoading"
            custom-color="var(--theme-color)"
            :disabled="totalVal > +mUser.getWalletItem().Balance || !totalVal"
            type="primary"
            @tap="betPopup"
          >
            {{ $t('确认追号') }}
          </nut-button>
          <van-button
            type="primary"
            class="w-[38vw] ml-[12px]"
            @tap.stop="popupYb = true"
            :style="{ opacity: +Yb && totalVal > +mUser.getWalletItem().Balance ? 1 : 0 }"
            v-if="+Yb && totalVal > +mUser.getWalletItem().Balance"
          >
            <div class="f-col f-cc fz-11">
              <b class="fz-13 mb-[4rpx]">{{ $t('去转出') }}</b>
              <span>
                {{ $t('余额宝') }}
                <span v-numcomma="Yb"></span>
              </span>
            </div>
          </van-button>
        </div>
      </div>
    </div>
  </nut-popup>
  <nut-popup v-model:visible="popupYb" closeable position="right" teleport="body" class="w-[100%] h-[100%]">
    <Transfer noBack type="out" @close="(popupYb = false), YbBalance(true)" />
  </nut-popup>
  <bet-track teleport="body" ref="betTrackRef" :betLoading="betLoading" :totalVal="totalVal" @betConfime="bet" />
  <bet-suc teleport="body" ref="betSucRef" />
</template>

<script lang="ts" setup>
import { type Ref, computed, reactive, toRef, ref, watch, inject } from 'vue';
import { useConfig, useUser } from '@/store';
import Decimal from 'decimal.js';
import { t } from '@/i18n';
import {lotteryPeriodNum, lotteryTraceCalc, lotteryBetTraceAdd, lotteryBetTraceLiveAdd} from '@/api/lottery';
import { getBasket } from './basket';
import { useLotteryData as useLottery } from '@/store';
import betTrack from './betTrack.vue';
import betSuc from './betSuc.vue';
import Transfer from './YuEBao/Transfer.vue';
import { getYbBalance } from '@/api/user';

const popupYb = ref(false);
const Yb = ref('0');
const mUser = useUser();
const betSucRef = ref<{ setData: (d?: any, c?: boolean) => void }>();
const betTrackRef = ref<{ setData: (d?: any) => void }>();
const { mSelNume, basketsArrs, basketsLen, getRebate, baskets, reqData,simplexCode,locationSimplexCode } = getBasket();
const initData = [
  { key: 'StartPeriod', text: t('起始期号'), value: '' },
  { key: 'TracePeriodNum', text: t('追号期数'), max: 120, min: 1, value: 1 },
  { key: 'FirstMul', text: t('起始倍数'), max: 99999, min: 1, value: 1 },
  { key: 'Interval', text: t('间隔期数'), max: 120, min: 1, value: 1 },
  { key: 'Mul', text: t('每次翻倍'), max: 99999, min: 1, value: 1 },
  {
    key: 'TraceStopMethod',
    text: t('停追方式'),
    options: [
      { title: t('中奖即停'), value: 2 },
      { title: t('不中即停'), value: 3 }
    ],
    value: 1
  }
];
const track = reactive(JSON.parse(JSON.stringify(initData)));
// const oddItemRef = inject('oddItemRef') as Ref<any>;
// watch(
//   () => oddItemRef.value?.stateData?.Period,
//   () => {
//     if (popupIndex.value) {
//       getPeriodNum();
//     }
//   }
// );
function YbBalance(bool = false) {
  if (mUser.user.Currency) {
    getYbBalance({ Currency: mUser.user.Currency }).then((x) => {
      Yb.value = x.data?.data?.Balance || 0;
    });
    if (bool) {
      mUser.apiWallet();
      // mUser.fetchUserInfo();
    }
  }
}

watch(
  () => mUser.user.Currency,
  () => YbBalance()
);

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
    betInfo();
    if (mUser.isLogin) {
      YbBalance();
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
    const index = periods.value.findIndex((x) => x.value == track[0].value);
    if (index == -1) {
      track[0].value = periods.value[0]?.value || '';
    }
  });
}

function betData() {
  const LotteryCode = reqData.value.LotteryCode as string;
  console.log( basketsArrs.value)
  const List = basketsArrs.value
    .map((x) => {
      const { TabCode, PageCode } = mSelNume.value(x.code);
      if (TabCode) {
        if (simplexCode.value.some((x) => PageCode?.includes(x))) {
          return {
            Bets: x.Fss?.map((item) => {
              return item.code;
            }),
            Rebate: getRebate(PageCode),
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
            Rebate: getRebate(PageCode),
            Amount: x.value + '',
            PlayCode: [TabCode, PageCode].join(',')
          };
        } else {
          return {
            Bets: x.code.split(','),
            Rebate: getRebate(PageCode),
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
  const bools = basketsArrs.value.map((se) => !!mLottery.getNumRule(se.value, se.code)) as boolean[];
  if (bools.includes(true)) {
    return uni.showToast({ icon: 'fail', title: t('请先在购物篮设置金额') });
  }
  if (new Decimal(totalVal.value).gt(mUser.getWalletItem().Balance)) {
    return uni.showToast({ icon: 'fail', title: t('余额不足') });
  }
  if (betTrackRef.value) {
    betTrackRef.value.setData(basketsLen.value,basketsArrs.value,infodata.value);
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
        baskets.value = {};
        if (betTrackRef.value) {
          betTrackRef.value.setData(basketsLen.value,basketsArrs.value);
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
</style>
