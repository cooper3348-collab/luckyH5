<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { t } from '@/i18n';
// import { useRouter, useRoute } from 'vue-router';
import { useUser } from '@/store';
// import { closeToast, showDialog, showToast } from 'vant';
import { tdGetBalance, tranBackThirdGame, tranInThirdGame } from '@/api/third';
// import WalletInfoBar from '@/components/User/WalletInfoBar.vue';
import { goBack } from '@/utils/route';

const userStore = useUser();
const props = defineProps<{
  type: string;
  PlatformCode?: string;
  noBack?: true;
}>();

// const type = (route.query.type || props.type) as string;

const loading = ref(false);
const mUser = useUser();
const detailData = ref({
  Balance: '0'
});

const Amount = ref('');
// const Currency = route.query.Currency as string;
function init() {
  uni.showLoading({ title: t('获取余额中...'), duration: 0 });
  tdGetBalance({ Currency: userStore.user.Currency, PlatformCode: `${props.PlatformCode || ''}` })
    .then((res) => {
      if (res.data) {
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
  if (props.type === 'in') {
    const findItem = userStore.wallet.find((item) => item.Code === userStore.user.Currency);
    if (findItem) {
      const num = Number(findItem?.Balance);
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
const loadingSub = ref(false);
// 提交
const handleSubmit = () => {
  if (Number(Amount.value) > Number(availableMoney.value) || Number(Amount.value) === 0) {
    uni.showModal({
      title: t('提示'),
      content: t('金额不足')
    });
    return;
  }

  loading.value = true;
  const fun = props.type === 'in' ? tranInThirdGame : tranBackThirdGame;
  fun({ Currency: userStore.user.Currency, Amount: Amount.value, PlatformCode: `${props.PlatformCode || ''}` })
    .then((res: any) => {
      if (res.status?.Code === 'ES_1000') {
        uni.showToast({ title: t('操作成功'), icon: 'none' });
        mUser.apiWallet();
        if (!props.noBack) {
          // router.back();
          goBack();
        } else {
          emit('close');
        }
      }
    })
    .finally(() => (loading.value = false));
};

watch(() => userStore.user.Currency, init);
</script>
<template>
  <div class="viewContent f-col j-s-e pt-[20rpx]">
    <!-- <van-nav-bar :title="type === 'in' ? $t('转入余额') : $t('转出余额')" @tap-left="() => !noBack && router.back()" :border="false">
      <template #left v-if="!noBack">
        <div @tap.stop="() => router.back()" class="fz15 f-row f-a-c w-[160rpx]" style="color: #fff0">
          <van-icon name="arrow-left" />
          {{ $t('返回') }}
        </div>
      </template>
    </van-nav-bar> -->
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
        <!-- <template #extra>
          <wallet-info-bar />
        </template> -->
      </nut-input>
      <div class="line">
        {{ $t(type === 'in' ? '<t=可转入' : '<t=可转出') }} {{ $t('金额') }} {{ availableMoney }}
        <span class="allBtn" @tap="chooseAll">{{ type === 'in' ? $t('全部转入') : $t('全部转出') }}</span>
      </div>
    </div>

    <div class="bottom">
      <nut-button type="primary" block :disabled="!Amount" :loading="loading" @tap="handleSubmit">{{
        $t(type === 'in' ? '<t=确认转入' : '<t=确认转出')
      }}</nut-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.viewContent {
  position: relative;
  padding-bottom: 0rpx;
  .boxCard {
    padding: 40rpx 28rpx;
    background-color: #fff;
    border-radius: 20rpx;
    .title {
      text-align: center;
      font-size: 36rpx;
      color: var(--theme-color, #0c186c);
      margin-bottom: 32rpx;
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
    // border-radius: 40rpx 40rpx 0 0;
    // position: fixed;
    // bottom: 0;
    // left: 0;
    width: 100%;
    padding: 24rpx 40rpx 50rpx;
    box-sizing: border-box;
    // background-color: #fff;
  }
}
</style>
