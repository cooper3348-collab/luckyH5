<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'rechargeList'
});
</script>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { getRechargeChannelList, type IPayChannelData, getPayAccountList, type IPayAccountData, deposit, thirdPlatformDeposit } from '@/api/cash';
import {useConfig, useUser} from '@/store';
import { t } from '@/i18n';
import { onShow } from '@dcloudio/uni-app';

const accountList = ref([] as IPayAccountData[]);
const option1 = ref([]);
const PayAccountId = ref();
// const mUser = useUser();

const items = ref([100, 200, 500, 800, 1000, 2000]);

const money = ref('');
const detailData = ref({} as IPayChannelData);
const itemClick = (val: any) => {
  money.value = val;
};

const canSubmit = computed(() => {
  return !!money.value;
});

const mUser = useUser();
const props = defineProps<{
  selItem: any;
}>();
const emits = defineEmits(['close', 'suc']);
const handleSubmit = () => {
  // 线下的// AccountTyp 1银行卡 2 虚拟币
  if (detailData.value.ChannelClass == 2) {
    uni.showLoading({
      title: t('正在提交...')
    });
    deposit({
      Amount: `${money.value}`,
      ChannelClass: Number(detailData.value.ChannelClass),
      PayAccountId: PayAccountId.value,
      ThirdPayChannelId: selectItem.value.PayChannelId + ''
    }).then((res) => {
      if (res?.status?.Code === 'ES_1000') {
        // 1银行卡 2 虚拟币
        //     {
        //   name: selectItem.value.AccountTyp === 1 ? 'BankPay' : 'VirtualCoinPay',
        //   query: {
        //     ...selectItem.value,
        //     money: money.value,
        //     ...(res.data?.data || {})
        //   }
        // }
        emits('suc', {
          type: selectItem.value.AccountTyp === 1 ? 'BankPay' : 'VirtualCoinPay',
          ...selectItem.value,
          money: money.value,
          ...(res.data?.data || {})
        });
        uni.showToast({ icon: 'success', title: t('提交成功') });
      } else {
        uni.showToast({ icon: 'fail', title: res.status?.Msg || t('充值失败') });
      }
    });
  } else {
    uni.showLoading({
      title: t('正在提交...')
    });
    thirdPlatformDeposit({
      Amount: `${money.value}`,
      PlatChannelCode: selectItem.value.PlatChannelCode as string,
      PlatCode: selectItem.value.PlatCode,
      ChannelCode: selectItem.value.ChannelCode
    }).then((res: any) => {
      if (res.data?.PayUrl) {
        uni.hideToast();
        uni.showModal({
          title: t('温馨提示'),
          content: t('将跳转到第三方充值平台'),
          showCancel: false,
          success: ({ confirm }) => {
            if (confirm) {
              if (res.data?.PayUrl) {
                // #ifdef H5
                window.open(res.data?.PayUrl);
                // #endif
                // #ifdef APP
                plus.runtime.openURL(res.data.PayUrl);
                // #endif
              }
            }
          }
        });
        uni.hideLoading();
        emits('close');
      } else {
        uni.showToast({ icon: 'none', title: res.status?.Msg || t('获取跳转链接失败') });
      }
    });
  }
};

const getData = () => {
  // 线下- 收款银行
  if (detailData.value.ChannelClass == 2) {
    console.log('--=-=33');
    getPayAccountList({
      PayChannelCode: detailData.value.ChannelCode,
      PayChannelId: detailData.value.Id + '',
      Idx: 1,
      Size: 20
    })
      .then((res: any) => {
        console.log(res.data);
        if (res.data) {
          accountList.value = res.data?.Rows || [];
          option1.value = res.data?.Rows.map((item: IPayAccountData) => ({
            value: item.Id,
            text: item.ShowName || item.ChainName || item.OrgName || item.CurrencyCode
          }));
          if (accountList.value.length > 0) {
            PayAccountId.value = accountList.value[0]?.Id;
          }
        }
      })
      .catch((err: any) => {
        console.log(err);
      });
  } else {
    let Device = '1';
    // #ifdef APP-PLUS||H5
    Device = '3';
    // #endif
    getRechargeChannelList({
      ChannelCode: detailData.value.ChannelCode,
      CurrencyCode: mUser.user.Currency,
      Device
    }).then((res: any) => {
      if (res.data) {
        accountList.value = res.data?.Rows || [];
        option1.value = res.data?.Rows.map((item: any) => ({
          value: item.PlatChannelCode + '_' + item.PlatCode,
          text: item.Name
        }));
        if (accountList.value.length > 0) {
          const item = accountList.value[0];
          PayAccountId.value = item?.PlatChannelCode + '_' + item?.PlatCode;
        }
      }
    });
  }
};

onShow(() => {
  detailData.value = props.selItem as any;
  if (detailData.value.QuickAmount) {
    const { QuickAmount } = detailData.value;
    const str = QuickAmount.indexOf('，') > -1 ? '，' : ',';
    items.value = QuickAmount.split(str).map((item: string) => Number(item));
  }
  if (detailData.value.ChannelCode) {
    getData();
  }
});

const selectItem = computed(() => {
  let findItem = {} as IPayAccountData;
  if (accountList.value.length > 0) {
    findItem =
      accountList.value.find((item: IPayAccountData) => {
        if (detailData.value.ChannelClass == 2) {
          return item.Id == PayAccountId.value;
        }
        return item.PlatChannelCode + '_' + item.PlatCode == PayAccountId.value;
      }) || ({} as IPayAccountData);
  }
  return findItem;
});

function service() {
  uni.navigateTo({
    url: '/pages/service/index'
  });
}
</script>

<template>
  <div class="third-recharge-container h-[var(--view-def-h)*2/3] p-[20rpx_20rpx_60rpx]">
    <div class="f-row w-[100%] f-cc">
      <!-- <div class="w-[50rpx]"></div> -->
      <h4>{{ detailData?.Name || '' }}</h4>
    </div>
    <div class="main">
      <!-- <img class="title-img" :src="TYPE_MAP[route.query.type].icon"
        alt="" /> -->
      <div class="tips-wrap">
        <!-- <img :src="tipsIcon" alt="" /> -->
        <uni-icons type="headphones" size="50rpx" />
        {{ $t('若未能即时到账，请联系') }}
        <span @tap="service">{{ $t('7x24客服') }}</span>
      </div>
      <div class="channel-card">
        <div class="label-title">
          {{ detailData.ChannelClass == 2 ? $t('请选择收款账户') : $t('请选择平台') }}
        </div>
        <uni-data-select v-model="PayAccountId" :localdata="option1"></uni-data-select>
        <input class="money-input my-[16rpx]" type="text" :placeholder="$t('充值金额')" v-model="money" />
        <div class="f-row f-a-c w-[100%] f-w">
          <div
            class="item w-[calc(100%/4-10rpx)] fz-12 p-[14rpx_10rpx] m-[5rpx] text-center bg-[#eee] rounded-[8rpx]"
            @tap="itemClick(item)"
            v-for="item in items"
            :key="item"
          >
            +{{ item }}
          </div>
        </div>
        <div class="inner-tips-wrap">
          <div class="tips-title">{{ $t('温馨提示') }}</div>
          <div>
            <li>
              {{ $t('最低支付金额为') }}:
              {{ selectItem.MinLimit || detailData.MinLimit }}
              ,{{ $t('最高') }}:
              {{ selectItem.MaxLimit || detailData.MaxLimit }}
            </li>
          </div>
        </div>
      </div>
    </div>
    <button type="primary" class="theme-color" block :disabled="!canSubmit" @tap="handleSubmit">{{ $t('提交') }}</button>
    <!-- <BaseDialog
      ref="dialogRef"
      :content="$t('即将跳转到第三方充值平台')"
      :closeOnClickOverlay="false"
      @handle-confirm="popupOverAll"
      :confirmText="$t('确定')"
    /> -->
  </div>
</template>

<style lang="scss" scoped>
.third-recharge-container {
  width: 100%;
  background-color: #eee;

  .main {
    padding: 0 20rpx 40rpx;

    .title-img {
      width: 100rpx;
      height: 100rpx;
      margin: 20rpx auto;
    }

    .tips-wrap {
      display: flex;
      align-items: center;
      color: #333;
      padding: 20rpx 10rpx;
      font-size: 28rpx;

      img {
        width: 36rpx;
        height: 36rpx;
        margin-right: 6rpx;
      }

      span {
        color: rgb(12, 24, 108);
        font-weight: bold;
        margin-left: 6rpx;
      }
    }

    .channel-card {
      padding: 20rpx 28rpx;
      border-radius: 20rpx;
      background-color: #fff;

      .label-title {
        color: #000;
        font-size: 32rpx;
        padding: 10rpx 20rpx 30rpx;
      }

      .money-input {
        height: 68rpx;
        border-radius: 12rpx;
        border: 1px solid #eee;
        width: 100%;
        background: #fff;
        padding: 0 30rpx;
        font-size: 26rpx;
      }

      .money-list {
        .item {
          box-shadow: 0 4rpx 12rpx rgba(106, 106, 106, 0.18);
          width: 210rpx;
          height: 70rpx;
          line-height: 70rpx;
          text-align: center;
          border-radius: 12rpx;
          margin-top: 20rpx;
          color: rgba(51, 51, 51);
          font-weight: bold;
        }
      }

      .inner-tips-wrap {
        margin-top: 20rpx;
        font-size: 24rpx;

        .tips-title {
          color: rgba(51, 51, 51);
          font-weight: bold;
          padding: 6rpx 0;
        }

        li {
          color: rgb(102, 102, 102);
          display: flex;
          align-items: center;

          &::before {
            content: '';
            background: rgb(102, 102, 102);
            margin-right: 12rpx;
            width: 8rpx;
            height: 8rpx;
            border-radius: 50%;
          }
        }
      }
    }
  }

  :deep(.van-dropdown-menu__bar) {
    border-radius: 20rpx !important;
    box-shadow: unset;
    border: 1px solid rgba(238, 238, 238);

    .van-dropdown-menu__title {
      width: 100%;
      padding-left: 30rpx;

      &::after {
        right: 30rpx;
      }
    }
  }

  :deep(.van-dropdown-item) {
    left: 48rpx;
    right: 48rpx;
    transform: translateY(20rpx);

    .van-popup:not(.van-toast) {
      border: 1px solid rgba(238, 238, 238);
      border-radius: 0 0 20rpx 20rpx !important;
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

    .van-button {
      width: 670rpx;
      height: 88rpx !important;
      margin: 0 auto !important;
    }
  }
}
</style>
