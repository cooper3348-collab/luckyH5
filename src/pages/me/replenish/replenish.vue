<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { t } from '@/i18n';
import {
  deposit,
  getPayAccountList,
  getPayChannelList,
  getRechargeChannelList,
  type IPayAccountData,
  type IPayChannelData,
  thirdPlatformDeposit
} from '@/api/cash';
import { useTheme, useUser as useUserStore} from '@/store';
import { imgSrc } from '@/api/axios';
import {pushMess} from "@/api/user";
const showToast = (s: string) => {
  uni.showToast({ icon: 'none', title: s });
};
const copy = (data: string) => {
  uni.setClipboardData({ data, showToast: true });
};
const userStore = useUserStore();
const index = ref(0);
const select = ref(0);
const money = ref('');
const accountList = ref([] as IPayAccountData[]);
const PayAccountId = ref();
const address = ref('');
const detailData = ref({} as IPayChannelData);
const showAccount = ref(false);
const show = ref(false);
const showCoin = ref(false);
const showDialog = ref(false);
const showUrl = ref('');
function popupOverAll() {
  // #ifdef APP-PLUS
  plus.runtime.openURL(showUrl.value);
  // #endif
  // #ifdef H5
  window.open(showUrl.value);
  // #endif
}
const canSubmit = computed(() => {
  return !!money.value;
});
const handleSubmit = () => {
  // 线下的// AccountTyp 1银行卡 2 虚拟币
  if (detailData.value.ChannelClass == 2) {
    if (PayAccountId.value == undefined || PayAccountId.value == '') {
      showToast(t('请选择收款账户'));
      return;
    }
    deposit({
      Amount: `${money.value}`,
      ChannelClass: Number(detailData.value.ChannelClass),
      PayAccountId: PayAccountId.value,
      ThirdPayChannelId: selectItem.value.PayChannelId
    }).then((res) => {
      console.log('res', res);
      if (res?.status?.Code === 'ES_1000') {
        mConfig.getPushMess([1])
        // 1银行卡 2 虚拟币
        address.value = (res?.data || {}).Addr;
      } else {
        showToast(res.status?.Msg || '充值失败');
      }
    });
  } else {
    if (selectItem.value.PlatChannelCode == undefined) {
      showToast(t('请选择收款账户'));
      return;
    }
    thirdPlatformDeposit({
      Amount: `${money.value}`,
      PlatChannelCode: selectItem.value.PlatChannelCode as string,
      PlatCode: selectItem.value.PlatCode,
      ChannelCode: selectItem.value.ChannelCode,
    }).then((res: any) => {
      if (res.data?.PayUrl) {
        showDialog.value = true;
        showUrl.value = res.data?.PayUrl;
      } else {
        showToast(res.status?.Msg || t('获取跳转链接失败'));
      }
    });
    console.log('submit');
  }
};
const limit = computed(() => {
  if (selectItem.value.Id == 0 || detailData.value.MinLimit == undefined) {
    return '';
  }
  return t('限额') + (selectItem.value.MinLimit || detailData.value.MinLimit) + '~' + (selectItem.value.MaxLimit || detailData.value.MaxLimit);
});
const selectItem = computed(() => {
  let findItem = {} as IPayAccountData;
  if (accountList.value.length > 0) {
    findItem =
        accountList.value.find((item: IPayAccountData) => {
          return item.Id == PayAccountId.value;
        }) || ({} as IPayAccountData);
  }
  return findItem;
});
const getDetailData = () => {
  // 线下- 收款银行
  if (listData.value.length <= select.value) {
    return;
  }
  detailData.value = listData.value[select.value];
  if (detailData.value.ChannelClass == 2) {
    getPayAccountList({
      PayChannelCode: detailData.value.ChannelCode,
      PayChannelId: detailData.value.Id,
      Idx: 1,
      Size: 20
    })
        .then((res: any) => {
          console.log(res, 'deta');

          if (res.data) {
            accountList.value = res.data?.Rows || [];
            if (accountList.value.length > 0) {
              PayAccountId.value = accountList.value[0]?.Id;
            }
          } else {
            accountList.value = [];
          }
        })
        .catch((err: any) => {
          console.log(err);
        });
  } else {
    getRechargeChannelList({
      ChannelCode: detailData.value.ChannelCode,
      CurrencyCode: userStore.user.Currency,
      Device: 'mobi'
    }).then((res: any) => {
      if (res.data) {
        accountList.value = res.data?.Rows || [];
        if (accountList.value.length > 0) {
          const item = accountList.value[0];
          PayAccountId.value = item?.Id;
        }
        console.log('accountList', accountList.value);
      } else {
        accountList.value = [];
      }
    });
  }
};

const list = ref([] as IPayChannelData[]);

const getData = () => {
  let moni: any = '3';
  // #ifdef APP
  if (uni.getSystemInfoSync().platform === 'android') {
    moni = '1';
  } else {
    moni = '2';
  }
  // #endif
  getPayChannelList(userStore.user.Currency, moni).then((res: any) => {
    console.log(res);
    if (res?.data?.Rows) {
      list.value = res.data.Rows;
      if (list.value.length == 0) {
        select.value = -1;
      } else {
        if (!hasList.value[0]) {
          index.value = 1;
        }
        select.value = 0;
        getDetailData();
      }
    }
  });
};
const listData = computed(() => {
  return list.value.filter((item) => {
    if (index.value === 0) {
      return item.ChannelClass === 1; // 在线支付
    } else if (index.value === 1) {
      return item.ChannelClass === 2; // 转账支付
    }
    return true;
  });
});
const hasList = computed(() => {
  return [
    list.value.some((item) => item.ChannelClass === 1), // index 0
    list.value.some((item) => item.ChannelClass === 2), // index 1
    list.value.length > 0 // index 2 or all
  ];
});
onMounted(async () => {
  getData();
});
watch(
    () => index.value,
    () => {
      select.value = 0;
      getDetailData();
    }
);
watch(
    () => userStore.user.Currency,
    () => {
      getData();
    }
);
watch(
    () => select.value,
    () => {
      getDetailData();
    }
);
const clickSelect = (account: IPayAccountData) => {
  PayAccountId.value = account.Id;
  showAccount.value = false;
};
const getUrl = (url: string) => {
  return imgSrc(url);
};

const mTheme = useTheme();
</script>
<template>
  <div
      class="cash-out-container over j-s-e f-col bg-[#fff]"
      :class="!mTheme.isElectricFamily ? 'h-[calc(100%-94rpx)]' : 'h-[100%] pb-[80rpx]'"
  >
    <!-- <Head /> -->
    <!-- <nut-nav-bar :title="t('充值')" left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <div class="bg-[#fff] f-row f-cc relative f-s">
      <div
          v-if="hasList[0]"
          :class="['relative px-[4rpx] w-[300rpx] f-row f-cc cursor-pointer h-[80rpx] content-center', index === 0 ? 'theme_box_back' : '_theme-txt2']"
          @tap="index = 0"
      >
        {{ $t('在线支付') }}
      </div>

      <div
          v-if="hasList[1]"
          :class="['relative px-[4rpx] cursor-pointer w-[300rpx] f-row f-cc h-[80rpx] content-center', index === 1 ? 'theme_box_back' : '_theme-txt2']"
          @tap="index = 1"
      >
        {{ $t('转账支付') }}
      </div>
    </div>
    <div class="h-[calc(100%-232rpx)]">
      <scroll-view scroll-y class="h-[100%]">
        <div class="f-col flex-1">
          <div class="mt-[20rpx] bg-[#fff] f-col">
            <div class="mt-[24rpx] fz-14 _theme-txt1 ml-[20rpx]">{{ $t('支付方式') }}</div>
            <div class="item-list" v-if="listData.length > 0">
              <div class="item-content" v-for="(item, dataIndex) in listData" :key="item.Id" @tap="select = dataIndex">
                <div
                    class="item-card pr-[1rpx] f-col f-a-c py-[15rpx]"
                    :class="[select == dataIndex ? (listData.length == 1 ? 'active_single' : 'active') : '']"
                >
                  <div class="sub-title fz-12 _theme-txt1 mt-[40rpx]">{{ item.ShowName || item.Name }}</div>
                  <umy-img :src="getUrl(item.Image)" alt="" class="w-[56rpx] h-[56rpx] mt-[8rpx]" />
                  <div class="p-a imageBg f-row f-a-c pl-[6rpx] pr-[6rpx] fz-10 text-[#fff]" v-if="item?.Reward?.find((x) => x.Typ == 2)">
                    {{ t('赠') }} {{ item?.Reward.find((x) => x.Typ == 2)?.Min + '~' + item?.Reward.find((x) => x.Typ == 2)?.Max }}
                  </div>
                </div>
              </div>
            </div>
            <nut-empty v-else />
          </div>
          <div class="mt-[20rpx] _theme-bg1 p-[10rpx] f-row j-s-e f-a-c bg-[#fff]">
            <div class="w-fit _theme-txt1">{{ $t('充值金额') }}</div>
            <nut-input class="flex-1 ml-[60rpx] fz-14 _theme-txt4" v-model="money" clearable type="digit" :placeholder="limit" />
          </div>
          <div class="mt-[20rpx] _theme-bg1 p-[20rpx] f-row j-s-e bg-[#fff]">
            <div class="_theme-txt1">{{ $t('支付平台') }}</div>
            <div class="f-row f-a-c _theme-txt1" @tap="showAccount = true">
              <img :src="getUrl(detailData.Image)" alt="" class="w-[28rpx] h-[28rpx]" />
              <div class="mx-[20rpx]">{{ selectItem.CurrencyName || selectItem.Name || userStore.user.Currency }}</div>
              <uni-icons type="down" />
            </div>
          </div>

          <div class="mt-[20rpx] _theme-bg1 p-[10rpx_20rpx] f-row j-s-e f-a-c bg-[#fff]" v-if="detailData.ChannelClass == 2">
            <div class="_theme-txt1 w-[px] h-[px]itespace-nowrap shrink-0">{{ selectItem.AccountTyp == 2 ? $t('充币地址') : $t('充值账号') }}</div>
            <div class="f-row ml-[20rpx] f-a-c">
              <span class="num break-all _theme-txt flex-1 fz-14 text-right text-n-1" @tap="copy(selectItem.Account)">
                {{ selectItem.Account }}
              </span>
              <uni-icons type="compose" color="" size="64rpx" style="scale: 0.8" class="copy-icon" @tap="copy(selectItem.Account)" />
            </div>
          </div>
          <div class="f-row fz-14 m-[20rpx]">
            <div class="_theme-txt2">{{ $t('如需帮助，请') }}</div>
            <span class="_theme-txt" @tap="userStore.showService = true">{{ $t('联系客服') }}</span>
          </div>
          <div class="f-col _theme-bg1 bg-[#fff] p-[20rpx_20rpx_60rpx]" v-if="detailData.ChannelClass == 2">
            <div class="m10 _theme-txt1 fz-14">{{ $t('扫码充币') }}</div>
            <div class="code_view ml-auto mr-auto" v-if="selectItem.AccountTyp === 1">
              <umy-img @tap="show = true" :src="imgSrc(selectItem.Qrcode || '')" v-if="selectItem?.Qrcode" class="w-[296rpx]" />
              <umy-qr @tap="show = true" :value="selectItem.Account" v-else size="296rpx" />
            </div>
            <div class="code_view ml-auto mr-auto" v-else>
              <umy-img @tap="showCoin = true" :src="imgSrc(selectItem.Qrcode || '')" v-if="selectItem?.Qrcode" class="w-[296rpx]" />
              <umy-qr @tap="showCoin = true" :value="address" v-else size="296rpx" />
            </div>
          </div>
        </div>
      </scroll-view>
    </div>

    <div class="p-[30rpx] f-s h-[144rpx]">
      <nut-button type="primary" :disabled="!canSubmit" @tap="handleSubmit" block>{{ $t('提交') }}</nut-button>
    </div>
    <nut-dialog
        v-model:visible="showDialog"
        :title="$t('提示')"
        :content="$t('即将跳转到第三方充值平台')"
        :lock-scroll="true"
        :close-on-click-overlay="false"
        :no-cancel-btn="true"
        :ok-text="$t('确定')"
        @ok="
        (e) => {
          popupOverAll();
        }
      "
    />
    <nut-popup v-model:visible="show">
      <div class="qrCode">
        <img :src="imgSrc(selectItem.Qrcode || '')" v-if="selectItem?.Qrcode" class="w-[496rpx]" />
        <umy-qr :value="selectItem.Account" v-else size="496rpx" />
      </div>
    </nut-popup>
    <nut-popup v-model:visible="showCoin">
      <div class="qrCode">
        <img :src="imgSrc(selectItem.Qrcode || '')" v-if="selectItem?.Qrcode" class="w-[496rpx]" />
        <umy-qr :value="address" v-else size="496rpx" />
      </div>
    </nut-popup>
    <nut-popup v-model:visible="showAccount" :z-index="2000" class="rounded-[30rpx_30rpx_0_0]" closeable teleport="body" position="bottom">
      <div class="p-[0rpx] bg-[#fff] text-[#000]">
        <div class="f-col f-a-c w-[100%] p-[20rpx] shadow-[6rpx_0_12rpx_rgba(0,0,0,0.07)]">
          <div class="my-[30rpx]">{{ detailData.ChannelClass == 2 ? $t('请选择收款账户') : $t('请选择平台') }}</div>
          <scroll-view scroll-y class="w-[100%] h-[50vh]" v-if="accountList.length">
            <view
                v-for="account in accountList"
                :key="account.Id"
                @tap="clickSelect(account)"
                :class="{
                'bg-[var(--theme-color)] rounded-[10rpx] _theme-txt3 ':
                 account.Id == PayAccountId
              }"
                class="f-row f-a-c w-[100%] p-[20rpx] border-b-1 border-[#ccc6] last:border-[#0000]"
            >
              <img :src="getUrl(detailData.Image)" alt="" class="w-[28rpx] h-[28rpx]" />
              <div class="text-recharge-account-name f-col pl-[10rpx]">
                <span>
                  {{ detailData.ChannelClass == 2 ? account.ShowName || account.ChainName || account.OrgName || account.CurrencyCode : account.Name }}
                </span>
              </div>
            </view>
          </scroll-view>
          <nut-empty v-else :description="$t('敬请期待')" />
        </div>
      </div>
    </nut-popup>
  </div>
</template>

<style lang="scss" scoped>
.cash-out-container {
  background: #eeeeee;
}

:deep(.nut-nav-bar) {
  background-color: var(--theme-color-n6, #eeeeee);
  color: var(--theme-color-txt, #000);
}
:deep(.nut-popup) {
  --nut-white: var(--theme-color-n3, #ffffff);
}
.item-list {
  display: flex;
  flex-wrap: wrap;
  margin: 10rpx;
  padding: 0;
}

.item-content {
  width: 33%; /* 每行 4 个 */
  padding: 10rpx; /* 去掉内边距 */
  margin: 0; /* 去掉外边距 */
  position: relative;
}
.item-card {
  border: #ddd 1px solid;
  border-radius: 8rpx;
  padding: 10rpx 10rpx 20rpx; /* 去掉内边距 */
  box-sizing: border-box;
  position: relative;
}
.active {
  background-color: var(--theme-opybg-color-1); /* 半透明绿色 */
  z-index: 1;
  border-color: var(--theme-color-1) !important;
}
.active_single {
  background-color: var(--theme-opybg-color-1); /* 半透明绿色 */
  z-index: 1;
  border-color: var(--theme-color-1) !important;
}
.imageBg {
  min-width: 40rpx;
  height: 48rpx;
  position: absolute;
  border-radius: 12rpx 12rpx 0 12rpx;
  background-image: linear-gradient(90deg, rgb(214 81 74), rgb(238 171 94));
  right: -15rpx;
  top: 6rpx;
  &::before {
    bottom: -14rpx;
    right: 0;
    content: '';
    position: absolute;
    width: 14rpx;
    height: 14rpx;
    background-image: linear-gradient(135deg, rgb(214 81 74) 0, rgb(214 81 74) 50%, #fff0 50%);
  }
}
:deep(.nut-cell) {
  padding: unset !important;
  margin-bottom: unset !important;
  background: unset !important;
}
.copy-icon {
  width: 64rpx;
  height: 64rpx;
  margin-left: 16rpx;
  flex-shrink: 0;
}
.theme_box_back {
  position: relative;
  &::before {
    content: '';
    position: absolute;
    width: 100rpx;
    height: 4rpx;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    background-color: #1bc870;
  }
}
</style>
