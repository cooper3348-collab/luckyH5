<template>
  <div class="common-container">
    <div class="f-row p-r f-cc h-[100rpx]">
      {{ $t('提现') }}
      <uni-icons type="closeempty" size="44rpx" class="p-a right-[20rpx] top-[20rpx]" @tap="$emit('close')" />
    </div>
    <div class="main">
      <div class="card">
        <div v-if="query.ChannelTyp != '7'">
          <div class="label-title">{{ $t('提现到') }}</div>

          <div class="bank-wrap" v-if="query.ChannelTyp != '6'">
            <!-- <div>
              <div
                class="coin-wrap"
                :style="{
                  border: `${oneCard.Currency != undefined ? 'rgb(12, 24, 108)' : '#eee'} solid 2rpx`
                }"
              >
                <div class="flex">
                  <p class="text-n-e over">{{ oneCard.Address || t('请选择提现地址') }}</p>
                </div>
                <div>{{ oneCard.Alias || '--' }}</div>
              </div>
            </div>
            <div class="flex">
              {{ oneCard.Currency }}
              <uni-icons type="right" size="48rpx" />
            </div> -->
            <uni-data-select v-model="selBank" :localdata="bankList" />
          </div>
          <div v-else class="f-col f-a-c j-s-e" @tap.stop="">
            <!-- router.push({
                path: '/me/cash-out/digital-wallet-list',
                query: { sel: 'true', CurrencyCode: route.query.CurrencyCode, ChannelCode: route.query.ChannelCode }
              }) -->
            <uni-data-select
              :modelValue="mUser.digitalData.Address"
              @update:modelValue="(e) => (mUser.digitalData = bankList.find((x) => x.Address == e))"
              :localdata="
                bankList.map((x) => ({ value: x.Address, text: (x?.PlatformName || '') + ' [' + (x?.CurrencyName || x.Currency) + ']' + x.Address }))
              "
            />
            <!-- <div
              class="f-col p-r w-[400rpx] p-[16rpx_20rpx] rounded-[12rpx] over ctyp_6"
              :style="{
                border: `${mUser.digitalData.Address ? 'rgb(12, 24, 108)' : '#eee'} solid 2rpx`
              }"
            >
              <div
                class="p-a wh56 top-[-24rpx] right-[-24rpx]"
                :style="{ backgroundImage: `url(${imgSrc(mUser.digitalData.Currency)})`, backgroundSize: '100% 100%', opacity: 0.3 }"
              ></div>
              <div
                class="name fz14 p-r z-index-[2]"
                style="word-break: break-all"
                :style="{ color: !mUser.digitalData.Address ? '#a9a9a9' : '#444' }"
              >
                {{ mUser.digitalData.Address || t('请选择数字货币') }}
              </div>
              <div class="f-row j-s-e fz12 mt6 p-r z-index-[2]" style="color: #666">
                <span>
                  {{ mUser.digitalData.PlatformName || t('平台') }}
                </span>
                <span> {{ mUser.digitalData.CurrencyName || t('币种') }}（{{ mUser.digitalData.Currency || '--' }}） </span>
              </div>
            </div> -->
          </div>
        </div>
        <div class="label-title">{{ $t('提现金额') }}</div>
        <uni-easyinput
          type="number"
          confirm-type="done"
          :placeholder="$t('提现金额')"
          @input="(v:any) => handleCashOut(v.target?.value + '')"
          v-model.number="money"
        />
        <div class="rest-wrap">
          <div>
            <div>{{ $t('当前余额') }} {{ decimal(query.Balance + '') }}</div>
            <div>{{ $t('剩余打码量') }} {{ restDMC }}</div>
            <div>{{ $t('目前可提现金额') }} {{ restMoney }}</div>
          </div>
          <span class="withdraw-all" @tap="handleCashOut()">{{ $t('全部提现') }}</span>
        </div>
      </div>
      <button type="primary" class="mt-[30rpx] theme-color" :disabled="(!money && !Address) || restMoney == 0" @tap="handleSubmit">
        {{ $t('提交') }}
      </button>
    </div>
    <!-- <div class="footer">
    </div> -->
    <uni-popup mask-click is-mask-click ref="showPaw" class="base-dialog-overlay">
      <umy-pass @confirm="onConfirm" />
    </uni-popup>
    <!-- <uni-popup ref="digitalRef" class="base-dialog-overlay w360" >
      <div class="list">
        <b class="fz15">{{ $t('请选择数字货币地址') }}</b>
        <div
          :class="['item p-[12rpx_20rpx] mt8', Address == item.Address ? 'bg-[#ededed]' : '']"
          v-for="item in digitList"
          :key="item.Id"
          style="border-radius: 0.3rem; border: 2rpx #eee solid"
          @tap="textInput(item.Address)"
        >
          <div class="name text-n-e over">
            <van-text-ellipsis :content="item.Address" :expand-text="t('详情')" :collapse-text="t('收起')" />
          </div>
          <div class="text-n-e over fz14 mt6" style="color: #666">{{ item.Alias || '--' }}</div>
        </div>
      </div>
    </uni-popup> -->
  </div>
</template>

<script setup lang="ts">
// import arrowIcon from '@/assets/icons/arrow-left.svg';
import { t } from '@/i18n';
import { computed, onMounted, ref } from 'vue';
import { hasWithdrawPassword } from '@/api/user';
import { type IWithdrawAddressEditParams, getWithdrawAddressList, withdraw, getWithdrawDigitList, getCashOutChannelList } from '@/api/cash';
// import { showToast } from 'vant';
import { useUser } from '@/store';
import { imgSrc } from '@/api/axios';
const selBank = ref(0);
const showToast = uni.showToast;
const emits = defineEmits(['close']);
const loading = ref(false);
const props = defineProps<{ query: any }>();
function decimal(str: string, dec = 2) {
  const decIndex = str.indexOf('.');
  if (decIndex > -1) {
    return +str.slice(0, decIndex + 1 + dec);
  } else {
    return +str;
  }
}

// const query = toRef(route, 'query') as Ref<{
//   ChannelCode: string;
//   coin: string;
//   CurrencyCode: string;
//   Name: string;
//   Id: string;
//   MinLimit: string;
//   MaxLimit: string;
//   QuickAmount: string;
//   ChannelTyp: string;
//   Image: string;
// }>;
const mUser = useUser();
const restMoney = computed(() => {
  const { query } = props;
  let m = Number(query.Balance);
  if (restDMC.value > 0) {
    m = 0;
  }
  return decimal(m + '', 2);
});

const restDMC = computed(() => {
  const { query } = props;
  let m: any = 0;
  if (mUser.wallet.length > 0) {
    m = mUser.wallet.find((item) => item.Code === query.CurrencyCode)?.Dmc;
    if(!m){
      m=0
    }
  }

  return m ? Number(m).toFixed(2) : m;
});

const hasPwd = ref(false);
const money = ref('');
const Address = ref('');

const handleCashOut = (str?: string) => {
  if (props.query.CurrencyCode == 'CNY') {
    money.value = '' + decimal(str || restMoney.value + '', 0);
  } else {
    money.value = '' + decimal(str || restMoney.value + '');
  }
};
const showPaw = ref();

function handleSubmit() {
  if (!hasPwd.value) {
    showToast({ icon: 'none', title: t('请先设置提现密码') });
    return;
  }
  // oneCard
  if (props.query.ChannelTyp == '6' && !mUser.digitalData.Address) {
    showToast({ icon: 'none', title: t('请选择数字货币地址') });
    return;
  }
  loading.value = false;
  // show.value = true;
  showPaw.value.open();
}

const bankList = ref<IWithdrawAddressEditParams[]>([]);
onMounted(() => {
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = res.data.HasWithdrawPass;
    }
  });
  if (props.query.ChannelTyp != '6') {
    getWithdrawAddressList().then((res) => {
      if (props.query.CurrencyCode != undefined) {
        bankList.value = ((res.data as IWithdrawAddressEditParams[]) || [])
          .filter((x: any) => x.Currency == props.query.CurrencyCode)
          .map((x: any) => ({
            ...x,
            text: x.Address, // 显示的文本
            value: x.Address // 选中的值
          }));
      } else {
        bankList.value = ((res.data as IWithdrawAddressEditParams[]) || []).map((x: any) => ({
          ...x,
          text: x.Address, // 显示的文本
          value: x.Address // 选中的值
        }));
      }
    });
  } else {
    getCashOutChannelList({
      CurrencyCode: props.query.CurrencyCode,
      ChannelTyp: 6,
      ChannelCode: props.query.ChannelCode,
      Device: (mUser.user.DevOs || 1) + ''
    }).then((res: any) => {
      let platList: string[] = [];
      if (res.data?.Rows) {
        platList = (
          (res.data.Rows || []) as {
            PlatCode: string;
          }[]
        ).map((X) => X.PlatCode);
      } else {
        platList = [];
      }
      getWithdrawDigitList().then((res) => {
        if (props.query?.ChannelCode != undefined) {
          bankList.value = ((res.data as IWithdrawAddressEditParams[]) || [])
            .filter((x: any) => platList.some((plat: string) => plat === x.PlatformCode))
            .map((x: any) => ({
              ...x,
              text: x.Address, // 显示的文本
              value: x.Address // 选中的值
            }));
        } else {
          bankList.value = ((res.data as IWithdrawAddressEditParams[]) || []).map((x: any) => ({
            ...x,
            text: x.Address, // 显示的文本
            value: x.Address // 选中的值
          }));
        }
        if (mUser.digitalData?.Currency != props.query.CurrencyCode || !platList.some((plat: string) => plat === mUser.digitalData?.PlatformCode)) {
          mUser.digitalData = {};
        }
      });
    });
  }
});
const oneCard = computed(() => {
  const found = bankList.value.find((x) => x.Id === selBank.value);
  return found
    ? found
    : ({
        /* 默认结构 */
      } as IWithdrawAddressEditParams);
});
const onConfirm = (WithdrawPass: string) => {
  showPaw.value.close();
  if (!WithdrawPass) {
    showToast({ icon: 'none', title: t('请输入提现密码') });
    return;
  }
  // show.value = false;
  showPaw.value.close();
  const data: any = {
    Amount: money.value,
    WithdrawPassword: WithdrawPass,
    Currency: props.query.CurrencyCode || '',
    ChannelId: Number(props.query.Id)
  };
  if (props.query.ChannelTyp == '6') {
    data.Address = mUser.digitalData.Address;
    data.AddressId = mUser.digitalData.Id;
  } else if (props.query.ChannelTyp == '7') {
    data.Address = '';
    data.AddressId = '';
  } else {
    data.Address = oneCard.value.Address;
    data.AddressId = oneCard.value.Id;
  }
  loading.value = true;
  withdraw(data).then((res) => {
    if (res.status?.Code === 'ES_1000') {
      showToast({ icon: 'none', title: t('操作成功') });
      // .push('/me/cash-out/handleing?type=bank');
      emits('close');
    } else {
      showToast(res.status?.Msg);
      loading.value = false;
    }
  });

  // router.push('/me/cash-out/handleing?coin=USDT&address=asdfghjkl');
};
</script>

<style lang="scss" scoped>
button {
  height: 70rpx !important;
  font-size: 26rpx;
  line-height: 70rpx;
  margin-top: 32rpx !important;
  margin-bottom: 20rpx !important;
}
.main {
  padding: 0rpx 20rpx 40rpx;

  .card {
    border-radius: 20rpx;
    background: #fff;
    padding: 20rpx 28rpx;

    .label-title {
      color: #000;
      font-size: 32rpx;
      padding: 10rpx 20rpx 15rpx;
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
      width: 704rpx;
      height: 112rpx;
      border-radius: 16rpx;
      border: 2rpx solid rgb(12, 24, 108);
      padding: 20rpx;
      display: flex;
      justify-content: center;
      flex-direction: column;
      font-size: 32rpx;
      color: rgb(51, 51, 51);

      img {
        width: 54rpx;
        height: 54rpx;
        margin-right: 8rpx;
      }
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
        margin-left: 10rpx;
      }
    }
  }
}

.base-dialog-overlay {
  padding: 60rpx;
}

.footer {
  height: 132rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-radius: 40rpx 40rpx 0 0;
  display: flex;
  align-items: center;
}
//
</style>
