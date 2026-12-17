<template>
  <div
    class="w-[100%] f-col pt-[14rpx] pb-[14rpx] mb-[var(--umy-nav-bottom)] bsall odd-footer unipop f-s"
    :class="[{ showInfo }, !showSmall ? ' h-[160rpx]' : ' h-[234rpx]']"
    ref="foot"
  >
    <div
      class="p-a h-[88rpx] w-[88rpx] f-row f-cc rounded-[12rpx] bsall dotgwc"
      style="top: -0.21rem; transform: translateY(-100%); right: 0.4rem; background-color: #fff"
      v-show="basketsLen > 0"
      @tap="basketVal = true"
    >
      <span class="p-a h-[8rpx] w-[8rpx] rounded-[6rpx] dotbg"></span>
      <nut-icon name="cart" size="38rpx"></nut-icon>
    </div>
    <div
      class="p-a h-[44rpx] pt-[4rpx] f-row f-cc leading-[44rpx] fz-12 rounded-[32rpx] bsall pl-[24rpx] pr-[24rpx] basketbg"
      @tap="basketVal = true"
      v-show="basketsLen > 0"
    >
      {{ $t('已选') }} {{ basketsLen }} {{ $t('注') }}
      <span v-numfmt="basketsVal"></span>
    </div>

    <div class="w-[100%] f-row f-a-c h-[88rpx] f-row j-s-e pl-[20rpx] pr-[20rpx]">
      <div class="w-[88rpx] h-[88rpx] f-col f-cc f-s" @tap.stop="showInfo = !showInfo">
        <div class="svgimg w-[64rpx] h-[64rpx]"></div>
      </div>
      <SmallBet
        class="flex-1"
        @update:model="(e) => (smallMultipleValue = e)"
        @update:Edit="editSmall"
        :bet-number="basketsLen"
        :value="fastAll"
        :can-edit="canEditMultipleValue"
        v-if="showSmall"
      />
      <div class="w-[290rpx] mr-[20rpx] f-s h-[88rpx] defaultIndex f-row f-a-c">
        <umy-img :src="imgSrc(mUser.getWalletItem().Image)" class="w-[48rpx] h-[48rpx] mr-[12rpx] f-s" />
        <nut-input
          style="--nut-input-padding: 16rpx 0rpx; --nut-white: #fff0"
          type="number"
          class="p-0 m-0 numcell"
          :modelValue="fastAll"
          placeholder-class="fz-14"
          :placeholder="$t('请输入预设金额')"
          @input="
            (_, t) => {
              multipleValue = 1;
              canEditMultipleValue = false;
              fastAll = +formatToTwoDecimals(t.detail.value) || '';
              setMoney(fastAll);
            }
          "
          @focus="fastAll = +fastAll || ''"
        ></nut-input>
      </div>
      <nut-button
        class="h-[88rpx] f-g ml-[12rpx]"
        color="var(--theme-color, #0c186c)"
        type="primary"
        :disabled="basketsLen == 0"
        @tap.stop="basketVal = true"
        v-if="!showSmall"
      >
        <div class="f-col f-cc text-[#fff]">
          <b class="fz-14 leading-[30rpx]">{{ $t('投注') }}</b>
          <span class="fz-12 leading-[30rpx]">
            {{ $t('余额') }}
            <span v-numcomma="mUser.getWalletItem().Balance"></span>
          </span>
        </div>
      </nut-button>
    </div>
    <div class="w-[100%] f-row f-a-c h-[88rpx] f-row j-s-e px-[20rpx]" :class="[showSmall ? 'mb-[40rpx] mt-[20rpx]' : '']">
      <div class="f-row text-[#333] fz-14 pl-[24rpx]">
        <div class="f-col" v-if="showSmall">
          <div>{{ $t('预期盈利') }}</div>
          <div class="f-row items-baseline">
            <div class="fz-20 _theme-txt mr-[10rpx]">{{ basketsProfit }}</div>
            <div>{{ mUser.user.Currency }}</div>
          </div>
        </div>
        <div class="f-row items-baseline" v-else>
          <div>{{ $t('预期盈利') }}</div>
          <div class="f-row items-baseline ml-[10rpx]">
            <div class="fz-20 _theme-txt mr-[10rpx]">{{ basketsProfit }}</div>
            <div>{{ mUser.user.Currency }}</div>
          </div>
        </div>
      </div>
      <nut-button
        custom-class="h-[88rpx] leading-[24rpx] ml-[12rpx]"
        custom-color="var(--theme-color, #0c186c)"
        type="primary"
        :disabled="basketsLen == 0"
        @tap.stop="basketVal = true"
        v-if="showSmall"
      >
        <div class="f-col f-cc text-[#fff] w-[240rpx]">
          <b class="fz-14 leading-[38rpx]">{{ $t('投注') }}</b>
          <span class="fz-12 leading-[24rpx]">
            {{ $t('余额') }}
            <span v-numcomma="mUser.getWalletItem().Balance"></span>
          </span>
        </div>
      </nut-button>
    </div>
    <div class="f-row w-[100%] f-w pt-[30rpx]" :class="!showInfo?'opacity-0 pointer-events-none':''">
      <div v-for="(but, i) in butFoots" @tap="but.onClick" :key="but.id" class="f-col f-cc w-[25%] mb-[24rpx]">
        <nut-badge v-if="i == 1" :value="basketsLen">
          <div class="w-[100%] h-[100%] f-col f-cc">
            <umy-img class="w-[112rpx] h-[112rpx] mb-[10rpx]" :src="but.iconId" />
            <p class="text-c but_title fz-14">{{ $t(but.title) }}</p>
          </div>
        </nut-badge>
        <div v-else class="w-[100%] h-[100%] f-col f-cc">
          <umy-img class="w-[112rpx] h-[112rpx] mb-[10rpx]" :src="but.iconId" />
          <p class="text-c but_title fz-14">{{ $t(but.title) }}</p>
        </div>
      </div>
    </div>

    <!-- <keyboard v-model:show="mIdx" v-model="allValue" @confirm="(mIdx = false), basketsLen > 0 ? (basketVal = true) : null" /> -->
  </div>
  <nut-popup v-model:visible="showTips" teleport="body" round position="bottom" class="ShowTipsBox">
    <div class="w-[100%] h-[100%] px-[12rpx] pt-[20rpx] pb-[var(--umy-nav-bottom)] f-col bg-[#fff]">
      <div class="f-row j-s-e h-[64rpx] f-s">
        <div class="w-[144rpx] h-[100%] f-row f-cc f-s" @tap.stop="showTips = false">
          <nut-icon name="rect-down" />
        </div>
        <div class="h32 f-g f-cc f-row">
          <b v-if="showType == 'tips'">{{ $t('玩法提示') }}</b>
          <b v-else-if="showType == 'order'">{{ $t('近期注单') }}</b>
        </div>
        <div class="w-[144rpx] f-s"></div>
      </div>
      <div class="f-col f-g">
        <BetHistory v-if="showType == 'order'" />
        <TipsRule v-else-if="showType == 'tips'" :is-rgb="rbg" />
      </div>
    </div>
  </nut-popup>
  <!-- 购物车 -->
  <basket-pop :trackShow="trackShow" v-model:show="basketVal" @track="(basketVal = false), (tracking = true)" />
  <!-- 追号 -->
  <tracking-pop v-model:show="tracking" />
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue';
import { getBasket } from './basket';
import { useConfig, useLotteryData, useUser } from '@/store';
import { imgSrc } from '@/api/axios';
import SmallBet from '../components/item/smallBet.vue';
import basketPop from './basket.vue';
import trackingPop from './tracking.vue';
import BetHistory from './BetHistory.vue';
import TipsRule from './tipsRule.vue';
import { t } from '@/i18n';
import { onShow } from '@dcloudio/uni-app';

const props = withDefaults(
  defineProps<{
    oddData: OLotteryListOdd;
    oddItem?: number[];
    trackShow?: boolean;
  }>(),
  {
    trackShow: true,
    oddItem: () => [0, 1, 2, 3, 4, 5, 6, 7] //
  }
);

const foot = ref<HTMLDivElement>();
const reHeight = computed(() => {
  if (foot.value) {
    return foot.value.clientHeight;
  } else {
    return 0;
  }
});
const showInfo = ref(false);
const {
  basketsLen,
  basketsArrs,
  updateBaskets,
  basketsVal,
  basketsProfit,
  formatToTwoDecimals,
  allValue: fastAll,
  multipleValue,
  getSmallDivValue,
  getSmallValue,
  showProfit,
  reqData
} = getBasket();
const mConfig = useConfig();
const basketVal = ref(false);
const tracking = ref(false);
const mUser = useUser();

const rbg = ref(false);
const mLottery = useLotteryData();
const canEditMultipleValue = ref(true);
const smallMultipleValue = ref(1);
const emit = defineEmits(['lotteryHistory']);
const showSmall = computed(() => {
  return (
    mConfig.isSmallBet && (reqData.value.LotteryCode?.includes('BTSSC') || reqData.value.LotteryCode?.includes('C11X5')) && mUser.user.Currency == 'CNY'
  );
});
function setMoney(num: any) {
  num = formatToTwoDecimals(num);
  fastAll.value = num;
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
}

const editSmall = () => {
  canEditMultipleValue.value = true;
  fastAll.value = '';
  basketsArrs.value.forEach((X) => {
    if (X.code.includes(mLottery.TabCode)) {
      X.value = multipleValue.value;
      X.total = getSmallValue(multipleValue.value, X.Fss?.length || 1) || '';
    }
  });
};
const mIdx = ref(false);

function getRule() {
  rbg.value = reqData.value.TypCode === 'RGBALL';
  mLottery.apiLotteryRule(reqData.value.TypCode, reqData.value.LotteryCode, mUser.user.Currency);
}

watch(
  () => props.oddData,
  () => {
    mLottery.TabCode = props.oddData.PlayType;
  }
);

watch(
  () => reqData.value.LotteryCode,
  () => {
    getRule();
  }
);

watch(
  () => mUser.user.Currency,
  () => {
    getRule();
  }
);
onShow(getRule);
// onMounted(getRule);
// onActivated(getRule);

function randomSel(num: number) {
  const codes = basketsArrs.value.map((x) => x.code);
  const playCodes = props.oddData.PalySubType.map((x) => x.PlayCodeOdd.map((x) => x.PlayCode)).flat(2);
  const plays = playCodes.filter((x) => !codes.includes(x));
  while (num > 0) {
    const index = Math.floor(plays.length * Math.random());
    const code = plays.splice(index, 1)[0];
    updateBaskets(code, props.oddData.PlayType);
    num--;
  }
}

const showType = ref<'' | 'order' | 'tips'>('');
const showTips = computed({
  set(bool: boolean) {
    if (!bool) {
      showType.value = '';
    }
  },
  get() {
    return !!showType.value;
  }
});
const Unit = '';
const butFoot = [
  {
    onClick() {
      if (!mLottery.getRule.CanTrace) {
        return uni.showToast({ icon: 'none', title: t('该玩法暂不支持追号') });
        // return showToast({ type: 'fail', message: t('该玩法暂不支持追号') });
      }
      if (basketsVal.value.gt(0)) {
        tracking.value = true;
      } else {
        return uni.showToast({ icon: 'none', title: t('请先设置购物篮') });
        // showToast({ type: 'fail', message: t('请先设置购物篮') });
      }
    },
    id: 0,
    iconId: '@/static/lottery/typeicon/frame_0.png',
    title: '<t=追号'
  },
  {
    onClick() {
      basketVal.value = true;
    },
    id: 1,
    iconId: '@/static/lottery/typeicon/frame_1.png',
    title: '<t=购物篮'
  },
  {
    onClick() {
      showType.value = 'order';
    },
    id: 2,
    iconId: '@/static/lottery/typeicon/frame_2.png',
    title: '<t=近期注单'
  },
  {
    onClick() {
      emit('lotteryHistory');
    },
    id: 3,
    iconId: '@/static/lottery/typeicon/frame_3.png',
    title: (reqData.value.TypCode || '').includes('LHC') ? '<t=历史记录' : '<t=开奖走势'
  },
  {
    onClick() {
      randomSel(1);
    },
    id: 4,
    iconId: '@/static/lottery/typeicon/frame_4.png',
    title: '<t=机选1次'
  },
  {
    onClick() {
      randomSel(5);
    },
    id: 5,
    iconId: '@/static/lottery/typeicon/frame_4.png',
    title: '<t=机选5次'
  },
  {
    onClick() {
      randomSel(10);
    },
    id: 6,
    iconId: '@/static/lottery/typeicon/frame_4.png',
    title: '<t=机选10次'
  },
  {
    onClick() {
      showType.value = 'tips';
    },
    id: 7,
    iconId: '@/static/lottery/typeicon/frame_5.png',
    title: '<t=玩法提示'
  }
];

const butFoots = computed(() => {
  const d = props.oddItem.map((X) => butFoot.find((cid) => cid.id == X)).filter((x) => x);
  return d as { onClick(): void; id: number; iconId: string; title: string }[];
});

// const config = reactive<{
//   adds: string[];
//   addId: false | number;
//   keyboards: any[];
// }>({
//   adds: JSON.parse(
//     localStorage.getItem("adds_Config_Data") ||
//       JSON.stringify(["10", "50", "100", "500"])
//   ),
//   addId: false,
//   keyboards: [
//     { id: 1, name: 1 },
//     { id: 2, name: 2 },
//     { id: 3, name: 3 },
//     { id: "del", por: true, name: "del", class: "w54" },
//     { id: 4, name: 4 },
//     { id: 5, name: 5 },
//     { id: 6, name: 6 },
//     { id: "clear", por: true, name:("清空"), class: "w54" },
//     { id: 7, name: 7 },
//     { id: 8, name: 8 },
//     { id: 9, name: 9 },
//     { id: ".", por: true, name: ".", class: "w54" },
//     { id: "max", por: true, name: "MAX" },
//     { id: 0, name: 0 },
//     { id: "but", por: true, name: "but", class: "w131" },
//   ],
// });

// function keyboardFun(data: {
//   id: number | "del" | "." | "max" | "but" | "clear" | "add";
//   num?: string;
// }) {
//   let num =
//     typeof config.addId == "number" ? config.adds[config.addId] : value.value;

//   switch (data.id) {
//     case "del":
//       num = num.slice(0, -1);
//       break;
//     case ".":
//       if (num.indexOf(".") < 0) {
//         num += ".";
//       }
//       break;
//     case "max":
//       break;
//     case "but":
//       break;
//     case "clear":
//       num =
//         typeof config.addId == "number"
//           ? ["10", "50", "100", "500"][config.addId]
//           : "0";

//       break;
//     case "add":
//       num = (+num + +(data.num ?? "0")).toString();
//       break;
//     default: {
//       num += data.id;
//     }
//   }
//   if (!num.match(/\./g)) {
//     num = (+num).toString();
//   }

//   if (typeof config.addId == "number") {
//     config.adds[config.addId] = num;
//     localStorage.setItem("adds_Config_Data", JSON.stringify(config.adds));
//   } else {
//     value.value = num;
//   }
// }
// function shuffle() {
//   //   const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
//   //   .sort(
//   //     () => Math.random() - 0.5
//   //   );
//   //   config.keyboards.forEach((x, index) => {
//   //     if (!x.por) {
//   //       const cdd = numbers.shift() as number;
//   //       x.id = cdd;
//   //       x.name = cdd;
//   //     }
//   //   });

//   popupIndex.value = true;
// }

const isAverage = computed(() => {
  return mConfig.isBetConfig && (mLottery.TabCode.includes('BTSSC') || mLottery.TabCode.includes('C11X5'));
});
watch(
  () => basketsLen.value, // 监听 props.code
  (newValue, oldValue) => {
    if (newValue != oldValue) {
      basketsArrs.value.forEach((x) => {
        if (x.value == '') {
          if (showSmall.value) {
            x.value = '2';
            x.total = getSmallValue(2, x.Fss?.length || 1) || '';
          }
        } else {
          x.value = +(x.value || fastAll.value);
        }
      });
    }
  }
);
defineExpose({
  packUp() {
    showInfo.value = false;
  },
  getHeight() {
    return reHeight.value;
  }
});
</script>

<style lang="scss" scoped>
.dark {
  .ShowTipsBox {
    color: #fff;
  }
  .odd-footer {
    background-color: #202125;
    .svgimg {
      filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
    }
    .but_title {
      color: #d7d7d7;
    }
  }

  .dotbg,
  .basketbg {
    background: linear-gradient(90deg, #c1af8e 0%, #b9a37a 100%);
  }
  .dotgwc {
    // background: linear-gradient(90deg, #c1af8e88 0%, #b9a37a88 100%);
  }
}
.dark_green {
  .ShowTipsBox {
    color: #fff;
  }
  .odd-footer {
    background-color: #202125;
    .svgimg {
      filter: invert(97%) sepia(75%) saturate(7287%) hue-rotate(49deg) brightness(127%) contrast(106%);
    }
    .but_title {
      color: #fff;
    }
    .nut-button {
      :deep(.nut-button__content) {
        .text-\[\#fff\] {
          color: #000 !important;
        }
      }
    }
  }
  .dotbg,
  .basketbg {
    color: #000;
    background: linear-gradient(90deg, #a4fc01 0%, #c9fc01 100%);
  }
  .dotgwc {
    // background: linear-gradient(90deg, #c1af8e88 0%, #b9a37a88 100%);
  }
}

.backgwc {
  //   background-image: url(@/assets/icons/gwc.svg);
  background-size: 100% 100%;
}

.basketbg {
  top: -0.1rem;
  transform: translateY(-100%) translateX(-50%);
  left: 50%;
  background: var(--theme-color, #0c186c); //linear-gradient(90deg,  0%, rgba(var(--theme-rgb), 0.8) 100%);
  color: #fff;
}
.dotbg {
  background: var(--theme-color, #0c186c); //linear-gradient(90deg,  0%, rgba(var(--theme-rgb), 0.8) 100%);
  top: 4rpx;
  right: 4rpx;
}
.odd-footer {
  border-radius: 16rpx 16rpx 0 0;
  position: fixed;
  width: 100%;
  bottom: -1rpx;
  left: 0;
  z-index: 9;
  background-color: #fff;
  .butaddnum + .butaddnum {
    border-top: rgba(191, 191, 191, 0.6) solid 2rpx;
  }

  .ShowInputBox {
    background-color: #fff;
    height: 1064rpx;
    border-radius: 16rpx 16rpx 0 0 !important;
  }

  .ShowTipsBox {
    background-color: #fff;
    height: 70vh;
    border-radius: 16rpx 16rpx 0 0 !important;
  }

  .inputbot {
    &::after {
      content: '';
      width: 2rpx;
      height: 32rpx;
      margin-left: 4rpx;
      background-color: #000;
      padding-left: 4rpx;
      color: var(--primary);
      animation: _blinkCursor_1prl7_1 1s ease infinite;
    }
  }
  @keyframes _blinkCursor_1prl7_1 {
    0% {
      opacity: 1;
    }
    40% {
      opacity: 0;
    }
    50% {
      opacity: 0;
    }
    60% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
  .svgimg {
    background-image: url(@/static/lottery/svg/top_icon.svg);
    background-position: center;
    background-size: 100% 100%;
    transition: all 0.1s;
  }
  &.showInfo {
    height: fit-content;
    transition: all 0.1s;
    .svgimg {
      transform: rotateZ(180deg);
    }
  }
  .defaultIndex {
    text-align: left;
    font-weight: 700;
    border-radius: 10rpx;
    height: 88rpx;
    line-height: 88rpx;
    padding: 0 20rpx 0 10rpx;
    background-color: #f2f2f2;
    color: #000;
    font-weight: 600;
  }
}

.overy {
  overflow: hidden auto;
  -webkit-overflow-scrolling: touch;
}
:deep(.van-field__control) {
  font-size: 24rpx;
}
</style>
