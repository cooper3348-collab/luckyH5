<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useUser } from '@/store';

const userStore = useUser();

import { getWithdrawChannelList, type IWithdrawChannelData, checkWithdraw, getPayChannelList, getCashOutChannelList } from '@/api/cash';
import { t } from '@/i18n';
import { imgSrc } from '@/api/axios';
// 添加组件
import BankCardAdd from './childe/BankCardAdd.vue';
import DigitalWalletAdd from './childe/DigitalWalletAdd.vue';
import VirtualCoinAddressAdd from './childe/VirtualCoinAddressAdd.vue';

// 添加
import BankCardWithdraw from './childe/BankCardWithdraw.vue';
import VirtualCoinWithdraw from './childe/VirtualCoinWithdraw.vue';

const Dom = ref<{ v: string; query?: any }>({
  v: '',
  query: {}
});

const withdrawDom = ref<{ v: string; query?: any }>({
  v: '',
  query: {}
});
const dialogRef = ref();
const selectItem = ref({ ChannelTyp: 1 });
const list = ref([] as IWithdrawChannelData[]);
const haveMap = ref<Record<string, boolean>>({});
const digitalMap = ref<Record<string, string>>({});
// uni.setNavigationBarTitle({
//   title: t('提现通道')
// });
const getData = () => {
  const query = uni.getStorageSync('withdraw-channel');
  const CurrencyCode: any = query?.Code || 'CNY';
  checkWithdraw({
    Currency: CurrencyCode
  }).then((res) => {
    (res.data.DigitList || [])
      .filter((x) => x.Currency == CurrencyCode)
      .map((x: any) => {
        haveMap.value[x.PlatformCode] = true;
      });
    (res.data.AddressList || [])
      .filter((x) => x.Currency == CurrencyCode)
      .map((x: any) => {
        haveMap.value['100' + x.Currency] = true;
      });
    (res.data.CardList || [])
      .filter((x) => x.Currency == CurrencyCode)
      .map((x: any) => {
        if (x.CardTyp == 1) {
          haveMap.value['1'] = true;
        }
        if (x.CardTyp == 2) {
          haveMap.value['8'] = true;
        }
        if (x.CardTyp == 3) {
          haveMap.value['9'] = true;
        }
        if (x.CardTyp == 4) {
          haveMap.value['2'] = true;
        }
        if (x.CardTyp == 5) {
          haveMap.value['10'] = true;
        }
      });
  });

  getCashOutChannelList({
    CurrencyCode: CurrencyCode,
    ChannelTyp: 6,
    Device: (userStore.user.DevOs || 1) + ''
  }).then((res: any) => {
    (res.data?.Rows || []).map((item: any) => {
      digitalMap.value[item.PlatCode] = item.ChannelCode;
    });
  });
  getWithdrawChannelList({
    CurrencyCode,
    ChannelTyp: Number(query?.ChainTyp),
    Device: userStore.user.DevOs || 1
  }).then((res: any) => {
    if (res.data.Rows) {
      list.value = res.data.Rows;
    }
  });
};

// const  getPayChannelList(userStore.defaultCurrency)
const topupCashrchg = ref<any>({});
const childAddRef = ref();
function init() {
  const query = uni.getStorageSync('withdraw-channel');
  const CurrencyCode: any = query?.Code || 'CNY';
  getData();
  getPayChannelList(CurrencyCode).then((res) => {
    if (res.data?.Rows) {
      topupCashrchg.value = (res.data.Rows || []).find((x: any) => x.ChannelCode == 'CASHRCHG') || {};
    }
  });
}
onMounted(init);

function showInfo() {
  uni
    .showModal({
      title: '温馨提醒',
      content:
        selectItem.value.ChannelTyp === 1
          ? t('您需要先设定银行卡，才能提现')
          : selectItem.value.ChannelTyp == 6
          ? t('您需要先设定数字货币地址，才能提现')
          : t('您需要先设定提现地址，才能提现'),
      confirmText: t('去设定'),
      showCancel: true
    })
    .then(({ confirm }) => {
      if (confirm) onConfirm();
    });
}

const handleClick = async (item: any) => {
  selectItem.value = item;
  // 绑定银行卡的提示
  if (item.ChannelTyp < 100 && item.ChannelTyp != 6 && item.ChannelTyp != 7 && !haveMap.value[item.ChannelTyp + '']) {
    showInfo();
    return;
  }
  // childAddRef.value.open('bottom');
  if (item.ChannelTyp == 6) {
    // 遍历所有值
    let have = false;
    Object.entries(digitalMap.value).forEach(([key, value]) => {
      if (value === item.ChannelCode) {
        if (haveMap.value[key]) {
          have = true;
        }
      }
    });
    if (!have) {
      // dialogRef.value.open();
      showInfo();
      return;
    }
  }

  if (item.ChannelTyp >= 100 && !haveMap.value['100' + item.CurrencyCode]) {
    showInfo();
    return;
  }
  withdrawDom.value = {
    v:
      item.ChannelTyp == 1 || item.ChannelTyp == 2 || item.ChannelTyp == 8 || item.ChannelTyp == 9 || item.ChannelTyp == 10
        ? 'BankCardWithdraw'
        : 'VirtualCoinWithdraw',
    query: {
      ...item,
      Balance: query.Balance
    }
  };
  dialogRef.value.open('bottom');
  //   router.push({
  //     name: item.ChannelTyp == 1 || item.ChannelTyp == 8 || item.ChannelTyp == 9 ? 'BankCardWithdraw' : 'VirtualCoinWithdraw',
  //     query: { ...item, Balance: route.query.Balance }
  //   });
};

// BankCardAdd
// DigitalWalletAdd
// VirtualCoinAddressAdd
const query = uni.getStorageSync('withdraw-channel');
const onConfirm = () => {
  switch (selectItem.value.ChannelTyp) {
    case 1:
      Dom.value = { v: 'BankCardAdd', query: { typ: 1, name: t('银行卡'), CurrencyCode: query.Code } };
      //   router.push({ name: 'BankCardAdd', query: { typ: 1, name: t('银行卡'), CurrencyCode: route?.query.Code } });
      break;
    case 2:
      Dom.value = { v: 'BankCardAdd', query: { typ: 6, name: t('支付宝'), CurrencyCode: query.Code } };
      //   router.push({ name: 'BankCardAdd', query: { typ: 1, name: t('银行卡'), CurrencyCode: route?.query.Code } });
      break;
    case 6:
      Dom.value = { v: 'DigitalWalletAdd', query: { CurrencyCode: query.Code, ChannelCode: selectItem.value.ChannelCode } };
      // Dom.value = h(DigitalWalletAdd,{query:{ CurrencyCode: query.Code, ChannelCode: selectItem.value.ChannelCode }})
      //   router.push({ name: 'DigitalWalletAdd', query: { CurrencyCode: route?.query.Code, ChannelCode: selectItem.value.ChannelCode } });
      break;
    case 8:
      Dom.value = { v: 'BankCardAdd', query: { typ: 4, name: t('汇旺'), CurrencyCode: query.Code } };
      //   router.push({ name: 'BankCardAdd', query: { typ: 4, name: t('汇旺'), CurrencyCode: route?.query.Code } });
      break;
    case 9:
      Dom.value = { v: 'BankCardAdd', query: { typ: 5, name: t('虚拟币'), CurrencyCode: query.Code } };
      //   router.push({ name: 'BankCardAdd', query: { typ: 5, name: t('虚拟币'), CurrencyCode: route?.query.Code } });
      break;
    case 10:
      Dom.value = { v: 'BankCardAdd', query: { typ: 7, name: t('手机号码'), CurrencyCode: query.Code } };
      //   router.push({ name: 'BankCardAdd', query: { typ: 1, name: t('银行卡'), CurrencyCode: route?.query.Code } });
      break;
    default: {
      Dom.value = { v: 'VirtualCoinAddressAdd', query: { CurrencyCode: query.Code } };
      //   router.push({ name: 'VirtualCoinAddressAdd', query: { CurrencyCode: route?.query.Code } });
    }
  }
  childAddRef.value.open('bottom');
};
</script>
<template>
  <div class="channel-container min-h-[var(--view-def-h)]">
    <!-- <van-nav-bar :title="$t('提现')" fixed left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <div class="main">
      <div class="item-list" v-if="list.length > 0">
        <div class="item-card bg-[#fff]" v-for="item in list" :key="item.Id" @tap="handleClick(item)">
          <div class="sub-title">{{ item.ShowName || item.Name }}</div>
          <umy-img lazy class="ssimg w-[64rpx] h-[64rpx]" v-if="!!item.Image" :src="imgSrc(item.Image)" alt="" />
          <div
            class="p-a imageBg f-row f-a-c pl-[16rpx] pr-[16rpx] fz-12"
            style="color: #fff"
            v-if="item.ChannelCode == topupCashrchg?.ChannelCode && topupCashrchg?.Reward?.find((x:any) => x.Typ == 2)"
          >
            {{ t('赠') }} {{ topupCashrchg?.Reward?.find((x) => x.Typ == 2)?.Min + '~' + topupCashrchg?.Reward?.find((x) => x.Typ == 2)?.Max }}
          </div>
        </div>
      </div>
      <p v-else class="f-row f-cc">
        {{ $t('没有更多了') }}
      </p>
    </div>

    <uni-popup mask-click is-mask-click ref="childAddRef">
      <div class="bg-[#eee]">
        <bank-card-add v-if="Dom.v == 'BankCardAdd'" :query="Dom.query" @close="childAddRef.close(), init()" />
        <digital-wallet-add v-if="Dom.v == 'DigitalWalletAdd'" :query="Dom.query" @close="childAddRef.close(), init()" />
        <virtual-coin-address-add v-if="Dom.v == 'VirtualCoinAddressAdd'" :query="Dom.query" @close="childAddRef.close(), init()" />
      </div>
    </uni-popup>
    <uni-popup mask-click is-mask-click ref="dialogRef">
      <div class="bg-[#eee]">
        <bank-card-withdraw @close="dialogRef.close(),init()" :query="withdrawDom.query" v-if="withdrawDom.v == 'BankCardWithdraw'" />
        <virtual-coin-withdraw @close="dialogRef.close(),init()" :query="withdrawDom.query" v-if="withdrawDom.v == 'VirtualCoinWithdraw'" />
      </div>
    </uni-popup>
  </div>
</template>

<style lang="scss" scoped>
.channel-container {
  // background: #eee;
}

.main {
  padding: 24rpx 42rpx 24rpx;
  .item-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;

    .item-card {
      width: 314rpx;
      height: 176rpx;
      border-radius: 20rpx;
      box-shadow: 0 4rpx 12rpx rgba(106, 106, 106, 0.25);
      margin-top: 24rpx;
      padding: 32rpx 24rpx;
      position: relative;

      .sub-title {
        color: rgba(51, 51, 51, 0.8);
        font-size: 32rpx;
        font-weight: bold;
      }

      .ssimg {
        width: 64rpx;
        height: 64rpx;
        position: absolute;
        right: 24rpx;
        bottom: 42rpx;
      }
      .imageBg {
        min-width: 40rpx;
        height: 48rpx;
        position: absolute;
        border-radius: 12rpx 12rpx 0 12rpx;
        background-image: linear-gradient(90deg, rgb(214 81 74), rgb(238 171 94));
        right: -13rpx;
        top: 6rpx;
        &::before {
          bottom: -12rpx;
          right: 0;
          content: '';
          position: absolute;
          width: 14rpx;
          height: 14rpx;
          background-image: linear-gradient(135deg, rgb(214 81 74) 0, rgb(214 81 74) 50%, #fff0 50%);
        }
      }
    }
  }
}
</style>
