<script setup lang="ts">
import {
  singleBet,
  type ISingleBetList,
  multipBet,
  type IBetOptionList,
  batchBetMatchMarketOfJumpLine,
  type IBetMatchMarketList,
  type ISosData
} from '@/api/fb';
import BetCartTeam from './BetCartTeam.vue';
import BetCartCalculator from './BetCartCalculator.vue';
import BetCartParlayCard from './BetCartParlayCard.vue';
import { useUser } from '@/store';
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useBetCart, type IBetCartItem } from '@/store';
import { useGlobalModalStore } from '@/store';
import BetOrderSuccessModal from './BetOrderSuccessModal.vue';
// import WalletInfoBar from '../User/WalletInfoBar.vue';
import { getLangApi, t } from '@/i18n';
import { LanguageTypeJSON, OddsFormatType } from '@/api/enum';
import { goRoute } from '@/utils/route';

const model = defineModel({ default: false });
const isParlayMode = ref(false);
const sos = ref([] as ISosData[]);
const bms: any = ref([]);
const userStore = useUser();
const betCartStore = useBetCart();
const globalModalStore = useGlobalModalStore();
const hasChange = ref(false); // 赔率是否变更
const timer = ref();

const onParlayButtonToggle = () => {
  console.log(isParlayMode);
  isParlayMode.value = !isParlayMode.value;
};

const showToast = (data: string) => uni.showToast({ icon: 'none', title: data });

// const lang = useCurrentLang();

const onTrashButtonClick = () => {
  betCartStore.clearAllItems();
};
const getnOdd = () => {
  const allBetMatchMarketList: { [type: number]: IBetMatchMarketList[] } = {};
  betCartStore.items.map((item) => {
    if (!allBetMatchMarketList[item.opSon.ty]) {
      allBetMatchMarketList[item.opSon.ty] = [];
    }
    allBetMatchMarketList[item.opSon.ty].push({
      type: item.opSon.ty,
      marketId: item.mksChild.id,
      matchId: item.gameItem?.id
    });
  });
  const requests = Object.entries(allBetMatchMarketList).map(([, betMatchMarketList]) => {
    return batchBetMatchMarketOfJumpLine({
      // currencyId: 1,
      betMatchMarketList,
      languageType: LanguageTypeJSON[getLangApi()],
      isSelectSeries: isParlayMode.value
    }).then((res: any) => {
      // 处理响应数据
      const bmsResponse =
        res.data.data?.bms?.map((item: any, index: number) => ({
          ...item,
          id: betMatchMarketList[index].matchId
        })) || [];
      const sosResponse = res.data.data?.sos || [];
      // 返回当前请求的 bms 和 sos 数据
      return { bmsResponse, sosResponse };
    });
  });

  // 等待所有请求完成
  Promise.all(requests).then((responses) => {
    // 合并所有 bms 和 sos
    const allBms = responses.reduce((acc, { bmsResponse }) => [...acc, ...bmsResponse], []);
    const allSos = responses.reduce((acc, { sosResponse }) => [...acc, ...sosResponse], []);

    // 赋值给最终的 bms 和 sos
    bms.value = allBms;
    sos.value = allSos;
    betCartStore.items = betCartStore.items.filter((child: IBetCartItem) => {
      return !bms.value?.some((item: any) => item.id === child.gameItem.id && item.op.ty === child.opSon.ty && item.ss != 1);
    });
    // 计算 hasChange
    hasChange.value = bms.value?.some((item: any) => {
      const matchedCartItem = betCartStore.items.find((child: IBetCartItem) => item.id === child.gameItem.id && item.op.ty === child.opSon.ty);
      return matchedCartItem && item.op?.od !== matchedCartItem.opSon.od;
    });
  });
  userStore.apiWallet();
};
const getBms = computed(() => (item: IBetCartItem) => bms.value.find((child: any) => child.id === item.gameItem.id && child.op.ty === item.opSon.ty));
onUnmounted(() => {
  if (timer.value) {
    clearInterval(timer.value);
    timer.value = null;
  }
});
onMounted(() => {
  timer.value = setInterval(() => {
    if (betCartStore.items.length > 0 && model.value) {
      getnOdd();
    }
  }, 3000);
});
// watch(lang, getnOdd);

// 可以下注
const canBet = computed(() => {
  let flag = false;
  // 串場模式
  if (isParlayMode.value) {
    if (betMultipleList.value.length > 0) {
      flag = true;
    }
  } else {
    if (betList.value.length > 0) {
      flag = true;
    }
  }
  return flag;
});
// 投注金额大于0  的item
const betList = computed(() => betCartStore.items.filter((item) => Number(item.unitStake) > 0));
const betMultipleList = computed(() => betCartStore.betMultipleData.filter((item) => Number(item.unitStake) > 0));
// 串場投注
const handleMultipleBet = () => {
  const betOptionList: IBetOptionList[] = [];

  betCartStore.items.forEach((item) => {
    const findItem = bms.value.find((child: any) => child.id === item.gameItem.id && child.op.ty === item.opSon.ty);
    betOptionList.push({
      marketId: item.mksChild?.id || item.gameItem?.mg?.[0].mks[0].id,
      optionType: item.opSon.ty,
      odds: findItem?.op?.od || item.opSon.od,
      oddsFormat: findItem?.op?.oddsType || OddsFormatType.EUROPE,
      relatedId: '111',
      thirdRemark: '222'
    });
  });

  const apiUrl: string = localStorage.getItem('fb-apiurl')?.toString() || '';
  const token: string = localStorage.getItem('fb-token')?.toString() || '';

  const params = {
    apiUrl,
    token,
    currency: userStore.user.Currency,
    deviceId: 'xxx',
    languageType: LanguageTypeJSON[getLangApi()],
    relatedId: '',
    betOptionList,
    betMultipleData: betMultipleList.value.map((item) => ({
      ...item,
      oddsChange: hasChange.value ? 1 : 0,
      unitStake: Number(item.unitStake),
      showKeyboard: undefined
    }))
  };
  multipBet(params).then((res: any) => {
    console.log('xxxxx', res);
    if (res.data?.status?.Code === 'ES_1000') {
      // showToast('投注')
      globalModalStore.open({
        comp: BetOrderSuccessModal,
        compProps: {}
      });
      betCartStore.successItems = betCartStore.items;
      betCartStore.clearAllItems();
      betCartStore.hideCart();
    } else {
      showToast(res.data.status?.Msg);
    }
  });
};

// 单场投注
const onBetOrderButtonClick = () => {
  if (!userStore.getToken) {
    betCartStore.hideCart();
    // router.push('/login');
    return;
  }

  if (Number(userStore.Balance) <= 0) {
    betCartStore.hideCart();
    // router.push('/me/recharge');
    goRoute('/pages/me/index?name=recharge&title=' + t('充值'));
    return;
  }
  if (!canBet.value) {
    return;
  }
  // 串場投注
  if (isParlayMode.value) {
    handleMultipleBet();
    return;
  }
  const singleBetList: ISingleBetList[] = [];
  betList.value.forEach((item) => {
    const { unitStake } = item;
    const findItem = bms.value.find((child: any) => child.id === item.gameItem.id && child.op.ty === item.opSon.ty);
    singleBetList.push({
      unitStake: Number(unitStake),
      oddsChange: hasChange.value ? 1 : 0,
      relatedId: '111',
      thirdRemark: '222',
      betOptionList: [
        {
          marketId: item.mksChild?.id || item.gameItem?.mg?.[0].mks[0].id,
          optionType: item.opSon.ty,
          odds: findItem?.op?.od || item.opSon.od,
          oddsFormat: findItem?.op?.oddsType || OddsFormatType.EUROPE
        }
      ]
    });
  });

  const apiUrl: string = localStorage.getItem('fb-apiurl')?.toString() || '';
  const token: string = localStorage.getItem('fb-token')?.toString() || '';

  const params = {
    apiUrl,
    token,
    currency: userStore.user.Currency,
    deviceId: 'xxx',
    languageType: LanguageTypeJSON[getLangApi()],
    singleBetList
  };
  singleBet(params).then((res: any) => {
    console.log('xxxxx', res, sos.value, singleBetList);
    if (res.data?.status?.Code === 'ES_1000') {
      // showToast('投注')
      globalModalStore.open({
        comp: BetOrderSuccessModal,
        compProps: {}
      });
      betCartStore.successItems = betList.value;
      betCartStore.clearAllItems();
      betCartStore.hideCart();
    } else {
      showToast(res.data.status?.Msg);
    }
  });
};

const onOddsUpdatedButtonClick = () => {
  // showToast(t('盤口賠率更新'));
  onBetOrderButtonClick();
};

const closeBet = () => {
  isParlayMode.value = false;
  betCartStore.showItemKeyboard(betCartStore.items[0], isParlayMode.value, true);
};

/**
 * 可赢金额=投注金额*赔率-投注金额
 * 如1070=1000*2.07-1000
 */
const canWin = computed(() => {
  let money = 0;
  betList.value.forEach((item: IBetCartItem) => {
    const { unitStake } = item;
    const odds = item.opSon.od;
    money += Number(unitStake) * Number(odds) - Number(unitStake);
  });

  return money.toFixed(2);
});
const allNamesSame = computed(() => {
  let flag = false;
  // arr.every(item => item[field] === arr[0][field])
  if (betCartStore.items.length > 0) {
    flag = betCartStore.items.every((item) => item.mgItem.mty === betCartStore.items[0].mgItem.mty);
  }
  return flag;
});
</script>

<template>
  <nut-popup v-model:visible="model" @close="closeBet" position="bottom" round teleport="body">
    <div class="bg-[#fff] bet-cart">
      <header class="bet-header">
        <div class="title">{{ isParlayMode ? $t('串场投注') : $t('单注投注') }}</div>
        <div class="action">
          <div>
            <umy-currency class="bg-[#fff] px-[10rpx] rounded-[80rpx] text-[#000]" />
          </div>
          <div class="trash-btn" @tap="onTrashButtonClick">
            <umy-img src="@/static/lottery/icons/trash.svg" class="w-[40rpx] h-[40rpx]" />
          </div>
        </div>
      </header>
      <div class="bet-contents" style="min-height: 600rpx">
        <div class="background-overlay"></div>
        <div class="bet-card" v-for="item in betCartStore.items" :key="item.mgItem.nm + item.mksChild.id" v-if="betCartStore.items.length > 0">
          <BetCartTeam style="margin-bottom: 30rpx" :bet-item="item" />
          <BetCartCalculator v-if="isParlayMode === false" :bet-item="item" :bms="getBms(item)"> </BetCartCalculator>
        </div>
        <nut-empty v-else :description="$t('没有注单')" />

        <!--串場不符警示，v-if只是模擬不同狀況，對接API後要調整-->
        <div class="invalid-parlay-alert" v-if="isParlayMode && betCartStore.items.length > 1 && !allNamesSame">
          {{ $t('请删除') }}
          <umy-img src="@/static/lottery/icons/subtract-circle.svg" />
          {{ $t('不符串场规则的项目') }}
        </div>
        <div class="invalid-parlay-alert" v-if="isParlayMode && betCartStore.items.length < 2">
          {{ $t('盤口數量不足，無法串場') }}
        </div>
        <BetCartParlayCard v-if="isParlayMode && betCartStore.items.length > 1" :isParlayMode="isParlayMode" :sos="sos" />
      </div>

      <footer class="bet-footer">
        <div class="background-overlay"></div>
        <div class="info">
          <div class="btn-groups">
            <div class="btn-add" @tap="onParlayButtonToggle">{{ isParlayMode ? $t('返回单注') : $t('加入串場') }}</div>
            <!--這邊的v-if判斷只是模擬各種情況的button狀態，對接API後要實作邏輯判斷-->
            <div v-if="!hasChange" class="btn-modify" @tap="onBetOrderButtonClick" :class="!canBet && 'btn--disabled'">
              {{ Number(userStore.Balance) > 0 ? $t('投注') : $t('钱包余额不足，请前往充值') }}
              <div class="tips" v-if="Number(userStore.Balance) > 0">{{ $t('可贏') }} {{ userStore.user.Currency }} {{ canWin }}</div>
            </div>
            <div v-else class="btn-modify" @tap="onOddsUpdatedButtonClick" :class="!canBet && 'btn--disabled'">
              {{ $t('接受更改') }}
            </div>
            <!-- <div v-else class="btn-modify" @tap="onOddsUpdatedButtonClick">
            {{ $t('接受更改') }}
          </div> -->
          </div>
          <div class="bet-summary">{{ betList.length }} {{ $t('注') }} 0</div>
        </div>
      </footer>
    </div>
  </nut-popup>
</template>

<style lang="scss" scoped>
.bet-cart {
  background: transparent;

  .bet-header {
    position: relative;
    top: 30rpx;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    background: var(--theme-color, #0c186c);
    color: white;
    border-radius: 40rpx 40rpx 0 0;
    padding: 8rpx 20rpx 40rpx 20rpx;

    .title {
      font-size: 32rpx;
    }

    .action {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 20rpx;

      .trash-btn {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 72rpx;
        width: 96rpx;
        border-radius: 200rpx;
        background: rgba(255, 255, 255, 0.1);
      }
    }
  }

  .bet-contents {
    display: flex;
    flex-direction: column;
    background: rgb(250 250 250/1);
    border-radius: 40rpx 40rpx 0 0;
    position: relative;
    // padding: 50rpx 40rpx;
    max-height: 60vh;
    overflow-y: scroll;

    .background-overlay {
      background-color: var(--theme-color, #0c186c);
      height: 100%;
      width: 100%;
      position: absolute;
      top: 0;
      right: 0;
      left: 0;
      z-index: -1;
    }
  }

  .bet-footer {
    position: relative;
    background: white;
    border-radius: 40rpx 40rpx 0 0;
    box-shadow: 0rpx -4rpx 16rpx 0rpx rgba(177, 177, 177, 0.25);

    .background-overlay {
      background-color: white;
      height: 100%;
      width: 100%;
      position: absolute;
      top: 0;
      right: 0;
      left: 0;
      z-index: -1;
    }

    .info {
      display: flex;
      flex-direction: column;
      gap: 12rpx;
      padding: 32rpx 20rpx;

      .btn-groups {
        display: flex;
        width: 100%;
        justify-content: center;
        align-items: center;
        gap: 20rpx;

        .btn-add {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 200rpx;
          height: 88rpx;
          border-radius: 16rpx;
          border: 2rpx solid rgb(229, 229, 229);
          font-size: 30rpx;
        }

        .btn-modify {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          border-radius: 16rpx;
          height: 88rpx;
          background-color: var(--theme-color, #0c186c);
          color: white;
          font-size: 30rpx;

          &.btn--disabled {
            background-color: rgb(221, 221, 221);
          }

          .tips {
            font-size: 24rpx;
          }
        }
      }

      .bet-summary {
        display: inline-flex;
        justify-content: flex-end;
        width: 100%;
        color: black;
        font-size: 24rpx;
        font-weight: bold;
        padding: 0 30rpx;
        line-height: 44rpx;
      }
    }
  }
}

.bet-card {
  background-color: white;
  border-bottom: 4rpx solid #fafafa;
  border-radius: 40rpx;
  color: #333333;
  font-size: 24rpx;
  letter-spacing: 0;
  line-height: 1;
  padding: 24rpx 40rpx 30rpx;
  width: 100%;

  &:last-child {
    padding: 24rpx 40rpx 70rpx;
  }
}

.invalid-parlay-alert {
  display: flex;
  color: rgb(203, 2, 2);
  padding: 0 24rpx;
}
</style>
