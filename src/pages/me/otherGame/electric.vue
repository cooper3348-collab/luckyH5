<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { tgAccountPage } from '@/api/cash';

import {balanceRecycle, tdGetBalance, tdGetPlatform, tranBackThirdGame, tranInThirdGame} from '@/api/third';
import { onLoad } from '@dcloudio/uni-app';

const userStore = useUser();
const loading = ref(false);
const showPlatform = ref(false);
const clickLeft = ref(false);
const left = ref(t('主钱包'));
const right = ref('');
const Amount = ref('');
const transferInto = ref(true);
const list = ref<any[]>([]);


const detailData = ref({
  Balance: '0'
});

const getBalance = (PlatformCode: string) => {
  tdGetBalance({ Currency:userStore.user.Currency, PlatformCode }).then((res) => {
    if (res?.data) {
      const findIndex = list.value.findIndex((item: any) => item.PlatformCode === PlatformCode);
      if (findIndex > -1) {
        list.value[findIndex].Balance = res?.data?.Balance;
      }
      if(PlatformCode==right.value){
        detailData.value.Balance= res?.data?.Balance;
      }
    }
  });
};
// 全部转入
const chooseAll = () => {
  Amount.value = availableMoney.value;
};
const getData=()=>{
  tdGetPlatform().then((res) => {
    loading.value = false;
    if (res?.status?.Code === 'ES_1000') {
      list.value = res.data.Data?.[0]?.PlatformCodes?.map((item: string) => ({ PlatformCode: item, Balance: '0' })) || [];
      if (list.value.length > 0) {
        if(right.value==''){
          right.value=list.value[0].PlatformCode
        }
        for (let index = 0; index < list.value.length; index++) {
          getBalance(list.value[index].PlatformCode);
        }
      }
    }
  });
}
const clickRecycle = ()=>{
  balanceRecycle().then((x)=>{
    if(x.status.Code=='ES_1000'){
      userStore.apiWallet();
      uni.showToast({
        title:t('操作成功')
      })
      getData()
    }

  })
}
// 可用余额
const availableMoney = computed(() => {
  let money = '0';
  if (transferInto.value==true) {
    const num = Number(userStore.getWalletItem().Balance);
    money = num > 0 ? `${Math.floor(num * 100) / 100}` : '0';
  } else {
    money = detailData.value.Balance;
  }
  return money;
});
onLoad((option) => {
  getData()
});
const clickPlatform=(value)=>{
  clickLeft.value=value
  showPlatform.value=true
}
const clickPlatformItem=(item)=>{
  showPlatform.value=false
  if(clickLeft.value==true){
    transferInto.value=false
  }else{
    transferInto.value=true
  }
  if(transferInto.value){
    left.value=t('主钱包')
    right.value=item.PlatformCode
  }else{
    right.value=t('主钱包')
    left.value=item.PlatformCode
  }
}
// 提交
const handleSubmit = () => {
  if (Number(Amount.value) > Number(availableMoney.value) || Number(Amount.value) === 0) {
    uni.showModal({
      title: t('提示'),
      content: t('金额不足')
    });
    return;
  }
  const fun = transferInto.value ? tranInThirdGame : tranBackThirdGame;
  fun({ Currency: userStore.user.Currency, Amount: Amount.value, PlatformCode: `${transferInto.value ?(right.value || ''):(left.value || '')}` })
      .then((res: any) => {
        if (res.status?.Code === 'ES_1000') {
          uni.showToast({ title: t('操作成功'), icon: 'none' });
          userStore.apiWallet();
          Amount.value=''
          getBalance(transferInto.value ?(right.value || ''):(left.value || ''))
        }
      })
};


</script>
<template>
  <view class="pb-[42rpx]">
    <view class="bg-[white] px-[90rpx] mt-[35rpx] py-[50rpx] f-col f-a-c">
      <view class="f-row j-s-e f-a-c w-full">
        <view class="f-row f-a-c" @tap.stop="clickPlatform(true)">
          <view class="mr-[24rpx]">{{left}}</view>
          <nut-icon name="triangle-down" custom-color="#444972" size="20"/>
        </view>
        <umy-img class="w-[44rpx] h-[21rpx]" src="@/static/electric_purple/transfer.png"/>
        <view class="f-row f-a-c" @tap.stop="clickPlatform(false)">
          <view class="mr-[24rpx]">{{right}}</view>
          <nut-icon name="triangle-down" custom-color="#444972" size="20"/>
        </view>
      </view>
      <nut-input
          v-model="Amount"
          style="--nut-input-padding: 20rpx; border: 2rpx solid #eaf0fb"
          class="rounded-[20rpx] mt-[76rpx] !bg-[#F4F5FB]"
          :placeholder="$t('请输入金额')"
          input-class="!text-center "
          type="number"
      >
        <template #left>
          <view>{{userStore.user.Unit}}</view>
        </template>
        <template #right>
          <view class="text-[#9944f5] fz-15" @tap="chooseAll">{{ $t('全部') }}</view>
        </template>
      </nut-input>
      <view class="line fz-12 text-[#444d5c] f-row f-a-c mx-[auto] mt-[34rpx]">
        <uni-icons type="info-filled" size="20" style="color:#5771AF !important;" />
       <view class="ml-[12rpx]">
         {{  $t('可转账金额:') }}
       </view>
        <view class="text-[#f83939] ml-[10rpx]">
          {{ availableMoney }}
        </view>
        <view>{{userStore.user.Currency}}</view>
      </view>
      <view class="rounded-[9rpx] text-[white] py-[24rpx] fz-16 border-1 px-[110rpx] mt-[33rpx] mb-[30rpx]" :class="Amount!=''?'bg-[#9331F5] border-[#000]':'bg-[#d3adfb] border-[#9b9b9b] pointer-events-none'" @tap="handleSubmit">{{t('确认')}}</view>
    </view>
    <view class="f-row j-s-e f-a-c mt-[36rpx] bg-[white] px-[62rpx]">
      <view class="f-col mt-[45rpx] fz-11">
        <view class="f-row   f-a-c">
          <umy-img class="w-[26rpx] mr-[12rpx]" src="@/static/electric_purple/balance_detail_wallet_icon.png"/>
          <view>{{$t('主账户余额:')}}</view>
        </view>
        <view class="f-row mt-[24rpx]">
          <view>{{userStore.user.Unit}}</view>
          <view>{{userStore.getWalletItem().Balance }}</view>
        </view>
      </view>
      <view class="f-row py-[25rpx] px-[37rpx] border-1 border-[#f2f4f6] rounded-[15rpx] fz-14 text-[#8c18f5]">
        <view @tap="clickRecycle">{{$t('一键取回')}}</view>
      </view>
    </view>
    <view class="bottom flex flex-wrap bg-[white] text-othergame-item-meta px-[62rpx] pt-[46rpx] pb-[50rpx]" >
      <view
          v-for="(item,index) in list"
          :key="item.PlatformCode"
          class="w-[25%]  f-col justify-center items-center   py-[11rpx] border-[#f5f5f5]"
          :class="[index%4!=3?' border-r-2':'',index+4>=list.length?'':'border-b-2']"
      >
        <view class="text-[#484f60]">{{ item.PlatformCode }}</view>
        <view class="text-[#9699b6] mt-[26rpx]">{{item.Balance==''?t('获取中...'):item.Balance}}</view>
      </view>
    </view>
  </view>
  <nut-popup
      v-model:visible="showPlatform"
      safe-area-inset-bottom
      @close="showPlatform = false"
      position="bottom"
      pop-class="!bg-[white] !max-h-[60vh] !p-[0]"
      round
  >
    <view class="!bg-[white] f-col fz-14">
        <view  class="px-[40rpx] py-[30rpx] border-b-1 border-[#e1e1e1]" v-for="item in list" :key="item.PlatformCode" @tap.stop="clickPlatformItem(item)">{{item.PlatformCode}}</view>
    </view>
  </nut-popup>
</template>

<style lang="scss" scoped>
//:deep(.uni-input-input){
//  text-align: center !important;
//}
.orange .bg-\[\#9331F5\] {
  background-color: #fc5800 !important;
}
.orange .text-\[\#9699b6\] {
  color: #949494 !important;
}
</style>
