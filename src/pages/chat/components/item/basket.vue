<template>
  <nut-popup v-model:visible="popupIndex" round position="bottom" pop-class="ShowInputBox bsall bg-nut-popup z-[100]" @open="open(true)" @close="open(false)">
    <div class="f-col w_100 h_100 bg-[var(--theme-n-color-2,#ffffff)]">
      <div class="w_100 pl-[40rpx] pr-[40rpx] pt-[20rpx] f-row f-a-c j-s-e h-[88rpx] fz-14">
        <div class="f-row f-a-c">
          <nut-icon name="arrow-down" @tap.stop="popupIndex = false" />
          <umy-img :src="`/static/lottery/typeicon/${lotteryImgbgs[mCode.lotteryCode]}`" class="w-[52rpx] h-[52rpx] rounded-full ml-[28rpx]" />
          <div class="ml-[12rpx] f-col f-a-c">
            <b class="w_100 fz-14">
              {{ mCode.gameName }}

            </b>
          </div>
        </div>
      </div>
      <div class="p-[8rpx] pl-[24rpx] mt0 pb0 _theme-txt">
        <b> {{ $t('跟投期号') }}:{{ mCode.PeriodNo }}  </b>
      </div>
      <scroll-view scroll-y class="w-[100%] max-h-[46vh] min-h-[220rpx] main_basket pb-[20rpx]">
        <div class="f-row w-[100%] p-[24rpx] pt-[30rpx] pb-[22rpx]" v-for="(se, basketId) in betData.filter((x) => !x.disabled)" :key="basketId">
          <div class="f-col w-[220rpx] f-s f-cc">
            <b class="w-[100%] f-row f-a-c j-s-e fz-12 sel_name">
              <span>
                {{ se.PlayTypName }}
                {{ se.PlaySubTypName }}
              </span>
            </b>
            <nut-ellipsis
              direction="start"
              :content="se.PlayName.join(',')"
              :expand-text="t('展开')"
              :collapse-text="t('收起')"
              class="w-[100%] fz-12 sel_cname_p"
            />
          </div>
          <div class="f-row f-a-c h-[100rpx] ml-[10rpx]">
            <div
              class="w-[100%] rounded-[10rpx] pr-[8rpx] pl-[20rpx] text-n-c f-row f-a-c bodertext fz-16 p-r"
              :class="{ isSel: selBackIndex == 'all' || selBackIndex == basketId }"
            >
              <span class="mr-[16rpx] f-row f-cc" style="color: #888">
                <umy-img :src="imgSrc(mUser.getWalletItem().Image)" class="w-[48rpx] h-[48rpx]">
                  <template #error>{{ Unit }}</template>
                </umy-img>
              </span>

              <b class="numBet f-row">
                <nut-input
                  type="number"
                  autocomplete="off"
                  v-model="se.list.Amount"
                  @focus="(selBackIndex = basketId), (se.list.Amount = +se.list.Amount || ''), (fastAll = '')"
                  :placeholder="$t('投注金额')"
                  @input="(t, e) => (se.list.Amount = formatToTwoDecimals(e.detail.value) || '')"
                  format-trigger="onBlur"
                  class="p-[0] m-[0] numcell"
                ></nut-input>
              </b>
              <p
                class="fz-11 leading-[28rpx] h-[28rpx] w-[100%] p-a left-[0] bottom-[-32rpx] error_tips"
                style="opacity: 0.8; color: red"
                v-if="mLottery.getNumRule(+se.list.Amount, se.PlatCode)"
              >
                {{ mLottery.getNumRule(+se.list.Amount, se.PlatCode) }}
              </p>
            </div>
            <div class="f-col f-j-c f-a-e f-s mx-[20rpx]">
              <b class="f-row j-s-e fz-12 mb-[8rpx] sel_cname">
                <nut-icon name="close" size="1em" @tap="se.disabled = true" />
              </b>
              <span class="fz-12">@{{ se.list.SelBets?.Odds?.join('//') || se.list.SelBets?.Odd }}</span>
            </div>
          </div>
        </div>
        <!--        <div-->
        <!--          class="f-row f-a-c j-s-e w_100 px-[24rpx] pt-[30rpx] pb-[12rpx]"-->
        <!--          :class="{ isDisabled: se.disabled }"-->
        <!--          v-for="se in betData"-->
        <!--          :key="se.PlaySubTypName + se.PlayName.join(',')"-->
        <!--        >-->
        <!--          <div class="f-col w_50 mr-[10rpx]">-->
        <!--            <b class="w_100 f-row f-a-c j-s-e fz-12">-->
        <!--              <span>-->
        <!--                {{ se.PlayTypName }}-->
        <!--                {{ se.PlaySubTypName }}-->
        <!--              </span>-->
        <!--            </b>-->
        <!--            <b class="w_100 f-row j-s-e fz-12">-->
        <!--              <span class="sel_cname_p">{{ se.PlayName.join(',') }}</span>-->
        <!--            </b>-->
        <!--            <b class="w_100 f-row j-s-e fz-12">-->
        <!--              <span class="sel_cname_p">@{{ se.list.SelBets?.Odds?.join('//') || se.list.SelBets?.Odd }}</span>-->
        <!--            </b>-->
        <!--          </div>-->
        <!--          <div-->
        <!--            class="h-[100rpx] w_40 rounded-[10rpx] pr-[8rpx] pl-[20rpx] text-n-c f-row f-a-c bodertext fz-16 p-r"-->
        <!--            :class="{ isSel: !se.disabled && se.bool }"-->
        <!--          >-->
        <!--            <span class="mr-[16rpx]" style="color: #888">-->
        <!--              <umy-loadingimg :src="imgSrc(mUser.getWalletItem().Image)" class="w-[48rpx] h-[48rpx]">-->
        <!--                <template #error>{{ Unit }}</template>-->
        <!--              </umy-loadingimg>-->
        <!--            </span>-->
        <!--            <b>-->
        <!--              <nut-input-->
        <!--                type="number"-->
        <!--                autocomplete="off"-->
        <!--                @focus="selFun(se), (se.list.Amount = +se.list.Amount || ''), (fastAll = '')"-->
        <!--                :modelValue="se.list.Amount || ''"-->
        <!--                :placeholder="$t('跟投金额')"-->
        <!--                @input="(t, e) => (se.list.Amount = +formatToTwoDecimals(e.detail.value) || '')"-->
        <!--                class="p-[0] m-[0] numcell"-->
        <!--              ></nut-input>-->
        <!--            </b>-->
        <!--            <i v-if="se.BetNum > 1" class="p-a r-[20rpx] fz-14" style="opacity: 0.6"> x{{ se.BetNum }} </i>-->
        <!--            <p-->
        <!--              class="fz-12 h-[28rpx] w_100 p-a b0 l0"-->
        <!--              style="opacity: 0.8; color: red; transform: translateY(0.475rem)"-->
        <!--              v-if="mLottery.getNumRule(+se.list.Amount, se.PlatCode)"-->
        <!--            >-->
        <!--              {{ mLottery.getNumRule(+se.list.Amount, se.PlatCode) }}-->
        <!--            </p>-->
        <!--          </div>-->
        <!--          <span class="f-row f-cc w_10">-->
        <!--            <nut-icon name="close" color="red" class="ml-[16rpx]" size="1em" @tap.stop="se.disabled = true" />-->
        <!--          </span>-->
        <!--        </div>-->
      </scroll-view>
      <div class="px-[20rpx] py-[16rpx] f-col j-s-e">
        <div class="f-row j-s-e">
          <div class="buts text-[#fff] f-row f-a-c">
            <div v-for="(but, index) in mButs" :key="but" class="p-r w-[90rpx] h-[60rpx] f-row f-cc">
              <umy-img class="p-r w-[100%] h-[100%]" @tap.stop="setMoney(+but)" :src="`@/static/lottery/pticon/c0${index + 1}.png`" />
              <span class="p-a fz-12 pb-[20rpx]">
                {{ but }}
              </span>
            </div>
          </div>
          <div class="f-row f-a-c w-[320rpx]">
            <span class="f-s fz-12">
              {{ $t('批量修改') }}
            </span>
            <b class="w-[100%] ml-[8rpx] bodertext leading-[64rpx] f-row f-cc" style="border-radius: 8rpx" :class="{ isSel: selBackIndex == 'all' }">
              <nut-input
                type="number"
                class="p-[0_8rpx] m-[0] numcell"
                :modelValue="fastAll"
                :placeholder="$t('批量设置')"
                @input="
                  (t, e) => {
                    fastAll = +formatToTwoDecimals(e.detail.value) || '';
                    setMoney(fastAll);
                  }
                "
                @focus="(fastAll = +fastAll || ''), setMoney(fastAll)"
              ></nut-input>
            </b>
          </div>
        </div>
      </div>

      <div class="w-[100%] butinfo h-[292rpx] f-col pt-[32rpx] pl-[24rpx] pr-[24rpx]">
        <div class="f-row f-a-c j-s-e w-[100%]">
          <div v-if="mCode.dTime.typ == 'time'" class="w-[100%] f-row f-a-c j-s-e">
            <div class="w-[calc(50%_-_8rpx)]">
              <nut-button block type="primary" custom-class="w-[calc(50%_-_8rpx)]" @tap="reset">
                {{ $t('重置') }}
              </nut-button>
            </div>
            <div class="w-[48%]">
              <nut-button
                block
                type="primary"
                :disabled="betDetail.Amount > +mUser.getWalletItem().Balance || !betDetail.betMap.length"
                @tap.stop="bet"
              >
                <div class="f-col f-cc fz-12 text-[#fff]">
                  <b class="fz-13 mb-[2rpx] leading-[30rpx]">{{ $t('投注') }}</b>
                  <span class="leading-[30rpx]"
                    >{{ $t('余额') }}
                    <span v-numcomma="mUser.getWalletItem().Balance" />
                  </span>
                </div>
              </nut-button>
            </div>
          </div>
          <b v-else class="w-[100%] h-[100%] fz-16 f-row f-cc rounded-[12rpx]">{{ $t(mCode.dTime.typ) }}</b>
        </div>
        <p class="fz-12 textbasket mt-[24rpx] mb-[24rpx]">
          {{ $t('共') }}
          <b>
            {{ betDetail.Num }}
          </b>
          {{ $t('注') }}
          <b>
            {{ betDetail.Amount }}
          </b>
        </p>
      </div>
    </div>
  </nut-popup>
  <bet-suc ref="betSucRef" />
</template>

<script lang="ts" setup>
import {lotterybetAdd, lotterybetLiveAdd, lotteryBetState, lotteryListOdd, lotteryState} from '@/api/lottery';
import { useLotteryData as useLottery, useUser } from '@/store';
import { computed, reactive, ref, watch, onMounted, nextTick } from 'vue';
import betSuc from '@/pages/lottery/page/betSuc.vue';
import { t } from '@/i18n';
import { lotteryImgbgs } from '@/pages/view/casino/component';
import { imgSrc } from '@/api/axios';
import { getBasket } from '@/pages/lottery/page/basket';
const selBackIndex = ref<any>('');
const mLottery = useLottery();
const fastAll = ref<any>('');
const { basketsArrs, formatToTwoDecimals,mSelNume } = getBasket();
const mButs = computed(() => (mLottery.getRule?.QuickAmounts || '50,100,200,500').split(/,|，/g).slice(0, 4));

function setMoney(num: any) {
  selFun();
  num = formatToTwoDecimals(num);
  if (selBackIndex.value == 'all') {
    fastAll.value = num;
    basketsArrs.value.forEach((X) => {
      X.value = +num || '';
    });
  } else if (typeof selBackIndex.value == 'number') {
    basketsArrs.value[selBackIndex.value].value = num;
  }
}
const betSucRef = ref();
const popupIndex = ref(false);

interface ULotteryBetAddSuccessList extends OLotteryBetAddSuccessList {
  bool: boolean;
  PlatCode: string;
  disabled: boolean;
  list: {
    PlayCode: string;
    Amount: any;
    LotteryCode: string;
    Bets: string[];
    SelBets?: {
      Code: string;
      Name: string;
      Odd: string;
      Odds: string[];
      PageCode: string;
      PageName: string;
      TabCode: string;
      TabName: string;
      cName: string;
    };
  };
}

const betData = ref<ULotteryBetAddSuccessList[]>([]);

const open=(data:boolean)=>{
  uni.$emit('basket-open', {data:data});
}
// const mIdx = computed({
//   set(bool: boolean) {
//     if (!bool) {
//       betData.value.forEach((x) => {
//         x.bool = false;
//       });
//     }
//   },
//   get() {
//     return betData.value.findIndex((x) => !x.disabled && x.bool) > -1;
//   }
// });
// watch(popupIndex, (bool) => {
//   if (!bool) {
//     mIdx.value = false;
//   }
// });
const Unit = 'Guest';
const mUser = useUser();
const TypCodeList = ref<OLotteryListOdd[]>([]);
let betMapData: any;
const mCode = reactive<{
  typCode: string;
  lotteryCode: string;
  PeriodNo: string;
  gameName: string;
  dTime: { time: number; typ: 'time' | '已封盘' | string };
}>({
  lotteryCode: '',
  typCode: '',
  PeriodNo: '',
  gameName: '',
  dTime: { time: 0, typ: 'time' }
});
function selFun(se?: ULotteryBetAddSuccessList) {
  if (se) {
    betData.value.forEach((x) => {
      x.bool = false;
    });
    se.bool = true;
    fastAll.value = se.list.Amount;
    selBackIndex.value = '';
  } else {
    selBackIndex.value = 'all';
    betData.value.forEach((x, i) => {
      x.bool = true;
      if (i == 0) {
        fastAll.value = x.list.Amount;
      }
    });
  }
}

watch(fastAll, () => {
  betData.value.forEach((x) => {
    if (x.bool) {
      x.list.Amount = fastAll.value;
    }
  });
});

function reset() {
  betData.value = JSON.parse(JSON.stringify(betMapData));
  selBackIndex.value = '';
  fastAll.value = '';
}
const props = defineProps<{
  Mul: number;
}>();
const emits = defineEmits(['update:send']);
const betDetail = computed(() => {
  const bets = betData.value.filter((x) => !x.disabled) || [];
  if (bets.length == 0) {
    return {
      Num: 0,
      Amount: 0,
      bet: {} as ILotteryBetAdd,
      betMap: []
    };
  }
  return {
    Num: bets.map((x) => x.BetNum).reduce((a, b) => a + b),
    Amount: bets.map((x) => +x.list.Amount * x.BetNum).reduce((a, b) => a + b),
    bet: {
      Currency: mUser.user.Currency,
      LiveMul:parseFloat(String(props.Mul || 0)),
      LotteryCode:mCode.lotteryCode,
      List: bets.map((x) => ({
        Bets: x.list.Bets,
        Amount: x.list.Amount,
        // Rebate:getRebate(PageCode),
        LotteryCode: x.list.LotteryCode,
        PlayCode: x.list.PlayCode
      }))
    } as ILotteryBetAdd,
    betMap: bets
  };
});

function getDisabled() {
  mCode.dTime.typ = '已封盘';
  console.log(mCode);
}

function bet() {
  const betBools = new Set(betDetail.value.betMap.map((res) => !mLottery.getNumRule(+res.list.Amount, res.PlatCode)));
  if (betBools.size != 1 || betBools.has(false)) {
    return uni.showToast({ icon: 'none', title: t('金额不在有效范围内') });
  }
  mLottery.oldBasket = betDetail.value.bet;
  let fun=lotterybetLiveAdd
  if(betDetail.value.bet.LiveMul==0){
    fun=lotterybetAdd
  }
  fun(betDetail.value.bet).then((x) => {
    if (x.status?.Code == 'ES_1000') {
      let sendStr= betDetail.value.bet.List.map((item) => {
      return  item.Bets.map((x)=>{
          const { Name } = mSelNume.value(x);
          return [
            Name,
            item.Amount
          ].join(':') // or whatever default value you want for non-matching items
        })
      }).filter(Boolean).join(' | ')
      mLottery.betResult = x.data;
      if (betSucRef.value) {
        betSucRef.value.setData(x.data);
      }
      popupIndex.value = false;
      // mUser.api();
      emits('update:send',  {
        content: sendStr,
        extra: betDetail.value.bet.List
      });
      fastAll.value = '';
    } else {
      uni.showToast({ icon: 'none', title: x.status.Msg });
    }
  });
}

async function stateUpdate() {
  await lotteryBetState({ PlayCode: mCode.typCode, LotteryCode: mCode.lotteryCode }).then((res) => {
    if (res?.status?.Code == 'ES_1000') {
      if (res.data.Period !== mCode.PeriodNo) {
        mCode.dTime = { typ: '已封盘', time: 0 };
      } else if (res.data.Stage === 2) {
        mCode.dTime = { typ: 'time', time: (res.data.CountDown - res.data.CloseDuration) * 1000 };
        console.log(mCode);
      } else {
        mCode.dTime = { typ: '已封盘', time: 0 };
      }
      mCode.gameName = res.data.LotteryName;
    } else {
      mCode.dTime = { typ: res.status.Msg, time: 0 };
    }
  });
}

defineExpose({
  async open(data: { typCode: string; lotteryCode: string; data: ILotteryBetAdd; mapData: OLotteryBetAdd }) {
    betMapData = data.mapData.SuccessList.map((x, i) => {
      const listItem = JSON.parse(JSON.stringify(data.data.List[i]));
      listItem.SelBets = {
        Odd: listItem.Odd
      };
      console.log(listItem);
      return {
        ...x,
        bool: false,
        disabled: false,
        list: listItem,
        PlatCode: JSON.parse(JSON.stringify(data.data.List[i]))?.PlayCode?.split(',')?.shift() || ''
      };
    });
    //
    betData.value = JSON.parse(JSON.stringify(betMapData));
    console.log(betData.value );
    mCode.PeriodNo = data.mapData.SuccessList[0].PeriodNo;
    mCode.typCode = data.typCode;
    mCode.lotteryCode = data.lotteryCode;
    uni.showLoading({ title: t('正在获取注单消息。'), mask: true, icon: 'loading', duration: 0 });
    await stateUpdate();

    if (mCode.typCode) {
      await mLottery.apiLotteryRule(mCode.typCode, mCode.lotteryCode, mUser.user.Currency);
      await lotteryListOdd(mCode.typCode, mCode.lotteryCode).then((res) => {
        if (res.status.Code == 'ES_1000') {
          TypCodeList.value = res.data;
        }
      });
    }
    uni.hideLoading(true);
    popupIndex.value = true;
  }
});
watch(
  () => mUser.user.Currency,
  () => {
    mLottery.apiLotteryRule(mCode.typCode, mCode.lotteryCode, mUser.user.Currency);
  }
);
onMounted(() => nextTick(() => selFun()));
</script>

<style lang="scss" scoped>
.dark {
  ._theme-txt {
    color: #b9a37a;
  }
  .bodertext {
    color: #000;
  }
}
.dark_green {
  ._theme-txt {
    color: #c9fc01;
  }
  .bodertext {
    color: #000;
  }
}
.ShowInputBox {
  height: 72vh;
}

.bodertext {
  border: 2rpx solid #ddd;

  &.isSel {
    border-color: #101f91;
    box-shadow: 0 0 6rpx 0 #1367ff;
  }
}
.isDisabled {
  display: none;
}

.main_basket {
  max-height: 50vh;
  overflow: hidden auto;
  -webkit-overflow-scrolling: touch;
}

.textbasket {
  color: var(--theme-color, #0c186c);
}

.Dialog_Borr10.van-dialog {
  border-radius: 24rpx !important;
}
.sel_cname_p {
  word-break: break-all;
}
:deep(.uni-scroll-view-content){
  min-height:160rpx
}
</style>
