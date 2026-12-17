<script setup lang="ts">

import { onMounted, ref } from "vue";
import { t } from '@/i18n';
import { parseTime } from "@/utils/time";
import { useConfig } from "@/store";
import { pushMess } from "@/api/user";

const mConfig = useConfig()
const end = ref(0)
const step = ref(1)
const data = ref({} as any)
const currency = ref('')
onMounted(() => {
  data.value = uni.getStorageSync('replenishData')
  if (data.value.CurrencyCode.toLowerCase().includes('usdt')) {
    currency.value = 'USDT'
  } else {
    currency.value = data.value.CurrencyCode
  }
  const timeoutHour = Number(mConfig.getSys('TIMEOUT_CANCEL_HOUR') || 0)

  end.value = Date.now() + timeoutHour * 60 * 60 * 1000

  console.log(end.value, timeoutHour)

})
function copyItem(text: string) {
  uni.setClipboardData({
    data: text,
    success: () => {
      uni.showToast({
        title: t('复制成功'),
        icon: 'none'
      });
    },
  });
}
function goNext() {
  step.value = 2
  mConfig.getPushMess([1])
  uni.showToast({
    title: t('已收到您的上分请求'),
    icon: 'none'
  });
}

function cancel() {
  uni.navigateBack()
}
</script>
<template>
  <view class="f-col bg-[#fff] ">
    <view class="bg-[#d7ddeb] h-[1rpx] w-[100%]" />
    <view class="f-row fz-12 text-[#aa5bf6] f-a-c mx-[auto] mt-[44rpx] pb-[30rpx]">
      <view class="f-col f-cc">
        <umy-img src="@/static/electric_purple/replenish_step.png" class="w-[41rpx]" />
        <view class="mt-[23rpx]">{{ $t('输入金额') }}</view>
      </view>
      <view class="w-[50rpx] h-[3rpx] bg-[#9334f5] mx-[46rpx]" />
      <view class="f-col f-cc">
        <umy-img src="@/static/electric_purple/replenish_step.png" class="w-[41rpx]" />
        <view class="mt-[23rpx]">{{ $t('前去转账') }}</view>
      </view>
      <view class="w-[50rpx] h-[3rpx] bg-[#9334f5] mx-[46rpx]" />
      <view class="f-col f-cc">
        <umy-img src="@/static/electric_purple/replenish_step1.png" class="w-[41rpx]" />
        <view class="mt-[23rpx]" :class="step == 1 ? 'text-[#8896b6]' : 'text-[#167dff]'">{{ $t('等待到账') }}</view>
      </view>
    </view>
    <view v-if="step == 1" class="f-col">
      <view class="w-[100%] h-[13rpx] bg-[#F0F0F4]" />
      <view class="f-col text-[#6976a5] text-offline-field-label pb-[28rpx] px-[35rpx] pt-[31rpx]">
        <view class="f-row f-a-c">
          <view>{{ $t('订单编号') }}</view>
          <view class="ml-[34rpx] text-[#282727]">{{ data.OrderNo }}</view>
          <umy-img src="@/static/electric_purple/replenish_copy.png" class="w-[24rpx] ml-[28rpx]"
            @tap.stop="copyItem(data.OrderNo)" />
        </view>
        <view class="f-row mt-[20rpx] f-a-c">
          <view>{{ $t('钱包协议') }}</view>
          <view class="ml-[34rpx] text-[#282727]">{{ data.ChainName }}</view>
        </view>
        <view class="f-row mt-[20rpx] f-a-c">
          <view class="">{{ $t('收款地址') }}</view>
          <view class="ml-[34rpx] text-[#282727] max-w-[445rpx] word-break">{{ data.Addr }}</view>
          <umy-img src="@/static/electric_purple/replenish_copy.png" class="w-[24rpx] ml-[28rpx]"
            @tap.stop="copyItem(data.Addr)" />
        </view>
        <view class="f-row mt-[20rpx] f-a-c">
          <view>{{ data.IsUsdt ? $t('充值金额') : $t('存款金额') }}</view>
          <view class="ml-[34rpx] text-[#e03232] f-row f-a-c">
            <view>{{ data.Amount }}</view>
            <view class="text-[#2e2d2d]" v-if="data.IsUsdt">{{ data.UserCurrency }}</view>
          </view>
          <umy-img src="@/static/electric_purple/replenish_copy.png" class="w-[24rpx] ml-[28rpx]"
            @tap.stop="copyItem(data.Amount)" />
        </view>
        <view class="f-row mt-[20rpx] f-a-c" v-if="data.Rate != 0">
          <view>{{ $t('转账汇率') }}</view>
          <view class="ml-[34rpx] text-[#282727]">{{ data.IsUsdt ? `1USDT = ${data.Rate}${data.UserCurrency}` :
            data.Rate }}</view>
        </view>
        <view class="f-row mt-[20rpx] f-a-c">
          <view>{{ $t('转账数量') }}</view>
          <view class="ml-[34rpx] text-[#e03232] f-row f-a-c">
            <view>{{ data.Replenish }}</view>
            <view class="text-[#2e2d2d]">{{ currency }}</view>
          </view>
          <umy-img src="@/static/electric_purple/replenish_copy.png" class="w-[24rpx] ml-[28rpx]"
            @tap.stop="copyItem(data.Replenish)" />
          <view class="p-r">
            <umy-img src="@/static/electric_purple/replenish_tip.png" class="w-[260rpx] ml-[22rpx]" />
            <view class="fz-8 p-a text-[#FFA56D] top-[8rpx] left-[40rpx]">{{ t('请复制此数量转账,否则不到账') }}</view>
          </view>
        </view>
      </view>
      <view class="w-[100%] h-[13rpx] bg-[#F0F0F4]" />
      <view class="px-[35rpx]">
        <view class="f-row mt-[38rpx] f-a-c">
          <view>{{ $t('创建时间') }}</view>
          <view class="ml-[34rpx] text-[#282727]">{{ parseTime(Date()) }}</view>
        </view>
        <view class="f-row mt-[38rpx] f-a-c">
          <view>{{ $t('失效时限') }}</view>
          <nut-countdown class="ml-[34rpx] text-[#e03232]" :end-time="end" format="mm:ss"
            style="--nut-countdown-color:#e03232" @on-end="cancel"></nut-countdown>
        </view>
      </view>
      <view
        class="f-col bg-[#F4F5FB] pt-[40rpx] mt-[32rpx] pb-[140rpx] text-[#7f879c] px-[35rpx] text-offline-disclaimer-body">
        <view class="f-row text-[#242428] text-offline-disclaimer-title mb-[40rpx]">
          <view class="bg-[#b55dee] rounded-[4rpx] w-[9rpx] h-[32rpx]" />
          <view class="ml-[18rpx]">{{ t('转账提示') }}</view>
        </view>
        <view>{{ $t('1.请勿向上述地址协议支付任何非本协议的') + currency + t('的资产否则财产将无法找回； ') }}</view>
        <view class="mt-[15rpx]">{{ $t('2.请向上述地址转入指定数量') + data.Replenish + currency + t('［不包含转账手续费］，否则无法到账；') }}</view>
        <view class="mt-[15rpx]">{{ $t('3.每次存款请重新获取钱包地址，否则造成的一切损失，概不负责；') }}</view>
        <view class="mt-[15rpx]">{{ $t('4.不知道如何存款？请联系右上角在线客服') }}</view>
      </view>
      <view class="f-row p-f w-[100%] bottom-[0] pb-[var(--umy-nav-bottom)]">
        <view class="flex-1  py-[27rpx] bg-[white] text-c text-offline-action-btn text-[#1e1e1e]" @tap="cancel">{{
          t('取消订单') }}</view>
        <view class="flex-1  py-[27rpx] bg-[#9231f5] text-c text-offline-action-btn text-[white]" @tap="goNext">{{
          t('我已转账') }}</view>
      </view>
    </view>
    <view v-if="step == 2" class="f-col f-cc pb-[47rpx]">
      <umy-img src="@/static/electric_purple/replenish_su.png" class="w-[158rpx] mx-[auto] mt-[61rpx]" />
      <view class="text-[#272727] fz-13 mt-[26rpx]">{{ $t('已收到您上分请求') }}</view>
      <view class="text-[#78879c] fz-12 mt-[23rpx]">{{ $t('长按保存二维码至相册') }}</view>
      <view class="text-[#78879c] fz-12 mt-[5rpx]">{{ $t('付款5分钟后如未到账，请及时联系客服处理') }}</view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.orange .text-\[\#aa5bf6\] {
  color: #fc5800 !important;
}

.orange .bg-\[\#9334f5\] {
  background-color: #fc5800 !important;
}

.orange .bg-\[\#9231f5\] {
  background-color: #fc5800 !important;
}

.orange .text-\[\#6976a5\] {
  color: #281E1A !important;
}

.orange .text-\[\#242428\] {
  color: #0B1028 !important;
}
</style>
