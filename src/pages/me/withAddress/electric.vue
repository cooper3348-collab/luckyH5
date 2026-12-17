<template>
  <div class="bg-[#F4F5FB] h-full">
    <view class="!w-[750rpx] ">
      <view class="mt-[30rpx] ml-[26rpx] mr-[26rpx] bg-[white] rounded-[9rpx] f-a-c f-row px-[26rpx]  h-[99rpx] j-s-e"
        @tap.stop="showPop = true">
        <view class="f-row f-a-c">
          <umy-img lazy :src="imgSrc(selectChannelItem?.Image)" class="w-[60rpx] h-[60rpx]"
            v-if="selectChannelItem?.Image != ''" />
          <umy-img lazy :src="depositIcon(selectChannelItem)" class="w-[60rpx] h-[60rpx]" v-else />
          <text class="fz-14 ml-[10rpx] ">{{ selectChannelItem ? (selectChannelItem.ShowName || selectChannelItem.Name)
            : ''
          }}</text>
        </view>
        <uni-icons type="down" size="38rpx" />
      </view>
    </view>
    <div>
      <bank-card-add v-if="Dom.v == 'BankCardAdd'" :query="Dom.query" @close="goBack" />
      <digital-wallet-add v-if="Dom.v == 'DigitalWalletAdd'" :query="Dom.query" @close="goBack" />
      <virtual-coin-address-add v-if="Dom.v == 'VirtualCoinAddressAdd'" :query="Dom.query" @close="goBack" />
    </div>
    <nut-popup v-model:visible="showPop" @close="showPop = false" position="bottom"
      pop-class="!bg-[#f3f4fa] rounded-[20rpx_20rpx_0_0] w-[750rpx] !p-[0]" :z-index="4002">
      <scroll-view :scroll-y="true" class="h-[60vh] ">
        <view class="bg-[#f3f4fa]  py-[26rpx] px-[26rpx] border-[#e5eaf3] border-b-1 w-[100%] f-row f-a-c j-s-e"
          v-for="item in wCfg" @tap.stop="handleClick(item)">
          <view class="f-row f-a-c">
            <umy-img :src="imgSrc(item.Image)" class="h-[50rpx] w-[50rpx]" v-if="item.Image != ''" />
            <umy-img :src="depositIcon(item)" class="h-[50rpx] w-[50rpx]" v-else />
            <text class="fz-14 ml-[30rpx] text-[#23273d]">{{ item.ShowName || item.Name }}</text>
          </view>
          <umy-img src="/static/electric_purple/address_select.png" class="w-[35rpx]"
            v-if="selectChannelItem?.Id == item.Id" />
        </view>
      </scroll-view>
    </nut-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useUser } from '@/store';
import BankCardAdd from './childe/BankCardAdd.vue';
import DigitalWalletAdd from './childe/DigitalWalletAdd.vue';
import VirtualCoinAddressAdd from './childe/VirtualCoinAddressAdd.vue';
import { t } from '@/i18n';

import { hasWithdrawPassword, marqueeList, withdrawAccountCfg } from "@/api/user";
import { onShow } from "@dcloudio/uni-app";
import { goBack, goRoute } from "@/utils/route";
import UmyImg from "@/components/umy-img.vue";
import { getCashOutChannelList, getWithdrawChannelList, type IWithdrawChannelData } from "@/api/cash";
import { imgSrc } from "@/api/axios";
const Dom = ref<{ v: string; query?: any }>({
  v: '',
  query: {}
});
const selectChannelItem = ref<IWithdrawChannelData>()
const wCfg = ref<IWithdrawChannelData[]>([]);
const nameRef = ref();
const userStore = useUser();
const showPop = ref(false)

function getCardTypeByChannel(channel: number): number | undefined {
  if (channel === 1) return 1
  if (channel === 8) return 4
  if (channel === 2) return 6
  if (channel === 6) return 3
  if (channel === 9) return 5
  if (channel >= 100) return 2
  if (channel === 10) return 7
  return undefined
}
function handleClick(item: IWithdrawChannelData) {
  selectChannelItem.value = item
  showPop.value = false
  const type = getCardTypeByChannel(item.ChannelTyp)
  Dom.value.query = { typ: type, name: item.Name, Currency: item.CurrencyCode, PlatformCode: item.PlatCode, WithdrawChannelId: item.Id };
  switch (type) {
    case 1:
      Dom.value.v = 'BankCardAdd';
      break;
    case 2:
      Dom.value.v = 'VirtualCoinAddressAdd';
      break;
    case 3:
      Dom.value.v = 'DigitalWalletAdd';
      break;
    case 4:
      Dom.value.v = 'BankCardAdd';
      break;
    case 5:
      Dom.value.v = 'BankCardAdd';
      break;
    case 6:
      Dom.value.v = 'BankCardAdd';
      break;
    case 7:
      Dom.value.v = 'BankCardAdd';
      break;
  }
}

function depositIcon(item: IWithdrawChannelData) {
  if (item == undefined) {
    return 'static/lottery/card/yhk.png';
  }
  const type = getCardTypeByChannel(item.ChannelTyp)
  switch (type) {
    case 1:
      return 'static/lottery/card/yhk.png';
    case 2:
      return 'static/lottery/card/virtual_coin.png';
    case 3:
      return 'static/lottery/card/digiccy.png';
    case 4:
      return 'static/lottery/card/huiwang.png';
    case 5:
      return 'static/lottery/card/virtual_coin.png';
    case 6:
      return 'static/lottery/card/ali.png';
    case 7:
      return 'static/lottery/card/phone.svg';
  }
}

const hasPwd = ref(false)
function getPwd() {
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = res.data.HasWithdrawPass;
    }
  });
}
async function init() {
  await userStore.apiWallet();
  getPwd()
  const CurrencyCode: any = userStore.user.Currency;
  getCashOutChannelList({
    CurrencyCode: CurrencyCode,
    ChannelTyp: 6,
    ChannelCode: '',
    Device: (userStore.user.DevOs || 1).toString()
  }).then((res: any) => {
    let temp = []
    if (res.data?.Rows) {
      temp = (res.data.Rows || []);
    }
    getWithdrawChannelList({
      CurrencyCode,
      ChannelTyp: 0,
      Device: userStore.user.DevOs || 1,
    }).then((res: any) => {
      if (!res.data.Rows) return
      temp = temp.map((x) => {
        return {
          ...x,
          ChannelTyp: 6
        }
      })
      wCfg.value = [...(res.data.Rows || []).filter((x) => x.ChannelTyp != 6), ...temp]
      if (wCfg.value.length > 0) {
        handleClick(wCfg.value[0])
      }
    })
  });
}
onMounted(init);
onShow(getPwd)




</script>

<style lang="scss" scoped>
.bxsall {
  border-top: 6rpx #eee8 solid;

  &+.bxsall {
    border-bottom: 2rpx #eee8 solid;
  }
}
</style>
