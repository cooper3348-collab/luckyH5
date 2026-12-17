<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { t } from '@/i18n';
import {
  currencyRate,
  deposit,
  getDepositList,
  getPayAccountList,
  getPayChannelList,
  getRechargeChannelList,
  type IPayAccountData,
  type IPayChannelData,
  thirdPlatformDeposit
} from '@/api/cash';
import { useConfig, useUser as useUserStore } from '@/store';
import { imgSrc } from '@/api/axios';
import Transaction_item from "@/pages/me/transaction/transaction_item.vue";
import UmyImg from "@/components/umy-img.vue";
import { marqueeList } from "@/api/user";
import { stripHtml } from "@/utils/imgSrcReplace";
import { truncate } from "@/utils/date";

const showToast = (s: string) => {
  uni.showToast({ icon: 'none', title: s });
};
const copy = (data: string) => {
  uni.setClipboardData({ data, showToast: true });
};
const userStore = useUserStore();
const mConfig = useConfig();
const index = ref(0);
const select = ref(0);
const money = ref('');
const accountList = ref([] as IPayAccountData[]);
const quickList = ref([] as any);
const PayAccountId = ref();
const address = ref('');
const detailData = ref({} as IPayChannelData);
const show = ref(false);
const showCoin = ref(false);
const showDialog = ref(false);
const showUrl = ref('');
const rateList = ref([] as any);
const rate = ref(0)
const rateNumber = ref('0')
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
// 线下 USDT 通道：汇率取 currency_list 的 ScoreRatio（1 USDT = ScoreRatio 用户币种）
const usdtCurrency = computed(() => {
  if (index.value != 1 || detailData.value.ChannelClass != 2) return undefined;
  const code = detailData.value.CurrencyCode;
  console.log(code, mConfig.currencyList)
  return mConfig.currencyList.find((x: any) => x.Typ == 2 && x.Code == code && Number(x.ScoreRatio) > 0) as any;
});
const usdtAmount = computed(() => {
  if (!usdtCurrency.value) return '0';
  const amount = parseFloat(money.value || '0') / Number(usdtCurrency.value.ScoreRatio);
  return Number(truncate(amount, Number(usdtCurrency.value.Precision ?? 4))).toString();
});
const handleSubmit = () => {
  // 线下的// AccountTyp 1银行卡 2 虚拟币
  const num = Number(money.value)
  if (getAmountType.value == 3) {
    //必须整数
    if (!Number.isInteger(num)) {
      showToast(t('金额需为整数，请重新输入。'))
      return
    }
  }

  if (getAmountType.value == 4) {
    //必须10倍数
    if (num % 10 !== 0) {
      showToast(t('金额需为10的倍数，请重新输入。'))
      return
    }
  }

  if (getAmountType.value == 5) {
    //必须100倍数
    if (num % 100 !== 0) {
      showToast(t('金额需为100的倍数，请重新输入。'))
      return
    }
  }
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
      if (res?.status?.Code === 'ES_1000') {
        // 1银行卡 2 虚拟币
        // address.value = (res?.data || {}).Addr;
        res.data.ChainName = detailData.value.CurrencyCode
        res.data.CurrencyCode = detailData.value.CurrencyCode
        res.data.Rate = rate.value
        res.data.IsUsdt = !!usdtCurrency.value
        res.data.UserCurrency = userStore.user.Currency
        if (usdtCurrency.value) {
          res.data.Rate = usdtCurrency.value.ScoreRatio
          res.data.Replenish = usdtAmount.value
        } else if (rate.value == 0) {
          res.data.Replenish = money.value
        } else {
          res.data.Replenish = Number((parseFloat(money.value || '0') / rate.value).toFixed(4)).toString()
        }

        res.data.Amount = money.value
        uni.setStorageSync('replenishData', res.data)
        uni.navigateTo({
          url: `/pages/me/menu?name=replenishOffline&title=` + t('充值')
        });
        // showToast( '充值申请已提交，正在审核，请稍候。');
        // money.value=''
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
      ChannelCode: selectItem.value.ChannelCode
    }).then((res: any) => {
      if (res.data?.PayUrl) {
        showDialog.value = true;
        showUrl.value = res.data?.PayUrl;
        money.value = ''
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
  return (selectItem.value.MinLimit || detailData.value.MinLimit) + '~' + (selectItem.value.MaxLimit || detailData.value.MaxLimit);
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
// 仅三方在线通道(third_deposit_channel_list)返回 Remark，线下通道沿用固定文案
const remarkText = computed(() => {
  if (detailData.value.ChannelClass == 2) return '';
  return (selectItem.value.Remark || '').trim();
});
const getDetailData = () => {
  // 线下- 收款银行
  if (listData.value.length <= select.value) {
    return;
  }
  detailData.value = listData.value[select.value];
  if (detailData.value.CurrencyCode != userStore.user.Currency) {
    rate.value = 0
    rateList.value.map((x) => {
      if (x.Currency == detailData.value.CurrencyCode) {
        rate.value = parseFloat(truncate(x.Rate, 3))
        const result =
          Number((parseFloat(money.value || '0') / rate.value).toFixed(4)).toString()
        if (detailData.value.CurrencyCode.toLowerCase().includes('usdt')) {
          rateNumber.value = result + 'USDT'
        } else {
          rateNumber.value = result + detailData.value.CurrencyCode
        }
      }
    })

  } else {
    rate.value = 0
    if (detailData.value.CurrencyCode.toLowerCase().includes('usdt')) {
      rateNumber.value = '0USDT'
    } else {
      rateNumber.value = '0' + detailData.value.CurrencyCode
    }
  }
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
            clickSelect(accountList.value[0])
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
          clickSelect(accountList.value[0])
        }
      } else {
        accountList.value = [];
      }
    });
  }
};
const dataList = ref<any[]>([]);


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
  currencyRate().then((res) => {
    rateList.value = res
    getPayChannelList(userStore.user.Currency, moni).then((res: any) => {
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
  })

  let params: any = {
    Size: 100,
    Idx: 1,
  };
  dataList.value = [];
  getDepositList(params)
    .then((res: any) => {
      if (res.status?.Code === 'ES_1000') {
        dataList.value = res.data?.Rows || [];
      }
    })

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
const mList = ref([] as any)
onMounted(async () => {
  mConfig.apiCurrencyList();
  getData();
  marqueeList({
    Position: 3
  }).then((res) => {
    mList.value = res.data.map((x) => {
      return {
        ...x,
        Content: stripHtml(x.Content)
      }
    })
  })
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
watch(() => money.value, () => {
  if (rate.value != 0) {
    const result =
      Number((parseFloat(money.value || '0') / rate.value).toFixed(4)).toString()
    if (detailData.value.CurrencyCode.toLowerCase().includes('usdt')) {
      rateNumber.value = result + 'USDT'
    } else {
      rateNumber.value = result + detailData.value.CurrencyCode
    }
  }
})
const clickSelect = (account: IPayAccountData) => {
  PayAccountId.value = account.Id;
  quickList.value = []
  if (account.QuickAmount != '' && account.QuickAmount != undefined) {
    quickList.value = account.QuickAmount.split(/[,，]/)
  } else if (listData.value[select.value].QuickAmount != '' && listData.value[select.value].QuickAmount != undefined) {
    quickList.value = listData.value[select.value].QuickAmount.split(/[,，]/)
  }
};
const getAmountType = computed(() => {
  let type = 0
  accountList.value.map((x) => {
    if (x.Id == PayAccountId.value) {
      type = x.AmountType
    }
  })
  return type
});
const getUrl = (url: string) => {
  return imgSrc(url);
};

</script>
<template>
  <div class="over j-s-e f-col bg-[#fff] h-[100%] pb-[80rpx]">
    <view class="py-[20rpx] px-[26rpx]  f-row  bg-[#f4f6fa] f-a-c j-s-e  text-[var(--theme-n-color-4)]">
      <umy-img src="src\static\electric_purple\notice1.png" class="h-[30rpx]" />
      <div class="f-g ml-[10rpx] fz-11 over"
        style="--nut-noticebar-box-padding: 0 0;--nut-noticebar-across-height:50rpx">
        <nut-noticebar direction='across' :speed='50' :standTime='1000' :text="mList.map(x => {
          return x.Content
        }).join('&nbsp&nbsp&nbsp&nbsp')" background="rgba(251, 248, 220, 0)" custom-color="#000"
          :left-icon="false"></nut-noticebar>
      </div>
    </view>
    <view class="bg-[#fff] f-row f-cc relative f-s fz-14 border-b-1 border-[#dfdddd]">
      <div v-if="hasList[0]"
        :class="['relative px-[4rpx] w-[300rpx] f-row f-cc cursor-pointer h-[80rpx] content-center', index === 0 ? 'theme_box_back text-[#9f4cf5]' : 'text-[#656566]2']"
        @tap="index = 0">
        {{ $t('在线充值') }}
      </div>

      <div v-if="hasList[1]"
        :class="['relative px-[4rpx] cursor-pointer w-[300rpx] f-row f-cc h-[80rpx] content-center', index === 1 ? 'theme_box_back text-[#9f4cf5]' : 'text-[#656566]']"
        @tap="index = 1">
        {{ $t('线下充值') }}
      </div>
      <div
        :class="['relative px-[4rpx] cursor-pointer w-[300rpx] f-row f-cc h-[80rpx] content-center', index === 2 ? 'theme_box_back text-[#9f4cf5]' : 'text-[#656566]']"
        @tap="index = 2">
        {{ $t('订单列表') }}
      </div>
    </view>
    <div class="" :class="index == 2 ? 'h-[100%]' : 'h-[calc(100%-92rpx)]'">
      <scroll-view scroll-y class="h-[100%]">
        <div class="f-col flex-1">
          <template v-if="index == 2">
            <view class="bg-[#F4F4F6]">
              <view class="empty-content" v-if="dataList.length == 0">
                <nut-empty />
              </view>
              <transaction_item pages="1" :data-list="dataList" category="0" v-else />
            </view>
          </template>
          <template v-else>
            <div class="f-col  px-[16rpx]">
              <div class="item-list" v-if="listData.length > 0">
                <div class="item-content1" v-for="(item, dataIndex) in listData" :key="item.Id"
                  @tap="select = dataIndex">
                  <div class="border-1 p-r rounded-[8rpx]  pr-[1rpx] f-col f-a-c pb-[11rpx] f-cc f-a-c min-h-[140rpx]"
                    :class="[select == dataIndex ? 'border-[#9f4cf5]' : 'border-[#ddd]']">
                    <view
                      class="p-a left-[-1rpx] top-[-1rpx] bg-[#F3968C] text-[white] fz-8 rounded-[8rpx_0_8rpx_0] px-[5rpx]"
                      v-if="item.IsRecommend">{{ t('推荐') }}</view>
                    <umy-img :src="getUrl(item.Image)" class="h-[46rpx] mt-[18rpx]" />
                    <div class="sub-title fz-12 text-[#404565]  mt-[8rpx]">{{ item.ShowName || item.Name }}</div>
                    <view
                      class="p-a  fz-8 text-[#fff] tip_bg w-[52rpx]  h-[64rpx] p-a top-[-20rpx] right-[0] z-1 f-col f-cc f-a-c text-center pt-[10rpx]"
                      v-if="item?.SubtitleText != ''">
                      {{ item?.SubtitleText }}
                    </view>
                    <umy-img v-if="select == dataIndex" src="@/static/electric_purple/replenish_active_tip.png"
                      class="w-[32rpx] p-a bottom-[0] right-[0]" />
                  </div>
                </div>
              </div>
              <nut-empty v-else />
            </div>
            <view class="bg-[#F4F5FB] h-[33rpx] w-[100%]" />
            <view class="m-[26rpx] text-[#545b6a] text-recharge-section-label">{{ $t('收款账户') }}</view>
            <div class="f-col">
              <div class="item-list mx-[16rpx] mt-[12rpx] mb-[36rpx]" v-if="accountList.length > 0">
                <div class="item-content " v-for="(account, dataIndex) in accountList" :key="account.Id"
                  @tap="clickSelect(account)">
                  <div
                    class="border-1 p-r rounded-[8rpx] min-h-[120rpx] pr-[1rpx] f-col f-a-c pb-[11rpx] f-cc f-a-c p-r text-c"
                    :class="[(account.Id == PayAccountId ? 'border-[#9f4cf5]' : 'border-[#ddd]')]">
                    <div class="sub-title text-recharge-account-name _theme-txt1  mt-[8rpx]"
                      :class="account.Id == PayAccountId ? 'text-[#a85bf6]' : ''"> {{ detailData.ChannelClass == 2 ?
                        account.ShowName || account.OrgName || account.ReceiverName || account.CurrencyCode : account.Name
                      }}</div>
                    <view
                      class="p-a top-[-20rpx] left-[33rpx]  fz-8 text-[#fff] text-[#fff6cd] z-2 bg-[#fe0303] border-[#f8a21b] border-1 rounded-[13rpx] pr-[5rpx] pl-[20rpx] py-[4rpx] "
                      v-if="account?.SubtitleText != '' && account?.SubtitleText != undefined">
                      <umy-img src="@/static/electric_purple/replenish_channel_tip.png"
                        class="p-a left-[-30rpx] top-[-8rpx] w-[47rpx]" />
                      <view>{{ account?.SubtitleText }}</view>
                    </view>
                    <umy-img v-if="account.Id == PayAccountId" src="@/static/electric_purple/replenish_active_tip.png"
                      class="w-[32rpx] p-a bottom-[0] right-[0]" />
                  </div>
                </div>
              </div>
            </div>
            <view class="bg-[#F4F5FB] h-[33rpx] w-[100%]" />
            <view class="f-row j-s-e f-a-c m-[26rpx]">
              <view class=" text-[#545b6a] text-recharge-section-label">{{ $t('充值金额:') }}</view>
              <view class=" fz-11 f-row f-a-c" v-if="usdtCurrency">
                <view>{{ t('汇率:') }}</view>
                <view class="text-[#e81c17]">{{ `1USDT = ${usdtCurrency.ScoreRatio}${userStore.user.Currency}` }}</view>
              </view>
              <view class=" fz-11 f-row f-a-c" v-else-if="rate != 0 && index == 1">
                <view>{{ '≈' }}</view>
                <view class="text-[#e81c17]">{{ rateNumber }}</view>
              </view>
            </view>
            <view class="mx-[26rpx] mb-[32rpx]" v-if="getAmountType != 2">
              <nut-input
                class="flex-1  !fz-15 _theme-txt4 !bg-[#f3f3f6] rounded-[15rpx] !pl-[45rpx] recharge-amount-input"
                v-model="money" clearable type="digit" :placeholder="limit">
                <template #left>
                  <view>{{ userStore.user.Unit }}</view>
                </template>
                <template #right v-if="!usdtCurrency && rate != 0 && index == 1">
                  <view class="bg-[white] rounded-[8rpx] f-row f-a-c fz-11 px-[10rpx] mr-[-30rpx]">
                    <view>{{ t('汇率:') }}</view>
                    <view class="text-[#e81c17]">{{ rate }}</view>
                  </view>
                </template>
              </nut-input>
            </view>
            <view class="mx-[26rpx] mb-[32rpx] f-row f-a-c fz-13 text-[#545b6a]" v-if="usdtCurrency">
              <view>{{ t('需转USDT数量:') }}</view>
              <view class="ml-[12rpx] text-[#e81c17]">{{ usdtAmount }}</view>
              <view class="ml-[6rpx]">USDT</view>
            </view>
            <div class="f-col">
              <div class="item-list mx-[16rpx]  " v-if="quickList.length > 0">
                <div class="item-content" v-for="item in quickList" :key="item" @tap="money = item">
                  <div class="border-1 p-r rounded-[8rpx]   f-col f-a-c  f-cc f-a-c "
                    :class="[item == money ? 'border-[#9f4cf5]' : 'border-[#ddd]']">
                    <view>{{ userStore.user.Unit + item }}</view>
                    <umy-img v-if="item == money" src="@/static/electric_purple/replenish_active_tip.png"
                      class="w-[32rpx] p-a bottom-[0] right-[0]" />
                  </div>
                </div>
              </div>
            </div>
            <div class="p-[30rpx] f-s h-[144rpx]" v-if="index != 2">
              <nut-button type="primary" class="!h-[78rpx]" :disabled="!canSubmit"
                :custom-color="!canSubmit ? '#c8cfe4' : ''" @tap="handleSubmit" block>{{ $t('确认存款') }}</nut-button>
            </div>
            <view class="f-col bg-[#F4F5FB] pt-[70rpx] mt-[77rpx] pb-[140rpx] text-[#c94747] px-[26rpx] fz-11">
              <view>{{ $t('1.充值金额: ') + limit }}</view>
              <view class="mt-[10rpx]">{{ remarkText ? '2.' + remarkText :
                $t('2.请勿自行私下转账或修改金额以及附加码，如私自转账到已失效账户所造成的损失由用户自行承担') }}
              </view>
            </view>
          </template>
        </div>
      </scroll-view>
    </div>
    <nut-dialog v-model:visible="showDialog" :title="$t('提示')" :content="$t('即将跳转到第三方充值平台')" :lock-scroll="true"
      :close-on-click-overlay="false" :no-cancel-btn="true" :ok-text="$t('确定')" @ok="
        (e) => {
          popupOverAll();
        }
      " />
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

:deep(.nut-input__input) {
  font-size: 30rpx !important;
}

:deep(.nut-popup) {
  --nut-white: var(--theme-color-n3, #ffffff);
}

.item-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0;
}

.item-content {
  width: 33%;
  /* 每行 4 个 */
  padding: 10rpx;
  /* 去掉内边距 */
  margin: 0;
  /* 去掉外边距 */
  position: relative;
}

.item-content1 {
  width: 25%;
  /* 每行 4 个 */
  padding: 10rpx;
  /* 去掉内边距 */
  margin: 0;
  /* 去掉外边距 */
  position: relative;
}

.item-card {
  border: #ddd 1px solid;
  border-radius: 8rpx;
  box-sizing: border-box;
  position: relative;
}

.tip_bg {
  z-index: 1;
  background-image: url("@/static/electric_purple/replenish_bg.png");
  background-size: 100% 100%;
}

.orange .recharge-amount-input :deep(.uni-input-placeholder) {
  color: #444548 !important;
}

.orange .recharge-amount-input :deep(.uni-input-input) {
  color: #444548 !important;
}

.orange .tip_bg {
  background-image: url("@/static/orange/replenish_bg.png");
}

.orange .border-\[\#9f4cf5\] {
  border-color: #fc5800 !important;
}

.orange .border-\[\#ddd\] {
  border-color: #ccaa98 !important;
}

.orange .text-\[\#9f4cf5\] {
  color: #ff4e00 !important;
}

.orange .text-\[\#a85bf6\] {
  color: #3b8bff !important;
}

.orange .text-\[\#404565\] {
  color: #91949b !important;
}

.orange .text-\[\#545b6a\] {
  color: #0B1028 !important;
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
    width: 84rpx;
    height: 4rpx;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    background-color: #9f4cf5;
  }
}

.orange .theme_box_back::before {
  background-color: #ff4e00;
}

:deep(.nut-button--normal) {
  font-size: 34rpx !important;
}
</style>
