<template>
  <view class="f-col  pt-[24rpx] bg-[white]">
    <view class="f-row j-s-e fz-15 f-a-c px-[26rpx]  py-[20rpx] w-[100%] ">
      <view class="f-row f-a-c section-title">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
        {{ $t('本月概览') }}
      </view>
    </view>
    <view class="mx-[26rpx] mt-[15rpx] text-[#201f20] py-[40rpx] f-row f-a-c j-s-e bg-[white] shadow rounded-[27rpx] ">
      <view class="f-col f-cc flex-1 ">
        <view class="f-row f-a-c mb-[20rpx]">
          <span class="fz-12  opacity-62 mr-[12rpx] text-[#404565] profit-label">{{ $t('本月净输赢') }}</span>
          <nut-popover v-model:visible="visible" theme="dark" :offset="isApp ? [-15, 0] : [-15, 20]" :custom-class="[
            '!fixed  z-[500] w-[400rpx]',
          ]" location="top">
            <template #reference>
              <umy-img src="@/static/venture/ventrue_tip_icon.png" class="w-[24rpx]" @tap.stop="visible = true" />
            </template>
            <template #content>
              <view class="f-col !text-[white]">
                <text>{{ $t('总输赢-平台费-优惠活动-邀请奖励') }}</text>
                <text>{{ $t('返水-资金费-扶持红利-代理提成') }}</text>
              </view>


            </template>
          </nut-popover>
        </view>
        <b class="fz-16 f-row amount">{{ mUser.user.Unit + (dataHome['NetAmount'] || 0) }}</b>
      </view>
      <view class="f-col f-cc flex-1 text-[#201f20]">
        <view class="f-row f-a-c mb-[20rpx]">
          <span class="fz-12  opacity-62 mr-[12rpx]">{{ $t('本月预估佣金') }}</span>
          <nut-popover v-model:visible="visible1" theme="dark" :offset="isApp ? [-45, 0] : [-10, 20]"
            custom-class="w-[200rpx] !fixed  z-[500]" :location="isApp ? 'top' : 'top'">
            <template #reference>
              <umy-img src="@/static/venture/ventrue_tip_icon.png" class="w-[24rpx]" @tap.stop="visible1 = true" />
            </template>
            <template #content>
              {{ $t('本月总净输赢金额*返佣比例') }}
            </template>
          </nut-popover>
        </view>
        <b class="fz-16 amount">{{ mUser.user.Unit + (dataHome['EstimatedCommossion'] || 0) }}</b>
      </view>
    </view>
    <view class="f-row f-a-c  mt-[34rpx] mx-[auto]">
      <view v-for="value in typItems" :key="value.id" @tap="typ = value.id"
        :class="{ '!text-[#201f20]': value.id == typ }"
        class="f-col f-cc mx-[55rpx] text-[#424653] tab-item  fz-14 font-[500] rounded-[20rpx]">
        <view>
          {{ $t(value.text) }}
        </view>
        <view class="bg-[#8f2cf5] w-[72rpx] h-[6rpx] mt-[14rpx]" :class="value.id != typ ? 'opacity-0' : ''" />
      </view>
    </view>
    <view class="f-row pb-[47rpx] mt-[47rpx] text-[#424653] f-a-c j-auto w-[100%]   bg-[#fff]">
      <view v-for="value in mItems" class="f-col f-cc" :key="value.id">
        <view class="f-row f-a-c h-[20rpx]">
          <span class="fz-12 text-[#404565] member-label">
            {{ $t(value.text) }}
          </span>
          <nut-popover v-if="value.id == 'SubUidCnt' && typ == 0" theme="dark" v-model:visible="visible2"
            :offset="isApp ? [0, 0] : [-15, 20]" custom-class="w-[400rpx] !fixed  z-[500]" location="top">
            <template #reference>
              <umy-img src="@/static/venture/ventrue_tip_icon.png" class="w-[24rpx] ml-[10rpx]"
                :class="value.id == 'SubUidCnt' ? 'opacity-100' : 'opacity-0'" @tap.stop="visible2 = true" />
            </template>
            <template #content>
              {{ $t('总下级人数，其他都为本月数据') }}
            </template>
          </nut-popover>
        </view>
        <b class="fz-12 mt-[24rpx] amount1">{{ dataHome[value.id] || 0 }}</b>
      </view>
    </view>
    <view class="w-[100%] bg-[#F6F7FA] h-[18rpx]" />
    <view class="px-[26rpx] text-[#5d606b] bg-[#fff] ">
      <view class="f-row fz-15 f-a-c px-[0rpx]  py-[20rpx] w-[100%] section-title">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
        {{ $t('财务报表') }}
      </view>
      <view class="f-row f-a-c f-w">
        <view class="f-col w-[50%] border-b-1 border-[#eff0f5] py-[18rpx]" v-for="value in itemT" :key="value.id">
          <view class="f-row f-a-c h-[20rpx]">
            <span class="fz-13 text-[#404565] report-label">{{ $t(value.text) }}</span>
            <nut-popover v-if="value.id == 'NetAmount'" v-model:visible="visible3" theme="dark"
              :offset="isApp ? [10, 10] : [-18, 20]" custom-class="w-[400rpx] !fixed  z-[500] last" location="top">
              <template #reference>
                <umy-img src="@/static/venture/ventrue_tip_icon.png" class="w-[24rpx]" @tap.stop="visible3 = true" />
              </template>
              <template #content>
                {{ $t('投注-中奖-返水-优惠活动-邀请奖励-资金费-平台费-直属提成-代理扶持红利') }}
              </template>
            </nut-popover>
          </view>

          <b class="fz-14 mt-[24rpx] text-[#3f4451]  amount ">{{ mUser.user.Unit + (dataHome[value.id] || 0)
            }}</b>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
defineOptions({ name: 'VentureHome' })
import { coopHome } from '@/api/coop';
import { useUser } from '@/store';
import { onShow } from '@dcloudio/uni-app';
import { computed, ref, watch } from 'vue';
const isApp = ref(true);
// #ifdef H5
isApp.value = false;
// #endif
const typItems = [
  { id: 0, text: '<t=全部' },
  { id: 1, text: '<t=直属' },
  { id: 2, text: '<t=团队' }
];
const visible = ref(false)
const visible1 = ref(false)
const visible2 = ref(false)
const visible3 = ref(false)
const typ = ref(0);
const mItems = [
  { id: 'SubUidCnt', text: '<t=下级成员' },
  { id: 'FirstRcghUidCnt', text: '<t=首存人数' },
  { id: 'MonthRegisterCnt', text: '<t=本月注册' },
  { id: 'MonthActiveCnt', text: '<t=本月活跃' }
];

const itemT = [
  { id: 'RechargeAmount', text: '<t=存款金额（元）' },
  { id: 'WithdrawAmount', text: '<t=提款金额（元）' },
  { id: 'BetAmount', text: '<t=投注流水（元）' },
  { id: 'GrossAmount', text: '<t=总输赢金额（元）' },
  { id: 'DiscountAmount', text: '<t=优惠活动（元）' },
  { id: 'RebateAmount', text: '<t=返水金额（元）' },
  { id: 'PlatformAmount', text: '<t=平台费（元）' },
  { id: 'FundingAmount', text: '<t=资金费（元）' },
  { id: 'HelpAmount', text: '<t=扶持红利（元）' },
  { id: 'BonusAmount', text: '<t=提成金额（元）' },
  { id: 'ExtraHelpAmount', text: '<t=额外扶持红利（元）' },
  { id: 'InviteAmount', text: '<t=邀请奖励（元）' },
  { id: 'NetAmount', text: '<t=总净输赢金额（元）' }
];
const mUser = useUser();
const dataHome = ref<any>({});
function getHome() {
  if (!mUser.isLogin) return
  coopHome({
    Currency: mUser.user.Currency,
    Typ: typ.value
  }).then((x) => {
    console.log(x);
    if (x.status.Code == 'ES_1000') {
      dataHome.value = x.data;
    }
  });
}
onShow(getHome);
watch(() => [mUser.user.Currency, typ.value], getHome);
</script>

<style lang="scss" scoped>
.shadow {
  box-shadow: 0 1rpx 18rpx 0 rgba(59, 61, 66, 0.13);
}

:deep(.nut-popover-content-group) {
  font-size: 20rpx;
  padding: 20rpx;
}

view {
  font-family: "PingFang SC", "Microsoft YaHei", "微软雅黑", Arial, sans-serif !important;
  color: #424653;
}

.amount {
  font-family: "DINPro", "PingFang SC", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
}

.amount1 {
  font-family: "DINPro", "PingFang SC", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
}

:deep(.me_popover .nut-popover-content) {
  transform: translateX(-100%) !important;
}

:deep(.nut-popover-content-group) {
  font-size: 16rpx !important;

}

:deep(.last) {
  .nut-popup {
    width: 500rpx
  }
}

.orange .bg-\[\#8f2cf5\] {
  background-color: #fc5800 !important;
}

.orange .report-label {
  color: #b0b0b0 !important;
}

.orange .member-label {
  color: #848484 !important;
}

.orange .profit-label {
  color: #201f20 !important;
}

.orange .tab-item,
.orange .tab-item view {
  color: #bfaca1 !important;
}

.orange .tab-item.\!text-\[\#201f20\],
.orange .tab-item.\!text-\[\#201f20\] view {
  color: #201f20 !important;
}

.orange .section-title,
.orange .section-title view {
  color: #363636 !important;
}

.orange .amount {
  color: #201f20 !important;
}

.orange .amount1 {
  color: #2b2b2b !important;
}
</style>
