<template>
  <!-- 提现账号 -->
  <div class="f-col mt-[10rpx] main_body bg-[#eee]">
    <div class="f-row f-a-c j-s-e p-[14rpx_18rpx] bxsall bg-[#fff]" @tap.stop="depositClick(deposit)" v-for="deposit in wCfg" :key="deposit.Id">
      <div class="f-a-c f-row">
        <umy-img lazy :src="depositIcon(deposit)" class="w-[60rpx] h-[60rpx]" />
        <b class="fz-15 ml-[10rpx] h-[60rpx] leading-[60rpx]">{{ deposit.Name }}</b>
      </div>
      <span>
        <uni-icons type="right" size="38rpx" />
      </span>
    </div>
    <uni-popup mask-click is-mask-click ref="childListRef">
      <div class="bg-[#eee] h-[var(--layout-view-h)]">
        <bank-card-list v-if="popupData.v == 'bank-card-list'" :query="popupData.query" @close="childListRef.close()" />
        <virtual-coin-address v-if="popupData.v == 'virtual-coin-address'" :query="popupData.query" @close="childListRef.close()" />
        <digital-wallet-list v-if="popupData.v == 'digital-wallet-list'" :query="popupData.query" @close="childListRef.close()" />
      </div>
    </uni-popup>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, ref } from 'vue';
import { withdrawAccountCfg } from '@/api/user';
import { t } from '@/i18n';
import { onShow } from '@dcloudio/uni-app';

import BankCardList from '../withdraw/childe/BankCardList.vue';
import VirtualCoinAddress from '../withdraw/childe/VirtualCoinAddress.vue';
import DigitalWalletList from '../withdraw/childe/DigitalWalletList.vue';

export default defineComponent({
  components: {
    BankCardList,
    VirtualCoinAddress,
    DigitalWalletList
  },
  setup() {
    const wCfg = ref<OWithdrawAccountCfg[]>([]);
    const childListRef = ref();
    const popupData = reactive({
      v: '',
      query: {} as any
    });
    onShow(() => {
      // uni.setNavigationBarTitle({ title: t('提现账户') });
      withdrawAccountCfg().then((x) => {
        wCfg.value = x.data;
      });
    });

    function depositClick(item: OWithdrawAccountCfg) {
      switch (item.Typ) {
        case 1:
          popupData.v = 'bank-card-list';
          popupData.query = { typ: item.Typ, name: item.Name };
          break;
        case 2:
          popupData.v = 'virtual-coin-address';
          popupData.query = { typ: item.Typ, name: item.Name };
          break;
        case 3:
          popupData.v = 'digital-wallet-list';
          popupData.query = { typ: item.Typ, name: item.Name };
          break;
        case 4:
          popupData.v = 'bank-card-list';
          popupData.query = { typ: item.Typ, name: item.Name };
          break;
        case 5:
          popupData.v = 'bank-card-list';
          popupData.query = { typ: item.Typ, name: item.Name };
          break;
        case 6:
          popupData.v = 'bank-card-list';
          popupData.query = { typ: item.Typ, name: item.Name };
          break;
        case 7:
          popupData.v = 'bank-card-list';
          popupData.query = { typ: item.Typ, name: item.Name };
          break;
      }
      childListRef.value.open('bottom');
    }

    function depositIcon(item: OWithdrawAccountCfg) {
      switch (item.Typ) {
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

    return {
      childListRef,
      wCfg,
      popupData,
      depositClick,
      depositIcon
    };
  }
});
</script>

<style lang="scss" scoped>
.bxsall {
  border-top: 6rpx #eee8 solid;
  & + .bxsall {
    border-bottom: 2rpx #eee8 solid;
  }
}
</style>
