<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { t } from '@/i18n';
import { useUser, appDataStore } from '@/store';
import { tdGetBalance, tdGetPlatform, balanceRecycle } from '@/api/third';
import Decimal from "decimal.js";
import { onShow } from "@dcloudio/uni-app";
import { userTransferBalance } from "@/api/coop";
import { canRecharge, hasWithdrawPassword, wdList } from "@/api/user";
import { getWithdrawChannelList } from "@/api/cash";
import { goRoute } from "@/utils/route";
import { imgSrc } from "@/api/axios";
const userStore = useUser();

const loading = ref(false);
const list = ref([]);
const addressList = ref([] as any[]);
const showPlatform = ref(false)
const balance = ref('')
const mess = ref('')
const nameRef = ref();
const showMess = ref(false)
const hasPwd = ref(false)
const messError = ref([] as any)

let topItems = [
  {
    title: t('充值'),
    icon: 'icon_charge',
    routeSuffix: 'replenish',
    show: true,
  },
  {
    title: t('余额提现'),
    icon: 'icon_tixian',
    routeSuffix: 'withdraw',
    show: true,
  },
  {
    title: t('充值补单'),
    icon: 'icon_tixian',
    routeSuffix: 'OrderReplenishment',
    show: true,
  }
];

const clickRecycle = () => {
  balanceRecycle().then((x) => {
    if (x.status.Code == 'ES_1000') {
      userStore.apiWallet();
      uni.showToast({
        title: t('操作成功')
      })
    }
  })
}
const cardChannelMap: Record<number, (channel: number) => boolean> = {
  1: (c) => c === 1,
  2: (c) => c === 8,
  3: (c) => c === 9,
  4: (c) => c === 2,
  5: (c) => c === 10,
  7: (c) => c >= 100,
  6: (c) => c === 6
}

const getMatchedChannel = (cardTyp: number, channelId: number): any => {
  if (channelId == 0) {
    const matchFn = cardChannelMap[cardTyp]
    if (!matchFn) return undefined
    return list.value.find((x: any) => matchFn(x.ChannelTyp))
  } else {
    return list.value.find((x: any) => x.Id == channelId)
  }
}
const getData = () => {
  const CurrencyCode: any = userStore.user.Currency;
  getWithdrawChannelList({
    CurrencyCode,
    ChannelTyp: 0,
    Device: userStore.user.DevOs || 1
  }).then((res: any) => {
    if (!res.data.Rows) return
    list.value = res.data.Rows
    wdList().then((x) => {
      if (x?.status?.Code !== 'ES_1000') return
      addressList.value = []
      addressList.value.push(
        ...(x.data.AddressList || [])
          .map((xx: any) => {
            const channel = getMatchedChannel(7, xx.WithdrawChannelId)
            if (!channel) return null
            return {
              ...xx,
              Image: channel.Image,
              CardTyp: 7,
              ChannelName: channel.ShowName || channel.Name
            }
          })
          .filter(Boolean)
      )
      // CardList（CardTyp=3 → 7）
      addressList.value.push(
        ...(x.data.CardList || [])
          .map((xx: any) => {
            let cardType = xx.CardTyp
            const channel = getMatchedChannel(cardType, xx.WithdrawChannelId)
            if (!channel) return null
            return {
              ...xx,
              Image: channel.Image,
              CardTyp: cardType,
              ChannelName: channel.ShowName || channel.Name
            }
          })
          .filter(Boolean)
      )
      // // DigitList → CardTyp = 3
      addressList.value.push(
        ...(x.data.DigitList || [])
          .map((xx: any) => {
            return {
              ...xx,
              Image: "",
              CardTyp: 6,
            }
          })
          .filter(Boolean)
      )
      console.log(addressList.value)

    })
  })

}
function upClose(bool: boolean) {
  if (bool) {
    userStore.apiUser().then()
  } else {
    uni.showToast({
      icon: 'none',
      title: t('取消设置操作，请先设置真实姓名')
    });
  }
  nameRef.value.close();
}
onShow(() => {
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = res.data.HasWithdrawPass;
    }
  });
  canRecharge().then((x) => {
    if (x?.status?.Code == 'ES_1000') {
      mess.value = x?.data?.mess
      messError.value = x?.data?.errors
    }
  })
  getData()
  appDataStore().getSmsCfg()
  userTransferBalance({ Currency: userStore.user.Currency }).then(res => {
    balance.value = res.data.RechargeBalance
  })
  // list.value.map((x)=>{
  //   getBalance(x.PlatformCode);
  // })
})
const handleRefresh = async () => {
  loading.value = true;
  await userStore.apiWallet();
  loading.value = false;
};

const getImageUrl = (title: string) => {
  return `src/static/electric_purple/${title}.png`;
};
const goNextPage = () => {
  showMess.value = false
  if (messError.value.includes(1)) {
    goRoute({
      url: '/pages/me/menu?name=modifyPhone'
    })
  } else if (messError.value.includes(2)) {
    goRoute("/pages/me/menu?name=modifyName")
  } else if (messError.value.includes(3)) {
    if (hasPwd.value) {
      goRoute({
        url: '/pages/me/menu?name=WithAddress&title=' + t("添加提现账号")
      })
    } else {
      goRoute({
        url: '/pages/me/menu?name=modifyPassword&type=withdraw'
      })
    }
  }
}
const goToPage = (name: string, title: string) => {
  if (name == 'venture') {
    uni.setStorageSync('venture_code', 'agentWallet')
    uni.setStorageSync('venture_title', t('代充钱包'))
    uni.navigateTo({
      url: `/pages/venture/index`
    });
  } else {
    if (name == "replenish" && mess.value != "") {
      showMess.value = true
      return
    }
    uni.navigateTo({
      url: `/pages/me/menu?name=${name}&title=${title}`
    });
  }

};
function depositIcon(type: number) {
  switch (type) {
    case 1:
      return 'static/lottery/card/yhk.png';
    case 2:
      return 'static/lottery/card/huiwang.png';
    case 3:
      return 'static/lottery/card/virtual_coin.png';
    case 4:
      return 'static/lottery/card/ali.png';
    case 5:
      return 'static/lottery/card/phone.svg';

    case 6:
      return 'static/lottery/card/digiccy.png';
    case 7:
      return 'static/lottery/card/virtual_coin.png';

  }
}
const addWithAddress = () => {
  if (appDataStore().needMsg.BindWithdraw && !useUser().user.Phone) {
    uni.showModal({
      title: t('温馨提示'),
      content: t('检测到您还未绑定手机号'),
      showCancel: false,
      confirmText: t('立即绑定'),
      success({ confirm }) {
        if (confirm) {
          uni.navigateTo({
            url: `/pages/me/menu?name=modifyPhone`
          });
        }
      }
    });
  } else if (!hasPwd.value) {
    uni
      .showModal({
        title: '温馨提醒',
        content: t('您需要先设定提现密码，才能提现'),
        confirmText: t('去设定'),
        showCancel: true
      })
      .then(({ confirm }) => {
        if (confirm) {
          goRoute({
            url: '/pages/me/menu?name=modifyPassword&type=withdraw'
          })
        }
      });
  } else if (!userStore.user?.Name?.trim()) {
    uni.showModal({
      title: t('温馨提示'),
      content: t('检测到您还未绑定真实姓名'),
      showCancel: false,
      confirmText: t('立即绑定'),
      success({ confirm }) {
        if (confirm) {
          // 修改名称
          // uni.navigateTo({})
          nameRef.value.open('center');
        }
      }
    });
  } else {
    goToPage('WithAddress', t('添加提现账号'))
  }

}
</script>
<template>
  <view class="bg-[#F4F5FB] f-col f-a-c">
    <view class="top f-col px-[20rpx] bg-[white] w-full">
      <div
        class="topRight top_bg f-col text-[#fff] j-s-e rounded-[16rpx] pt-[30rpx] pb-[24rpx] pl-[34rpx] pr-[53rpx] mt-[50rpx] ">
        <view class="f-row j-s-e">
          <view class="f-row mt-[10rpx]">
            <view
              class="border-1 border-[white] rounded-full w-[36rpx] h-[36rpx] text-center f-row f-a-c mr-[11rpx] mt-[4rpx]">
              {{ userStore.user.Unit }}
            </view>
            <view class="text-wallet-card-label">
              {{ $t('账户总资产') + "(" + userStore.user.Currency + ")" }}
            </view>
          </view>
          <view class="f-row pt-[30rpx] pb-[40rpx] px-[48rpx] wallet_recycle_bg f-a-c mr-[-40rpx]">
            <view class="border-1 border-[white] rounded-full w-[36rpx] h-[36rpx] text-center f-row f-a-c mr-[11rpx]">
              {{ userStore.user.Unit }}
            </view>
            <view class="text-[24rpx]" @tap="clickRecycle">{{ $t('一键取回') }}</view>
          </view>
        </view>
        <view class="f-row j-s-e f-a-c mt-[45rpx]">
          <view class="f-col">
            <view class="text-wallet-card-label">{{ $t('主账户余额') }}</view>
            <view class="fz-18 text-[white] f-row">
              <view>{{ userStore.user.Unit }}</view>
              <view>{{ userStore.getWalletItem().Balance }}</view>
            </view>
          </view>
          <!--          <view class="f-col" v-if="userStore.user.IsCoopAgent">-->
          <!--            <view>{{$t('代充钱包')}}</view>-->
          <!--            <view class="fz-18 text-[white] f-row">-->
          <!--              <view>{{userStore.user.Unit}}</view>-->
          <!--              <view>{{balance }}</view>-->
          <!--            </view>-->
          <!--          </view>-->

        </view>
      </div>
      <!--      <view class="ml-[40rpx] f-row fz-12 text-[#3c3d3e] f-a-c mt-[40rpx]">-->
      <!--        <nut-switch class="w-[36rpx] mr-[24rpx]" v-model="showPlatform"/>-->
      <!--        <view>{{$t('场馆余额明细')}}</view>-->
      <!--      </view>-->
      <view class="f-row mt-[54rpx] j-s-e w-full px-[120rpx] mb-[30rpx]">
        <view class="f-a-c f-col text-[#3c3d3e] fz-12"
          :class="!item.show ? 'opacity-0 pointer-events-none' : 'opacity-100'" v-for="item in topItems"
          :key="item.icon" @tap="goToPage(item.routeSuffix, item.title)">
          <umy-img class="!w-[66rpx]" :src="getImageUrl(item.icon)" alt="" />
          <view class="mt-[16rpx]">{{ item.title }}</view>
        </view>
      </view>
    </view>
    <view class="f-col  mb-[160rpx] mt-[10rpx] w-[100%]">
      <view class="bg-[white] my-[10rpx] py-[20rpx] pl-[40rpx] pr-[50rpx] w-[100%] f-row f-a-c j-s-e"
        v-for="item in addressList">
        <view class="f-row f-a-c fz-12 text-[#404565]">
          <umy-img lazy :src="depositIcon(item.CardTyp)" class="w-[65rpx] h-[65rpx] mr-[13rpx]"
            v-if="item.Image == ''" />
          <umy-img lazy :src="imgSrc(item.Image)" class="w-[65rpx] h-[65rpx] mr-[13rpx]" />
          <view class="f-col" v-if="item.CardTyp == 1">
            <view>{{ item.BankName }}</view>
            <view>{{ item.CardNumber }}</view>
          </view>
          <view class="f-col" v-if="item.CardTyp == 2">
            <view>{{ t('汇旺') }}</view>
            <view>{{ item.CardNumber }}</view>
          </view>
          <view class="f-col" v-if="item.CardTyp == 3">
            <view>{{ t('虚拟币') }}</view>
            <view>{{ item.CardNumber }}</view>
          </view>
          <view class="f-col" v-if="item.CardTyp == 4">
            <view>{{ t('支付宝账号') }}</view>
            <view>{{ item.CardNumber }}</view>
          </view>
          <view class="f-col" v-if="item.CardTyp == 5">
            <view>{{ t('手机号码') }}</view>
            <view>{{ item.CardNumber }}</view>
          </view>
          <view class="f-col" v-if="item.CardTyp == 6">
            <view>{{ item.PlatformCode }}</view>
            <view>{{ item.Address }}</view>
          </view>
          <view class="f-col" v-if="item.CardTyp == 7">
            <view>{{ item.ChannelName }}</view>
            <view>{{ item.Address }}</view>
          </view>
        </view>
        <view class="text-[26rpx]">
          {{ item.RealName }}
        </view>
      </view>
    </view>
    <view class="f-col p-f bottom-[0] bg-[#F4F5FB] left-[0] right-[0]">
      <view
        class="f-row bg-[white] add-withdraw-btn border-1 rounded-[44rpx] my-[17px] mx-[auto] px-[38rpx] h-[78rpx] f-a-c text-[30rpx]"
        @tap="addWithAddress">{{ "+" + $t('添加提现账号') }}</view>
    </view>
  </view>
  <uni-popup mask-click is-mask-click ref="nameRef">
    <umy-upname typ="Name" @close="upClose" showClose />
  </uni-popup>
  <nut-popup v-model:visible="showMess" @close="showMess = false" pop-class="w-[426rpx] !p-[0]">
    <view class="f-col  bg-[white]  f-a-c rounded-[20rpx]">
      <view class="bg-[var(--theme-color)] w-[214rpx] h-[8rpx] mx-[auto]" />
      <text class=" fz-14 text-[#323232] p-[20rpx]">{{ mess }}</text>
      <view class="f-row fz-16  w-[100%]">
        <view class="flex-1 text-[#606060] text-center bg-[#eef0f8] pt-[20rpx] pb-[20rpx] rounded-[0_0_0_20rpx]"
          @tap.stop="showMess = false">
          {{ $t('取消') }}</view>
        <view
          class="flex-1 text-[white] text-center bg-[var(--theme-color)] pt-[20rpx] pb-[20rpx]  rounded-[0_0_20rpx_0]"
          @tap.stop="goNextPage">
          {{ $t('立即绑定') }}</view>
      </view>
    </view>
  </nut-popup>
</template>

<style lang="scss" scoped>
.top_bg {
  background: url("@/static/electric_purple/wallet_top_bg.png");
  background-size: 100% 100%;
}

.wallet_recycle_bg {
  background: url("@/static/electric_purple/wallet_banlance_reycle.png");
  background-size: 100% 100%;
}

.orange .top_bg {
  background-image: url("@/static/orange/wallet_top_bg.png");
}

.orange .wallet_recycle_bg {
  background-image: url("@/static/orange/wallet_banlance_reycle.png");
}

.add-withdraw-btn {
  border-color: #ac48ff;
  color: #903af6;
}

.orange .add-withdraw-btn {
  border-color: #fc4d00;
  color: #fc5800;
}

.right {
  color: rgba(66, 66, 67, 0.72);
}
</style>
