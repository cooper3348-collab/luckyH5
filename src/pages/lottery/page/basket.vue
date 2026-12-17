<template>
  <nut-popup v-model:visible="popupIndex" round position="bottom" teleport="body" class="ShowInputBox bsall">
    <div class="baskets_box f-col w-[100%] h-[100%]  j-s-e" style="--nut-input-padding: 10rpx; --nut-input-border-bottom: #0000">
      <div class="w-[100%] px-[44rpx] pt-[20rpx] f-row f-a-c j-s-e h-[88rpx] fz-14">
        <div class="f-row f-a-c">
          <div class="w-[48rpx] fz-18 h-[48rpx] f-row f-cc mr-[10rpx]">
            <nut-icon name="rect-down" size="1em" @tap="popupIndex = false" />
          </div>
          <span class="ml-[30rpx]">{{ $t('购物篮') }}</span>
        </div>
        <div class="f-row f-a-c fz-18">
          <!-- <umy-currency /> -->
          <!-- <WalletInfoBar v-show="!!mUser.token" /> -->
          <nut-icon
            name="del"
            size="1em"
            custom-color="#000"
            @tap="
              (baskets = {}), (fastAll = '');
              multipleValue = 1;
            "
          />
        </div>
      </div>
      <scroll-view scroll-y class="w-[100%] max-h-[46vh] min-h-[220rpx] main_basket pb-[20rpx]">
        <template v-if="basketsArrs.length > 0">
          <div class="f-row w-[100%] p-[24rpx] pt-[30rpx] pb-[22rpx]" v-for="(se, basketId) in basketsArrs" :key="se.code">
            <div class="f-col w-[220rpx] f-s f-cc">
              <b class="w-[100%] f-row f-a-c j-s-e fz-12 sel_name">
                <span>
                  {{ mSelNume(se.code).TabName ?? '--' }}
                  {{ mSelNume(se.code).PageName }}
                </span>
              </b>
              <span class="w-[100%] fz-12 sel_cname_p" v-if="se.cName == undefined">{{ mSelNume(se.code).cName || '--' }}</span>
              <nut-ellipsis
                v-else
                direction="start"
                :content="se.cName"
                :expand-text="t('展开')"
                :collapse-text="t('收起')"
                class="w-[100%] fz-12 sel_cname_p"
              />
            </div>
            <div class="f-row f-a-c h-[100rpx]">
              <div
                class="h-[80rpx] w-[100%] rounded-[10rpx] pr-[8rpx] pl-[20rpx] text-n-c f-row f-a-c bodertext fz-16 p-r"
                :class="{ isSel: selBackIndex == 'all' || selBackIndex == basketId }"
              >
                <span class="mr-[16rpx] f-row f-cc" style="color: #888">
                  <umy-img :src="imgSrc(mUser.getWalletItem().Image)" class="w-[48rpx] h-[48rpx]">
                    <template #error>{{ Unit }}</template>
                  </umy-img>
                </span>

                <b class="numBet f-row">
                  <nut-input
                    v-if="!isAverage"
                    type="number"
                    autocomplete="off"
                    v-model="se.value"
                    @focus="(selBackIndex = basketId), (se.value = +se.value || ''), (fastAll = '')"
                    :placeholder="$t('投注金额')"
                    @input="(t, e) => (se.value = formatToTwoDecimals(e.detail.value) || '')"
                    format-trigger="onBlur"
                    class="p-[0] m-[0] numcell"
                  ></nut-input>
                  <nut-input
                    v-if="isAverage"
                    type="number"
                    autocomplete="off"
                    @focus="(selBackIndex = basketId), (se.total = +se.total || ''), (fastAll = '')"
                    v-model="se.total"
                    :placeholder="$t('投注金额')"
                    @input="(t, e) => changeTotal(formatToTwoDecimals(e.detail.value) || '', se)"
                    class="p-[0] m-[0] numcell"
                  ></nut-input>
                </b>
                <i v-if="se.Fss" @tap.stop="ComboDetails(se.Fss)" class="p-a right-[20rpx] fz-13" style="opacity: 0.6">
                  {{ se.Fss.length + t('注') }}
                </i>
                <p
                  class="fz-11 leading-[28rpx] h-[28rpx] w-[100%] p-a left-[0] bottom-[-32rpx] error_tips"
                  style="opacity: 0.8; color: red"
                  v-if="mLottery.getNumRule(se.value, se.code)"
                >
                  {{ (isAverage ? t('单注') : '') + mLottery.getNumRule(se.value, se.code) }}
                </p>
              </div>

              <div class="f-col w-[156rpx] f-j-c f-a-e f-s">
                <b class="f-row j-s-e fz-12 mb-[8rpx] sel_cname">
                  <nut-icon name="close" size="1em" @tap.stop="delBaskets(se.code, se.isInput)" />
                </b>
                <span class="fz-12">@{{ computeResult(se) }}</span>
              </div>
            </div>
          </div>
        </template>
        <nut-empty v-else :description="$t('没有注单')" />
      </scroll-view>
      <div class="pl-[20rpx] pb-[2rpx] pr-[20rpx] f-row f-a-c j-s-e">
        <!-- <nut-button class="w-[100%]" style="color: #000" @tap="selFun()">
          {{ $t('批量修改') }}
        </nut-button> -->
        <div class="buts text-[#fff] f-row f-a-c" v-if="!showSmall">
          <div class="w-[84rpx] h-[60rpx] fz-12 f-row f-cc pb-[24rpx] p-r" @tap.stop="setMoney(+but, true)" v-for="(but, index) in mButs" :key="but">
            <umy-img class="p-a w-[100%] bottom-[0]" :src="`/static/lottery/pticon/c0${index + 1}.png`"></umy-img>
            <span class="p-r z-9 text-[#fff]">
              {{ but }}
            </span>
          </div>
        </div>
        <SmallBet
          class="flex-1"
          @update:model="(e) => (smallMultipleValue = e)"
          @update:Edit="editSmall"
          :bet-number="basketsLen"
          :value="fastAll"
          :can-edit="canEditMultipleValue"
          v-else
        />
        <div class="f-row f-a-c w-[320rpx]">
          <span class="f-s fz-12">
            {{ $t('批量修改') }}
          </span>
          <b
            class="w-[100%] ml-[8rpx] bodertext leading-[64rpx] h-[64rpx] f-row f-cc"
            style="border-radius: 8rpx"
            :class="{ isSel: selBackIndex == 'all' }"
          >
            <nut-input
              type="number"
              autocomplete="off"
              class="m-[0] numcell"
              :modelValue="fastAll"
              :placeholder="$t('批量设置')"
              @input="
                (t, e) => {
                  multipleValue = 1;
                  firstAll = false;
                  canEditMultipleValue = false;
                  fastAll = +formatToTwoDecimals(e.detail.value) || '';
                  setMoney(fastAll);
                }
              "
              @focus="(selBackIndex = 'all'), (fastAll = +fastAll || '')"
            ></nut-input>
          </b>
        </div>
      </div>
      <div class="fz-12 textbasket f-row p-r w-[100%] f-a-c j-s-e pl-[24rpx]">
        <span>
          {{ $t('共') }}
          <b>
            {{ basketsLen }}
          </b>
          {{ $t('注') }}
          <b> {{ basketsVal }}</b>
          {{ mUser.user.Currency }}
        </span>
      </div>

      <div class="f-row text-[#333] fz-14 pl-[24rpx]">
        <div class="f-row items-baseline">
          <div>{{ $t('预期盈利') }}</div>
          <div class="fz-18 _theme-txt mr-[10rpx] ml-[10rpx]">{{ basketsProfit }}</div>
          <div>{{ mUser.user.Currency }}</div>
        </div>
      </div>
      <div class="w-[100%] butinfo f-col py-[32rpx] mb-[var(--umy-nav-bottom)] pl-[24rpx] pr-[24rpx]">
        <div class="f-row f-a-c j-s-e">
          <div class="w-[48%]" v-if="trackShow">
            <nut-button
              custom-class="leading-[24rpx]"
              :disabled="
                 !basketsVal || !mLottery.getRule.CanTrace || basketsArrs.map((se) => !!mLottery.getNumRule(se.value, se.code)).includes(true)

              "
              type="info"
              block
              @tap.stop="$emit('track')"
            >
              <span class="text-[#fff]">
                {{ $t('追号') }}
              </span>
            </nut-button>
          </div>
          <div :class="trackShow ? 'w-[48%]' : 'w-[100%]'">
            <nut-button
              block
              type="primary"
              :disabled="loadingBet || basketsLen == 0 || basketsVal.gt(mUser.getWalletItem().Balance)"
              @tap="bet"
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
        <p
          class="fz-12 textbasket my-[24rpx] f-row p-r w-[100%] f-a-c justify-end"
          v-if="+Yb && (basketsLen == 0 || basketsVal.gt(mUser.getWalletItem().Balance))"
        >
          <nut-button
            block
            type="primary"
            @tap.stop="popupYb = true"
            :disabled="loadingBet || !(+Yb && (basketsLen == 0 || basketsVal.gt(mUser.getWalletItem().Balance)))"
          >
            <div class="f-col f-cc fz-12 text-[#fff]">
              <b class="fz-13 mb-[2rpx] leading-[30rpx]">{{ $t('去转出') }}</b>
              <span class="leading-[30rpx]"
                >{{ $t('余额宝') }}
                <span v-numcomma="Yb" />
              </span>
            </div>
          </nut-button>
        </p>
      </div>
    </div>
  </nut-popup>

  <nut-popup v-model:visible="popupYb" closeable position="bottom" pop-class="w-[100%] ">
    <div class="h-[50vh] f-col p-r bg-[#eee]">
      <div class="h-[90rpx]"></div>
      <Transfer @close="(popupYb = false), YbBalance(true)" type="out" :noBack="false" />
    </div>
  </nut-popup>
  <BetSuc ref="betSucRef" />
  <!-- <keyboard v-model:show="mIdx" v-model="value" @confirm="confirm"> -->
  <!-- {{ $t('确认') }} -->
  <!-- </keyboard> -->
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { getBasket } from './basket';
import SmallBet from '../components/item/smallBet.vue';
import type { BasketData } from './basket';
// import Empty from '@/components/Empty/index.vue';
// import { useConfig } from '@/stores/modals/configModal.ts';
// import { useUserStore } from '@/stores/user';
import {lotterybetAdd, lotteryState} from '@/api/lottery';
// import { keyboard, betSuc } from '.';
import { t } from '@/i18n';
import { useConfig, useLotteryData as useLottery, useUser } from '@/store';
// import { showDialog, showToast } from 'vant';
import { h } from 'vue';
// import copy from '@/utils/copy';
// import WalletInfoBar from '@/components/User/WalletInfoBar.vue';
import { getYbBalance, login } from '@/api/user';
import { imgSrc } from '@/api/axios';
import Transfer from './YuEBao/Transfer.vue';
import BetSuc from './betSuc.vue';

function copy(data: string) {
  uni.setClipboardData({ showToast: true, data });
}
const {
  baskets,
  mSelNume,
  basketsLen,
  basketsVal,
  basketsArrs,
  delBaskets,
  getRebate,
  allValue: fastAll,
  formatToTwoDecimals,
  multipleValue,
  getSmallDivValue,
  getSmallValue,
  basketsProfit,
  reqData,
  simplexCode,
  locationSimplexCode
} = getBasket();
function formatter(value: string) {
  return formatToTwoDecimals(value);
}
const canEditMultipleValue = ref(true);
const firstAll = ref(true);
const smallMultipleValue = ref(1);
const popupYb = ref(false);
const Unit = 'Guest';
const mConfig = useConfig();

const selBackIndex = ref<number | 'all' | undefined>();
const props = withDefaults(
  defineProps<{
    show: boolean;
    chatBet?: true;
    trackShow?: boolean;
  }>(),
  {
    trackShow: true
  }
);
const isAverage = computed(() => {
  console.log(mConfig.isBetConfig);
  return mConfig.isBetConfig && (mLottery.TabCode.includes('BTSSC') || mLottery.TabCode.includes('C11X5'));
});
const editSmall = () => {
  canEditMultipleValue.value = true;
  fastAll.value = '';
  let index = basketsArrs.value.length - 1;
  if (typeof selBackIndex.value == 'number') {
    index = selBackIndex.value;
  }
  if (index > -1) {
    let num = 0;
    if (isNaN(multipleValue.value)) {
      num = -1;
    } else {
      num = multipleValue.value;
    }
    if (num == -1) {
      basketsArrs.value[index].value = '';
      basketsArrs.value[index].total = '';
    } else {
      basketsArrs.value[index].value = num;
      basketsArrs.value[index].total = getSmallValue(num, basketsArrs.value[index].Fss?.length || 1) || '';
    }
  }
};
const changeTotal = (total: string | number, item: any) => {
  if (total != '') {
    const nun = getSmallDivValue(total, item.Fss?.length || 1, 3);
    item.value = nun || '';
    item.total = getSmallValue(nun, item.Fss?.length || 1) || '';
  }
};
const mUser = useUser();
const Yb = ref('0');
const showSmall = computed(() => {
  return (
    mConfig.isSmallBet && (reqData.value.LotteryCode?.includes('BTSSC') || reqData.value.LotteryCode?.includes('C11X5')) && mUser.user.Currency == 'CNY'
  );
});

async function YbBalance(bool = false) {
  // if (!mUser.defaultCurrency) {
  //   await mUser.loadAmount();
  // }
  getYbBalance({ Currency: mUser.user.Currency }).then((x) => {
    Yb.value = x.data?.Balance || 0;
  });
  if (bool) {
    mUser.apiWallet();
  }
}
onMounted(() => {

  if (mUser.isLogin) {
    YbBalance();
  }
});
watch(
  () => mUser.user.Currency,
  () => YbBalance(false)
);
const mLottery = useLottery();
const mButs = computed(() => (mLottery.getRule?.QuickAmounts || '50,100,200,500').split(/,|，/g).slice(0, 4));
const computeResult = (se) => {
  return mSelNume.value(se.code).Odd || '1';
};
const emits = defineEmits(['update:show', 'confirm', 'track']);

const betSucRef = ref();
function setMoney(num: any, quick = false) {
  num = formatToTwoDecimals(num);
  if (selBackIndex.value == 'all' || quick) {
    if (isAverage.value) {
      basketsArrs.value.forEach((X) => {
        const nun = getSmallDivValue(num, X.Fss?.length || 1, 3);
        X.value = nun || '';
        X.total = getSmallValue(nun, X.Fss?.length || 1) || '';
      });
    } else {
      basketsArrs.value.forEach((X) => {
        X.value = num || '';
        X.total = getSmallValue(num, X.Fss?.length || 1) || '';
      });
    }
  } else if (typeof selBackIndex.value == 'number') {
    if (isAverage.value) {
      const nun = getSmallDivValue(num, basketsArrs.value[selBackIndex.value].Fss?.length || 1, 3);
      basketsArrs.value[selBackIndex.value].value = nun || '';
      basketsArrs.value[selBackIndex.value].total = getSmallValue(nun, basketsArrs.value[selBackIndex.value].Fss?.length || 1) || '';
    } else {
      basketsArrs.value[selBackIndex.value].value = num;
      basketsArrs.value[selBackIndex.value].total = getSmallValue(num, basketsArrs.value[selBackIndex.value].Fss?.length || 1) || '';
    }
  }
}

function ComboDetails(fss: BasketData[]) {
  console.log(fss);
}

const value = ref('0');
const mIdx = computed({
  set(bool: boolean) {
    if (!bool) {
      basketsArrs.value.forEach((x) => {
        x.bool = false;
        x.allval = false;
      });
    }
  },
  get() {
    return basketsArrs.value.findIndex((x) => x.bool || x.allval) > -1;
  }
});

//value

function confirm() {
  basketsArrs.value.forEach((x) => {
    if (x.allval) {
      x.value = +value.value;
      x.total = getSmallValue(x.value, x.Fss?.length || 1) || '';
    }
  });
  mIdx.value = false;
}

watch(value, () => {
  basketsArrs.value.forEach((x) => {
    if (x.bool) {
      x.value = +value.value;
      x.total = getSmallValue(x.value, x.Fss?.length || 1) || '';
    }
  });
});

const popupIndex = computed({
  get() {
    return props.show;
  },
  set(str: boolean) {
    console.log(str);

    selBackIndex.value = undefined;
    emits('update:show', str);
  }
});

watch(
  () => props.show,
  (bool: boolean) => {
    if (!bool) {
      basketsArrs.value.forEach((x) => {
        x.bool = false;
      });
      canEditMultipleValue.value = false;
    } else {
      if (fastAll.value && fastAll.value != 0) {
        setMoney(fastAll.value, true);
      } else {
        basketsArrs.value.forEach((x) => {
          if (x.value == '') {
            if (showSmall.value) {
              x.value = '2';
              x.total = getSmallValue(2, x.Fss?.length || 1) || '';
            }
          } else {
            x.value = +(x.value || fastAll.value);
            x.total = getSmallValue(x.value, x.Fss?.length || 1) || '';
          }
        });
      }
    }
  }
);
const loadingBet = ref(false);
function bet() {
  if (loadingBet.value) return;
  const LotteryCode = reqData.value.LotteryCode as string;
  const bools = basketsArrs.value.map((se) => !!mLottery.getNumRule(se.value, se.code)) as boolean[];
  if (bools.includes(true)) {
    uni.showToast({ icon: 'none', title: t('金额不在有效范围内') });
    return;
  }
  if (basketsVal.value.gt(mUser.getWalletItem().Balance)) {
    uni.showToast({ icon: 'none', title: t('余额不足') });
    return;
    // showToast({ type: 'fail', message: t('余额不足') });
  }
  //@ts-ignore
  const baskLis = basketsArrs.value
    .map((x) => {
      const { TabCode, PageCode } = mSelNume.value(x.code);
      if (TabCode) {
        let rebate = getRebate(PageCode || '');
        if (PageCode?.includes('BTSSC_SM')) {
          rebate = getRebate(x.code.replace(/_\d+$/, ''));
        } else if (PageCode?.includes('BTSSC_PO')) {
          rebate = getRebate(x.code.replace(/_\d+$/, ''));
        }
        if (simplexCode.value.some((x) => PageCode?.includes(x))) {
          return {
            Bets: x.Fss?.map((item) => {
              return item.code;
            }),
            Mul: smallMultipleValue.value || 1,
            Amount: x.value,
            Rebate: rebate,
            LotteryCode,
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
            Amount: x.value,
            Mul: smallMultipleValue.value || 1,
            Rebate: rebate,
            LotteryCode,
            PlayCode: [TabCode, PageCode].join(',')
          };
        } else {
          return {
            Bets: x.code.split(','),
            Amount: x.value,
            Mul: smallMultipleValue.value || 1,
            Rebate: rebate,
            LotteryCode,
            PlayCode: [TabCode, PageCode].join(',')
          };
        }
      }
    })
    .filter((X) => X) as ILotteryBetAdd['List'];
  mLottery.oldBasket = {
    List: baskLis.map((x) => ({ ...x })),
    LotteryCode:LotteryCode,
    Currency: mUser.user.Currency
  };
  uni.showLoading()
  loadingBet.value = true;
  lotterybetAdd(mLottery.oldBasket)
    .then((x) => {
      if (x.status?.Code == 'ES_1000') {
        fastAll.value = 0;
        mLottery.betResult = x.data;
        firstAll.value = true;
        selBackIndex.value = undefined;
        baskets.value = {};
        emits('update:show', false);
        // mUser.Balance = x.data.Balance;

        mUser.apiWallet();
        nextTick(() => {
          if (betSucRef.value) {
            betSucRef.value.setData(x.data);
          }
        });
      } else {
        uni.showToast({ icon: 'none', title: x.status.Msg });
        // showToast({ type: 'fail', message: x.status.Msg });
      }
    })
    .finally(() => {
      uni.hideLoading()
      loadingBet.value = false;
    });
}
</script>

<style lang="scss">
.dark {
  .ShowInputBox {
    .baskets_box {
      .van-icon {
        color: #b9a37a !important;
      }
    }
    .bodertext {
      background-color: #ffffff;
    }
    .error_tips {
      text-shadow: #b9a37a 0rpx 2rpx 4rpx;
    }
    .textbasket {
      color: #b9a37a;
    }
    .sel_cname,
    .sel_name {
      color: #fff;
    }
    b.numBet {
      color: #000;
    }
    .bodertext.isSel {
      border-color: #fcd601;
      box-shadow: 0 0 6rpx 0 #fcd601;
    }
  }
}
.dark_green {
  .ShowInputBox {
    .baskets_box {
      .van-icon {
        color: #c9fc01 !important;
      }
    }
    .bodertext {
      background-color: #ffffff;
    }
    .error_tips {
      text-shadow: #c9fc01 0rpx 2rpx 4rpx;
    }
    .textbasket {
      color: #c9fc01;
    }
    .sel_cname,
    .sel_name {
      color: #fff;
    }
    b.numBet {
      color: #000;
    }
    .bodertext.isSel {
      border-color: #fcd601;
      box-shadow: 0 0 6rpx 0 #fcd601;
    }
  }
}

.numcell {
  margin-bottom: 0 !important;
}
.ShowInputBox {
  height: 88vh;
}

.bodertext {
  border: 2rpx solid #ddd;

  &.isSel {
    border-color: #101f91;
    box-shadow: 0 0 6rpx 0 #1367ff;
  }
}

.baskets_box {
  // width: 1;
  background: #fff;
  .textbasket {
    color: var(--theme-color, #0c186c);
  }
}

.Dialog_Borr10.van-dialog {
  border-radius: 24rpx !important;
}
.sel_cname_p {
  word-break: break-all;
}
</style>
