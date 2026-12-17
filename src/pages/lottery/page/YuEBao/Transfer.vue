<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { t } from '@/i18n';
import { useUser } from '@/store';
// import { closeToast, showDialog, showToast } from 'vant';
import { tranInYb, tranOutYb, getYbBalance } from '@/api/user';
// import WalletInfoBar from '@/components/User/WalletInfoBar.vue';
import { goBack } from '@/utils/route';
const userStore = useUser();
const props = defineProps<{
  type?: string;
  noBack?: boolean;
}>();

const type = props.type as string;

const loading = ref(false);

const detailData = ref({
  Balance: '0',
  Interest: '0', // 未领取利息
  TotalInterest: '0', // 总利息
  YesterdayInterest: '0' // 昨日收益
});

const Amount = ref('');
// const Currency = route.query.Currency as string;
function init() {
  uni.showLoading({ title: t('获取余额中...'), duration: 0 });
  getYbBalance({ Currency: userStore.user.Currency })
    .then((res) => {
      loading.value = false;
      if (res?.data) {
        detailData.value = res.data;
      }
    })
    .finally(() => {
      uni.hideLoading();
    });
}
onMounted(() => {
  init();
});

// 可用余额
const availableMoney = computed(() => {
  let money = '0';
  if (type === 'in') {
    const findItem = userStore.wallet.find((item) => item.Code === userStore.user.Currency);
    if (findItem) {
      const num = Number(findItem?.Balance) - Number(findItem?.Dmc);
      money = num > 0 ? `${Math.floor(num * 100) / 100}` : '0';
    }
  } else {
    money = detailData.value.Balance;
  }
  return money;
});
// 全部转入
const chooseAll = () => {
  Amount.value = availableMoney.value;
};
const emit = defineEmits(['close']);
// 提交
const handleSubmit = () => {
  if (Number(Amount.value) > Number(availableMoney.value) || Number(Amount.value) === 0) {
    uni.showModal({
      title: t('提示'),
      content: t('金额不足')
    });
    return;
  }
  const fun = type === 'in' ? tranInYb : tranOutYb;
  fun({ Amount: Amount.value, Currency: userStore.user.Currency }).then((res: any) => {
    if (res.status?.Code === 'ES_1000') {
      uni.showToast({ icon: 'none', title: t('操作成功') });
      if (!props.noBack) {
        userStore.apiWallet();
        emit('close');
      } else {
        emit('close');
      }
      Amount.value = '';
    }
  });
};

watch(() => userStore.user.Currency, init);
</script>
<template>
  <div class="viewcontent">
    <div class="boxCard">
      <div class="title">{{ type === 'in' ? $t('转入金额') : $t('转出金额') }}</div>

      <nut-input
        v-model="Amount"
        style="--nut-input-padding: 20rpx; border: 2rpx solid #eaf0fb"
        class="rounded-[20rpx]"
        :placeholder="$t('请输入金额')"
        type="number"
      >
        <template #right>
          <div class="ml-[-12rpx] f-s">
            <umy-currency />
          </div>
        </template>
      </nut-input>
      <div class="line">
        {{ $t(type === 'in' ? '<t=可转入' : '<t=可转出') }} {{ $t('金额') }} {{ availableMoney }}
        <span class="allBtn" @tap="chooseAll">{{ type === 'in' ? $t('全部转入') : $t('全部转出') }}</span>
      </div>
    </div>

    <div class="bottom">
      <nut-button type="primary" block class="!text-[var(--theme-n-color-3,#ffffff)]" :disabled="!Amount" :loading="loading" @tap="handleSubmit">{{
        $t(type === 'in' ? '<t=确认转入' : '<t=确认转出')
      }}</nut-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.viewcontent {
  // background-color: rgb(238, 238, 238);
  // position: relative;
  .boxCard {
    // margin-top: 300rpx;
    padding: 40rpx 28rpx;
    background-color: #fff;
    border-radius: 20rpx;
    .title {
      text-align: center;
      font-size: 36rpx;
      color: var(--theme-color, #0c186c);
      margin-bottom: 32rpx;
    }
    :deep() {
      .van-field {
        border: 2rpx solid rgb(238, 238, 238);
        height: 112rpx;
        .van-field__body {
          height: 72rpx;
        }
      }
    }
    .line {
      margin-top: 32rpx;
      .allBtn {
        font-size: 26rpx;
        color: rgb(61, 130, 245);
        margin-left: 32rpx;
      }
    }
  }
  .bottom {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    padding: 24rpx 40rpx;
    box-sizing: border-box;
    // background-color: #fff;
  }
}
</style>
