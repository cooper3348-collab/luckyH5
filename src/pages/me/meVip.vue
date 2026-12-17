<script setup lang="ts">
import { h, onMounted, reactive, ref, watchEffect } from 'vue';
import { useUser } from '@/store';
import { getUserLevelList, type IUserLevelData } from '@/api/user';
import { useConfig } from '@/store';
import UmyImg from "@/components/umy-img.vue";
import { t } from "@/i18n";

const userStore = useUser();
const list = ref([] as IUserLevelData[]);
const state = reactive({
  columns: [
    {
      title: t('等级'),
      align: 'center',
      key: 'Name',
      stylecolumn: 'font-size:20rpx;',
      stylehead: 'font-size:24rpx;font-weight:bolder;border:unset;background:#EDEDF1;white-space: nowrap;'
    },
    {
      align: 'center',
      title: t('流水'),
      stylecolumn: 'font-size:20rpx;',
      stylehead: 'font-size:24rpx;font-weight:bolder;border:unset;background:#EDEDF1;white-space: nowrap;',
      key: 'BetAmount',
    },
    {
      align: 'center',
      title: t('晋级积分'),
      stylecolumn: 'font-size:20rpx;',
      stylehead: 'font-size:24rpx;font-weight:bolder;border:unset;background:#EDEDF1;white-space: nowrap;',
      key: 'UplevelReward'
    },
    {
      align: 'center',
      title: t('生日积分'),
      stylecolumn: 'font-size:20rpx;',
      stylehead: 'font-size:24rpx;font-weight:bolder;border:unset;background:#EDEDF1;white-space: nowrap;',
      key: 'BirthdayReward'
    }
  ],
  data: []
});
onMounted(() => {
  userStore.apiUser(false).then(() => {
    getUserLevelList().then((res) => {
      if (res.data) {
        state.data = (res.data?.Rows?.sort((a: any, b: any) => a.Level - b.Level) || []).map((x) => {
          return {
            ...x,
            Other: 0,
          }
        });
      }
    });
  });
});
const percentage = ref(0);
const upLevelTop = ref(0);
const upLevelBet = ref(0);
const mNextName = ref('');
const day = ref('');
const mConfig = useConfig();
const company = () => {
  let name = mConfig.getSys('SYS_NAME');
  if (!name) {
    name = uni.getStorageSync('name');
  }
  return name;
};

watchEffect(() => {
  if (list.value.length > 0) {
    const index = list.value.findIndex((item) => item.Id === userStore.user?.Level?.Id);
    if (list.value[index + 1] != undefined) {
      let tempData = list.value[index + 1];
      const topUp = parseInt(tempData.DepositAmount) - parseInt(list.value[index].DepositAmount);
      upLevelTop.value = parseInt(tempData.DepositAmount) - parseFloat((userStore.user?.TotalTopUp || '0') + '');
      if (upLevelTop.value < 0) {
        upLevelTop.value = 0;
      }
      let temp = 0;
      if (userStore.user?.TotalBet != undefined) {
        temp = +(userStore.user?.TotalBet || '0');
      }
      let bet = parseInt(tempData.BetAmount || '0') - temp;
      if (bet < 0) {
        bet = 0;
      }
      upLevelBet.value = bet;
      percentage.value = 100 - (100 * upLevelTop.value) / topUp;
      if (percentage.value > 100) {
        percentage.value = 100;
      }
      if (percentage.value < 0) {
        percentage.value = 0;
      }
      day.value = tempData.RelegationDays;
      mNextName.value = tempData.Name || userStore.user?.Level?.Name;
      return;
    }
  }
  mNextName.value = 'VIP?';
});

</script>

<template>
  <!-- <van-nav-bar safe-area-inset-top placeholder fixed :title="$t('VIP特权')" left-arrow @tap-left="() => router.back()" :border="false" /> -->
  <div class="f-col bg-[white]">
    <view class="top w-full min-h-[700rpx] f-col f-a-c fz-14">
      <umy-img class="!w-[120rpx] mt-[60rpx]  f-row  rounded-[120rpx]" :src="userStore.getUserImg" alt="Avatar" />
      <view class="mt-[20rpx] text-[white]">{{ userStore.user.Account }} </view>
      <div
        class="f-col bg-[var(--theme-color,#0c186c)] fz-12 text-[white] mt-[20rpx] w-[100rpx] h-[100rpx] rounded-[12rpx] f-a-c f-cc">
        <umy-img src="@/static/lottery/me/VIP.png" class="w-[40rpx] h-[40rpx]" />
        <div>{{ userStore.user?.Level?.Name }}</div>
      </div>
      <view class="flex items-center fz-10 mt-[20rpx]">
        <view class="text-[#9231f5] mr-[10rpx]">{{ userStore.user?.Level?.Name }}</view>
        <nut-progress :percentage="percentage" :show-text="false" style="width: 500rpx" :show-pivot="false"
          stroke-width="11" />
        <view class="text-[#828fbe] ml-[10rpx]">{{ mNextName }}</view>
      </view>
      <view class="mt-[20rpx] fz-10 text-[#828fbe] f-row f-a-c">
        {{ $t('您已完成') }}
        <view class="text-[#9231f5]">{{ userStore.user?.TotalTopUp }}</view>
        {{ $t('成长值') }}
      </view>
      <view class="now_vip w-[690rpx] min-h-[260rpx] mt-[20rpx] f-col pl-[20rpx] ">
        <view class="text-[#7711CE] fz-14 mt-[5rpx]">{{ $t('当前等级') }}</view>
        <view class="fz-18 text-[white] mt-[10rpx] ml-[20rpx]">{{ userStore.user?.Level?.Name }}</view>
      </view>
    </view>
    <view class="fz-14 f-row f-a-c f-cc mt-[40rpx]">
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
      <view class="text-[#525667] mx-[17rpx]">{{ $t('等级权益') }}</view>
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
    </view>
    <nut-table bordered :columns="state.columns" custom-class="mt-[40rpx] px-[26rpx] mb-[45rpx]" :data="state.data"
      :striped="true">
    </nut-table>
    <view class="w-ful h-[45rpx] bg-[#F6F7FA]" />
    <view class="fz-14 f-row f-a-c f-cc mt-[40rpx]">
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
      <view class="text-[#525667] mx-[20rpx]">{{ $t('规则说明') }}</view>
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
    </view>
    <div class="fz-12 mx-[30rpx] mt-[70rpx]">
      <div class="text-[#242737] font-[700]">{{ $t('1晋升标准') }}：</div>
      <div class="text-[#525667]">
        {{
          $t(
            'VIP晋级按照近90天数据计算会员的累计存款以及累计流水都达到相应等级要求，即实时自动晋级相应的VIP等级。'
          )
        }}
      </div>

      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('2.保级&降级') }}：</div>
      <div class="text-[#525667]">
        {{
          $t('会员在达到某VIP等级后，90天内投注需要完成保级流水要求。如果再次期间完成晋升，保级要求重新按照当前等级计算。如果会员在一个季度（90天计算）内没有完成相应的保级要求流水，系统会自动降级一个等级，相应的返水及其他优惠也会随之调整至降级后的等级。')
        }}
      </div>
      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('3.生日积分') }}：</div>
      <div class="text-[#525667]">
        {{ $t('会员注册日期即为生日积分发放时间，每年可领取一次，需生日当天在VIP页面自助领取，超时未领取视为作废，打码1倍流水可提现。') }}
      </div>
      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('4.VIP返水') }}：</div>
      <div class="text-[#525667]">
        {{ $t('VIP返水优惠发放金额根据会员当天北京时间00：00——23.59之间的有效投注进行计算，当天所有的投注额返水将在注单结算当天结束后24小时内进行发放到会员账户内。') }}
      </div>
      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('5.违规处理') }}：</div>
      <div class="text-[#525667]">
        {{ $t('每一位会员只能持有一个账户享受晋级积分、生日积分、如发现会员套取优惠、官方会进行将账户关闭没收。') }}
      </div>
      <div class="fz-15 text-[#303030] font-[700] mt-[90rpx] mb-[107rpx] text-center">{{ company() }}{{
        $t('保留对活动的修改，停止及最终解释权。') }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.top {
  background: url("@/static/electric_purple/me_vip_bg.png") no-repeat;
  background-size: 100% auto;
}

.now_vip {
  background: url("@/static/electric_purple/me_vip_now_bg.png") no-repeat;
  background-size: 100% 100%;
}

.orange .top {
  background-image: url("@/static/orange/me_vip_bg.png");
}

.orange .now_vip {
  background-image: url("@/static/orange/me_vip_now_bg.png");
}

.vipDesc {
  .title {
    color: #242737
  }

  .dec {
    color: #525667
  }
}
.orange .text-\[\#9231f5\] {
  color: #fc5800 !important;
}
</style>
