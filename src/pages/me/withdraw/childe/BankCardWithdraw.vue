<script setup lang="ts">
import { t } from '@/i18n';
import { ref, computed, onMounted } from 'vue';
import { useUser } from '@/store';
// import bankIcon from '@/assets/images/icons/cash/bank.png';
// import arrowIcon from '@/assets/icons/arrow-left.svg';
import { getBankCardList, type IBankListData, checkWithdrawPassword, withdraw, type IWithdrawAddressEditParams } from '@/api/cash';
import { hasWithdrawPassword } from '@/api/user';
const userStore = useUser();
const props = defineProps<{ query: any }>();
const emits = defineEmits(['close']);
const show = ref(false);
const hasPwd = ref(false);
const money = ref('');
const loading = ref(false);
const bankList = ref([] as IBankListData[]);
const selBank = ref(0);
const restMoney = computed(() => {
  const { query } = props;
  let m = Number(query.Balance);
  if (restDMC.value > 0) {
    m = 0;
  }
  return decimal(m + '', 2);
});

const restDMC = computed(() => {
  const query = props.query;
  let m: any = 0;
  if (userStore.wallet.length > 0) {
    m = userStore.wallet.find((item) => item.Code === query.CurrencyCode)?.Dmc;
    if(!m){
      m=0
    }
  }

  return m ? Number(m).toFixed(2) : m;
});

// const handleCashOut = () => {
//   money.value = restMoney.value.toString();
// };

const CardQuery = () => {
  switch (+(props.query?.ChannelTyp + '')) {
    case 1:
      return { typ: 1, name: props.query.ShowName, CurrencyCode: props.query.CurrencyCode };
    case 2:
      return { typ: 6, name: props.query.ShowName, CurrencyCode: props.query.CurrencyCode };
    case 8:
      return { typ: 4, name: props.query.ShowName, CurrencyCode: props.query.CurrencyCode };
    case 9:
      return { typ: 5, name: props.query.ShowName, CurrencyCode: props.query.CurrencyCode };
    case 10:
      return { typ: 7, name: props.query.ShowName, CurrencyCode: props.query.CurrencyCode };

    default: {
      return {};
    }
  }
};
onMounted(() => {
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = res.data.HasWithdrawPass;
    }
  });
  getBankCardList(CardQuery().typ, CardQuery().CurrencyCode).then((res) => {
    bankList.value = res.data as IBankListData[];
  });
});

const range = computed(() => {
  return bankList.value.map((x) => ({ value: x.Id, text: x.BankName + ' [' + x.CardNumber + ']' }));
});

const oneCard = computed(() => {
  const found = bankList.value.find((x) => x.Id === selBank.value);
  return found
    ? found
    : ({
        /* 默认结构 */
      } as IWithdrawAddressEditParams);
});
const showPass = ref();
const onConfirm = (WithdrawPass: string) => {
  if (!WithdrawPass) {
    uni.showToast({ title: t('请输入提现密码'), icon: 'none' });
    return;
  }
  loading.value = true;
  checkWithdrawPassword({ WithdrawPass: WithdrawPass }).then((res) => {
    if (res?.status?.Code === 'ES_1000') {
      show.value = false;
      withdraw({
        AddressId: oneCard.value.Id,
        Amount: money.value,
        WithdrawPassword: WithdrawPass,
        Currency: `${props.query.CurrencyCode}`,
        ChannelId: Number(props.query.Id)
      }).then((res) => {
        if (res?.status?.Code === 'ES_1000') {
          uni.showToast({ icon: 'none', title: t('操作成功') });
          emits('close');
        } else {
          uni.showToast({ icon: 'none', title: res.status?.Msg });
        }

        showPass.value.close();
      });
    } else {
      uni.showToast({ icon: 'none', title: res.status?.Msg });
      loading.value = false;
      showPass.value.close();
    }
  });
};

const handleSubmitBefore = () => {
  if (!hasPwd.value) {
    uni.showToast({ icon: 'none', title: t('请先设置提现密码') });
    // uni.navigateTo({  //跳转到设置提现密码
    // })
    return;
  }
  if (oneCard.value.Id == undefined) {
    uni.showToast({ icon: 'none', title: t('请选择银行卡') });
    return;
  }
  loading.value = false;
  // show.value = true;
  showPass.value.open();
};
function decimal(str: string, dec = 2) {
  const decIndex = str.indexOf('.');
  if (decIndex > -1) {
    return +str?.slice(0, decIndex + 1 + dec);
  } else {
    return +str;
  }
}
const handleCashOut = (str?: any) => {
  if (props.query.CurrencyCode == 'CNY') {
    money.value = '' + decimal(str || restMoney.value + '', 0);
  } else {
    money.value = '' + decimal(str || restMoney.value + '');
  }
};
</script>

<template>
  <div class="common-container">
    <!-- <van-nav-bar :title="$t('提现')" left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <div class="f-row p-r f-cc h-[100rpx]">
      {{ $t('提现') }}
      <uni-icons type="closeempty" size="44rpx" class="p-a right-[20rpx] top-[20rpx]" @tap="$emit('close')" />
    </div>
    <div class="main">
      <div class="card">
        <div class="label-title">{{ $t('提现到') }}</div>
        <uni-data-select v-model="selBank" :localdata="range" :placeholder="$t('请选择提现账户')" />
        <div class="label-title">{{ $t('提现金额') }}</div>
        <uni-easyinput confirm-type="done" type="number" :placeholder="$t('提现金额')" @input="(e) => handleCashOut(e)" v-model.number="money" />
        <div class="rest-wrap">
          <div>
            <div>{{ $t('当前余额') }} {{ Number(props.query.Balance).toFixed(2) }}</div>
            <div>{{ $t('剩余打码量') }} {{ restDMC }}</div>
            <div>{{ $t('目前可提现金额') }} {{ restMoney }}</div>
          </div>
          <span class="withdraw-all" @tap="handleCashOut()">{{ $t('全部提现') }}</span>
        </div>
      </div>
      <button type="primary" class="theme-color mt-[20rpx]" :disabled="!money || restMoney == 0" @tap="handleSubmitBefore">{{ $t('提交') }}</button>
    </div>

    <uni-popup ref="showPass" class="base-dialog-overlay">
      <umy-pass @confirm="onConfirm" />
    </uni-popup>
  </div>
</template>

<style lang="scss" scoped>
.main {
  padding: 0rpx 20rpx 30rpx;

  .card {
    border-radius: 20rpx;
    background: #fff;
    padding: 20rpx 28rpx;

    .label-title {
      color: #000;
      font-size: 32rpx;
      padding: 20rpx 20rpx 30rpx;
    }

    .bank-wrap {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .arrow-icon {
        transform: rotate(180deg);
        width: 40rpx;
        height: 40rpx;
      }
    }

    .coin-wrap {
      width: 250rpx;
      height: 112rpx;
      border-radius: 16rpx;
      border: 2rpx solid rgb(12, 24, 108);
      padding: 20rpx;
      display: flex;
      align-items: center;
      font-size: 30rpx;
      color: rgb(51, 51, 51);

      // img {
      //   width: 56rpx;
      //   height: 56rpx;
      //   margin-right: 8rpx;
      // }
    }

    .money-input {
      height: 92rpx;
      border-radius: 20rpx;
      border: 2rpx solid rgb(238, 238, 238);
      width: 100%;
      background: #fff;
      padding: 0 30rpx;
    }

    .rest-wrap {
      font-size: 24rpx;
      padding-top: 20rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .withdraw-all {
        color: rgb(12, 24, 108);
        text-decoration: underline;
        margin-left: 12rpx;
      }
    }
  }
}

.footer {
  height: 136rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-radius: 40rpx 40rpx 0 0;
  display: flex;
  align-items: center;
}
.base-dialog-overlay {
  &.van-popup:not(.van-toast) {
    border-radius: 20rpx !important;
    overflow: unset !important;
  }
}

.base-dialog-wrap {
  width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  position: relative;

  .title-icon {
    width: 112rpx;
    height: 112rpx;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    top: -56rpx;
  }

  .title {
    padding: 80rpx 0 40rpx;
    text-align: center;
    font-size: 32rpx;
    color: rgb(51, 51, 51);
    font-weight: 500;
  }

  .content {
    color: rgb(12, 24, 108);
    font-size: 32rpx;
    padding: 0 8rpx;
    text-align: center;
  }

  .btns {
    padding: 60rpx 20rpx 20rpx;
  }
}

button {
  height: 70rpx !important;
  line-height: 70rpx !important;
  font-size: 26rpx;
  margin-bottom: 20rpx !important;
}
</style>
