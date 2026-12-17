<template >
  <view v-for="item in dataList" :key="item.OrderNo" class="cardItem" @tap="goToPage(item)">
    <view class="f-row j-s-e" style="margin-bottom: 3rpx">
      <view>{{ item.StateName }}</view>
      <view class="flex">
        <umy-img lazy :src="imgSrc(item.Currency)" class="icon h-[40rpx] w-[40rpx] mr4" alt="" />
        {{ item.Amount || item.WithdrawAmount }}
      </view>
    </view>
    <view class="cardLine">
      <view class="cardLeft">{{ $t('单号') }}</view>
      <view class="cardRight">{{ item.OrderNo }}</view>
    </view>
    <view class="cardLine">
      <view class="cardLeft">
        {{ category === 2 ? $t('提现方式') : $t('充值方式') }}
      </view>
      <view class="cardRight">{{ item.ChannelName || item.TypName }}</view>
    </view>
    <view class="cardLine">
      <view class="cardLeft">{{ $t('时间') }}</view>
      <view class="cardRight">{{ item.CreatedAt || item.ReviewTime || '--' }}</view>
    </view>
  </view>
  <view v-if="pages > 1">
    <uni-load-more :status="status" />
  </view>
</template>

<script setup lang="ts">
import { imgSrc } from '@/api/axios';
import { getAccountChangeList, getDepositList, getWithdrawList } from '@/api/cash';
import { t } from '@/i18n';
import { formatDateTime } from '@/utils/time';
import { reactive, ref, watch } from 'vue';
import {goRoute} from "@/utils/route";
const props = defineProps<{
  pages:number;
  category:number;
  dataList:any[]
}>();
const status = ref('more');
function goToPage(item: any) {
  if(props.category!=2){
    return
  }
  uni.setStorageSync('tradeDetail', item);
  goRoute({
    url:`/pages/me/menu?name=TransactionDetail&title=`+t('账单详情')
  })
}


</script>

<style lang="scss" scoped>


.cardItem {
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  padding: 24rpx 26rpx;
  background-color: #fff;
  font-size: 26rpx;
  .topLine {
    padding-bottom: 26rpx;
    border-bottom: 2rpx solid rgb(238, 238, 238);
    color: rgb(153, 153, 153);

    .icon {
      width: 36rpx;
      height: 36rpx;
      margin-right: 12rpx;
    }
  }

  .cardLine {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
    line-height: 40rpx;
    margin: 12rpx 0;

    .cardLeft {
      color: rgb(102, 102, 102);
    }
  }

  .cardItem2 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #fff;
    padding: 24rpx 20rpx;
    border-radius: 16rpx;
    border-bottom: 2rpx #eee solid;
    margin-bottom: 20rpx;
    .left {
      line-height: 40rpx;
      font-size: 26rpx;
      color: rgb(153, 153, 153);
    }
    .typeName {
      font-size: 28rpx;
      color: rgb(51, 51, 51);
    }

    .money {
      &.addcolor {
        color: rgb(242, 77, 47);
      }
      &.subcolor {
        color: rgb(61, 162, 6);
      }
      font-size: 40rpx;
    }
  }

  .no-data {
    text-align: center;
    padding: 50rpx;
    color: #999;
    font-size: 28rpx;
  }
}
.empty-content {
  height: 100%;
}
</style>
