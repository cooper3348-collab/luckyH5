<template>
  <view class="transaction-detail-page f-col f-a-c w-[100%] bg-[#F2F3F9] fz-14">
     <view class="f-col pt-[50rpx] bg-[white] w-[100%] f-a-c pb-[100rpx]">
        <view class="fz-40 text-[#333232]"> {{ Number(data.Category) == 1 ? `+${Math.abs(data.Amount)}` : `-${Math.abs(data.Amount)}` }}</view>
        <view class="text-[#7c8498] fz-16 mt-[29rpx]">{{data.CreatedAt}}</view>
        <view class="mt-[22rpx] text-[white] bg-[#a134f1] px-[38rpx] rounded-[30rpx] py-[8rpx] fz-12">{{data.ChangeTypeName}}</view>
     </view>
    <view class="bg-[white] mt-[2rpx] f-col w-[100%] fz-13">
      <view class="f-row f-a-c py-[20rpx] px-[26rpx] border-b-1 border-[#F2F3F9]">
        <view class="text-[#7c8498]">{{$t('交易编号:')}}</view>
        <view class="text-[#333232] ml-[20rpx]">{{data.OrderNo}}</view>
      </view>
      <view class="f-row f-a-c py-[20rpx] px-[26rpx]  border-b-1 border-[#F2F3F9]">
        <view class="text-[#7c8498]">{{$t('交易后金额:')}}</view>
        <view class="text-[#333232] ml-[20rpx]">{{Number(data.After).toFixed(2)}}</view>
      </view>
      <view class="f-row f-a-c py-[20rpx] px-[26rpx]">
        <view class="text-[#7c8498] whitespace-nowrap">{{$t('交易详情:')}}</view>
        <view class="text-[#333232] ml-[20rpx]">{{data.Remark}}</view>
      </view>
    </view>

  </view>
</template>

<script setup lang="ts">
import {onMounted,ref} from "vue";
import {useDict} from "@/store";
const mDict = useDict();
const data=uni.getStorageSync('tradeDetail')
const type=ref('')
console.log(data)
onMounted(()=>{
  const list=mDict.option('3avl8App')
  list.forEach((x)=>{
    if(x.Code==data.ChangeType){
      type.value=x.Val
    }
  })
})
</script>

<style lang="scss" scoped>
.orange .bg-\[\#a134f1\] {
  background-color: #fc5800 !important;
}
</style>
