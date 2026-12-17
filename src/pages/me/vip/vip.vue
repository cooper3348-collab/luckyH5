<script setup lang="ts">
import { onMounted, ref, watchEffect } from 'vue';
import { useUser } from '@/store';
import { currencyPage, getUserLevelList, type IUserLevelData } from '@/api/user';
import { useConfig } from '@/store';
import { goReplace } from '@/utils/route';

const userStore = useUser();

const list = ref([] as IUserLevelData[]);
const active = ref('');
const currencyLis = ref<OCurrencPage[]>([]);

onMounted(() => {
  userStore.apiUser(false).then(() => {
    getUserLevelList().then((res) => {
      if (res.data) {
        list.value = res.data?.Rows?.sort((a: any, b: any) => a.Level - b.Level) || [];
        if (list.value.length > 0) {
          active.value = userStore.user?.Level?.Name || '';
        }
      }
    });
  });
  currencyPage({ Idx: 1, Size: 500 }).then((x) => {
    try {
      currencyLis.value = x.data?.Rows || [];
      console.log(currencyLis.value);
    } catch (error) {}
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
      upLevelTop.value = parseInt(tempData.DepositAmount) - parseFloat((userStore.user?.TotalTopUp || '0')+'');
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

function btnReplact() {
  uni.reLaunch({ url: '/pages/view/index' });
  mConfig.setNavName('CUSTOMHOME');
}
</script>

<template>
  <!-- <van-nav-bar safe-area-inset-top placeholder fixed :title="$t('VIP特权')" left-arrow @tap-left="() => router.back()" :border="false" /> -->
  <div class="vipContent">
    <div class="head">
      <div class="headName">
        <div class="flex items-center">
          <div class="title">
            <umy-img src="@/static/lottery/me/VIP.png" alt="" />
            <div>{{ userStore.user?.Level?.Name }}</div>
          </div>
          <div class="nickname">{{ userStore.user.Name }}</div>
        </div>
        <div class="flex items-center line">
          <div>{{ userStore.user?.Level?.Name }}</div>
          <nut-progress :percentage="percentage" :show-text="false" style="width: 250rpx" :show-pivot="false" stroke-width="11" />
          <div>{{ mNextName }}</div>
        </div>
      </div>
      <!-- desc -->
      <div class="desc">
        <div class="title">{{ $t('升级还需') + upLevelTop + $t('存款和') + upLevelBet + $t('有效投注') }}</div>
        <div class="content">
          {{ $t('升级提示：当充值和有效投注依系统判定达标，将实时晋级/保级，晋级成功后每') + day + $t('天计算降级') }}
        </div>
        <van-row justify="center" class="twoBtn" gutter="5">
          <nut-col span="12">
            <div class="btn" @tap="goReplace(`/pages/me/menu?name=replenish&title=${$t('充值')}`)">
              {{ $t('立即充值') }}
            </div>
          </nut-col>
          <nut-col span="12">
            <div class="btn" @tap="btnReplact()">
              {{ $t('前往投注') }}
            </div>
          </nut-col>
        </van-row>
      </div>
    </div>

    <div class="comTitle" style="margin: 34rpx 0 20rpx">
      {{ $t('当前福利') }}
    </div>

    <div class="fourCard f-row j-s-e">
      <div class="w-[calc(100%_/_3_-_8rpx)]">
        <div class="cardItem f-col h_100">
          <div class="title textc f-g text-n-2 over">{{ $t('晋级积分') }}</div>
          <div class="box">
            <umy-img src="@/static/lottery/me/vipCircle.png" alt="" />
            <div class="text">{{ userStore.user?.Level?.UplevelReward }}</div>
          </div>
          <div class="desc">{{ userStore.user?.Level?.Name + $t('解锁') }}</div>
        </div>
      </div>
      <!--      <div class="w-[calc(100%_/_4_-_8rpx)]">-->
      <!--        <div class="cardItem f-col h_100">-->
      <!--          <div class="title textc f-g text-n-2 over">{{ $t('每月红包') }}</div>-->
      <!--          <div class="box">-->
      <!--            <img src="@/static/lottery/me/vipCircle.png" alt="" />-->
      <!--            <div class="text"></div>-->
      <!--          </div>-->
      <!--          <div class="desc">{{ $t('暂无') }}</div>-->
      <!--        </div>-->
      <!--      </div>-->
      <div class="w-[calc(100%_/_3_-_8rpx)]">
        <div class="cardItem f-col h_100">
          <div class="title textc f-g text-n-2 over">{{ $t('生日积分') }}</div>
          <div class="box">
            <umy-img src="@/static/lottery/me/vipCircle.png" alt="" />
            <div class="text">{{ userStore.user?.Level?.BirthdayReward }}</div>
          </div>
          <div class="desc">{{ userStore.user?.Level?.Name + $t('解锁') }}</div>
        </div>
      </div>
      <div class="w-[calc(100%_/_3_-_8rpx)]">
        <div class="cardItem f-col h_100">
          <div class="title textc f-g text-n-2 over">{{ $t('专属豪礼') }}</div>
          <div class="box">
            <umy-img src="@/static/lottery/me/vipGift.png" alt="" />
            <div class="text"></div>
          </div>
          <div class="desc">{{ $t('暂无') }}</div>
        </div>
      </div>
    </div>
    <!-- <div class="box1">
      <div class="boxCard">
        <div>
          <div class="title">{{ $t("预测文章") }}</div>
          <div class="desc">{{ $t("专家见解，解锁投注的成功密码！") }}</div>
        </div>
        <div class="roundIcon"><van-icon name="arrow" size="20" /></div>
      </div>
      <div class="imgList">
        <div class="imgItem" v-for="item in list" :key="item.Id">
          <img src="@/static/lottery/me/vipImg.png" alt="" />
          <div class="level">{{ item.Level }}</div>
          <div class="name">{{ item.Name }}</div>
        </div>
      </div>
    </div> -->

    <div class="box2">
      <div class="comTitle">{{ $t('极致尊贵') }} {{ $t('立即解锁') }}</div>
      <nut-tabs class="typeTabs" title-scroll swipeable style="--nut-tabs-titles-background-color: #fff0" v-model="active">
        <nut-tab-pane v-for="item in list" :title="item.Name" :key="item.Id" :pane-key="item.Name">
          <div class="boxLabel">{{ $t('专属福利') }}</div>
          <div class="vipTable">
            <div class="lineTr">
              <div class="lineTd1">{{ $t('晋级积分') }}</div>
              <div class="lineTd2">{{ item.UplevelReward }}</div>
            </div>
            <!--            <div class="lineTr">-->
            <!--              <div class="lineTd1">{{ $t('每月红包') }}</div>-->
            <!--              <div class="lineTd2">X</div>-->
            <!--            </div>-->
            <div class="lineTr">
              <div class="lineTd1">{{ $t('生日积分') }}</div>
              <div class="lineTd2">{{ item.BirthdayReward }}</div>
            </div>
            <div class="lineTr">
              <div class="lineTd1">{{ $t('专属豪礼') }}</div>
              <div class="lineTd2">X</div>
            </div>
          </div>

          <div class="boxLabel">{{ $t('解锁条件') }}</div>
          <div class="vipTable">
            <div class="lineTr">
              <div class="lineTd1">{{ $t('累计存款') }}</div>
              <div class="lineTd2">{{ item.DepositAmount }}</div>
            </div>
            <div class="lineTr">
              <div class="lineTd1">{{ $t('流水要求') }}</div>
              <div class="lineTd2">{{ item.BetAmount }}</div>
            </div>
            <div class="lineTr">
              <div class="lineTd1">{{ $t('保级流水(') + item.RelegationDays + $t('天)') }}</div>
              <div class="lineTd2">{{ item.RelegationDepositAmount }}</div>
            </div>
          </div>

          <div class="boxLabel">{{ $t('积分换算规则') }}</div>
          <div class="vipTable">
            <div class="lineTr" v-for="curr in currencyLis" :key="curr.Id">
              <div class="lineTd1">{{ 1 }} {{ curr.Code }}</div>
              <div class="lineTd2">{{ curr.ScoreRatio }} {{ $t('积分') }}</div>
            </div>
          </div>
        </nut-tab-pane>
      </nut-tabs>
      <div class="comTitle" style="margin: 0 48rpx">{{ $t('VIP规则说明') }}</div>
      <div class="vipDesc">
        <div class="title">{{ $t('晋升标准') }}：</div>
        <div class="longText">
          {{ active }}
          {{
            $t(
              'VIP会员的累计存款及累计流水（投注结算后系统认定有效投注额）达到相应级别的要求，即可晋级相应VIP等级，会员VIP资料统计时间从VIP系统上线当日00:00:00开始统计。'
            )
          }}
        </div>

        <div class="title">{{ $t('晋升顺序') }}：</div>
        <div class="longText">
          {{ $t('VIP等级达到相应的要求可每天晋升一级，但VIP等级不可越级晋升。') }}
        </div>

        <div class="title">{{ $t('保级要求') }}：</div>

        <div class="longText">
          {{
            $t('VIP会员在“VIP等级变更”后，') +
            day +
            $t('天内投注需完成相应等级的流水要求方可继续保级') +
            day +
            $t('天；如果在此期间完成晋升，保级要求重新按照当前等级计算。')
          }}
        </div>

        <div class="title">{{ $t('降级标准') }}：</div>
        <div class="longText">
          {{ $t('如果VIP会员在') + day + $t('天内没有完成相应的保级流水要求，系统会自动降级一个等级，相应的优惠也会随之调整至降级后的等级。') }}
        </div>

        <div class="title">{{ $t('晋级积分') }}：</div>
        <div class="longText">
          {{ $t('升级积分在会员达到该VIP会员级别后系统自动派发，每个级别的升级积分每位VIP会员仅能获得1次（升级积分1倍流水即可提款）。') }}
        </div>

        <!--        <div class="title">{{ $t('每月红包') }}：</div>-->
        <!--        <div class="longText">-->
        <!--          {{ $t('VIP会员在上个月有过至少1次的成功存款，即可在每月1号获得上个月相应等级的每月红包彩金（每月红包彩金1倍流水即可提款）。') }}-->
        <!--        </div>-->

        <div class="title">{{ $t('生日积分') }}：</div>
        <div class="longText">
          {{
            $t(
              'VIP会员在注册90天内过生日，今年将不能领取生日积分。另注册时间大于90天的会员需在生日当天的“VIP中心”页面进行自助领取，每年可领取一次（生日彩金1倍流水即可提款）。'
            )
          }}
        </div>

        <div class="longText">{{ company() }}{{ $t('保留对活动的修改，停止及最终解释权。') }}</div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .vipContent {
    background-color: #31343b;
    .head {
      background-color: #232323;
      &Name {
        .line {
          background-color: #31343b !important;
          border-radius: 180rpx !important;
          color: #b9a37a;
          :deep(.van-progress__portion) {
            --van-progress-color: #b9a37a;
          }
        }
        .items-center {
          .title {
            background-color: #b9a37a;
          }
        }
        .nickname {
          color: #b9a37a;
        }
      }
      .desc {
        .title {
          color: #fff;
        }
        .content {
          color: #fff9;
        }
        .twoBtn {
          .btn {
            background-color: #31343b;
            scale: 0.8;
            color: #b9a37a;
          }
        }
      }
    }
    .comTitle {
      color: #fff;
    }
    .cardItem {
      background-color: #232323 !important;
      .title {
        color: #b9a37a !important;
      }
    }
    .box2 {
      background-color: #232323 !important;
      .boxLabel {
        color: #fff;
      }
      .vipTable {
        .lineTr {
          color: #ecd09c;
        }
      }
      .vipDesc {
        color: #fffa;
      }
    }
  }
}
.dark_green {
  .vipContent {
    background-color: #31343b;
    .head {
      background-color: #232323;
      &Name {
        .line {
          background-color: #31343b !important;
          border-radius: 180rpx !important;
          color: #c9fc01;
          :deep(.van-progress__portion) {
            --van-progress-color: #c9fc01;
          }
        }
        .items-center {
          .title {
            background-color: #c9fc01;
          }
        }
        .nickname {
          color: #c9fc01;
        }
      }
      .desc {
        .title {
          color: #fff;
        }
        .content {
          color: #fff9;
        }
        .twoBtn {
          .btn {
            background-color: #31343b;
            scale: 0.8;
            color: #c9fc01;
          }
        }
      }
    }
    .comTitle {
      color: #fff;
    }
    .cardItem {
      background-color: #232323 !important;
      .title {
        color: #c9fc01 !important;
      }
    }
    .box2 {
      background-color: #232323 !important;
      .boxLabel {
        color: #fff;
      }
      .vipTable {
        .lineTr {
          color: #a4fc01;
        }
      }
      .vipDesc {
        color: #fffa;
      }
    }
  }
}
.vipContent {
  min-height: 100vh;
  background-color: rgb(238, 238, 238);
  padding: 24rpx 20rpx;

  .head {
    background-color: #fff;

    .headName {
      display: flex;
      padding: 20rpx;
      align-items: center;
      justify-content: space-between;
      color: var(--theme-color, #0c186c);
      border-bottom: 2rpx solid rgb(238, 238, 238);

      .title {
        background-color: var(--theme-color, #0c186c);
        border-radius: 20rpx;
        width: 100rpx;
        height: 100rpx;
        text-align: center;
        color: #fff;
        font-size: 24rpx;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        margin-right: 12rpx;

        img {
          width: 40rpx;
          height: 40rpx;
        }
      }

      .line {
        height: 80rpx;
        background-color: #fff;
        box-shadow: 0 4rpx 12rpx rgba(106, 106, 106, 0.25);
        padding: 0 20rpx;
        border-radius: 200rpx 0 0 200rpx;

        div {
          margin-right: 8rpx;

          :last-child {
            margin-right: 0;
          }
        }
      }
    }

    .desc {
      padding: 30rpx 20rpx;

      .title {
        color: rgb(51, 51, 51);
      }

      .content {
        font-size: 24rpx;
        color: rgb(102, 102, 102);
        line-height: 44rpx;
      }

      .twoBtn {
        display: flex;
        justify-content: space-between;

        .btn {
          box-shadow: 0 4rpx 12rpx rgba(106, 106, 106, 0.25);
          height: 88rpx;
          line-height: 88rpx;
          font-size: 32rpx;
          color: var(--theme-color, #0c186c);
          text-align: center;
          border-radius: 8rpx;
        }
      }
    }
  }

  .comTitle {
    font-size: 32rpx;
    color: rgb(51, 51, 51);
    line-height: 44rpx;
    font-weight: bold;
  }

  .box1 {
    background-color: #fff;
    padding: 20rpx;
    margin: 24rpx 0;
  }
  .boxCard {
    padding: 10rpx 20rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: rgb(239, 245, 252);
    border-radius: 20rpx;
    .title {
      color: #000;
      font-size: 28rpx;
      line-height: 44rpx;
      font-weight: bold;
    }
    .desc {
      font-size: 20rpx;
      line-height: 44rpx;
    }
    .roundIcon {
      background-color: #fff;
      border-radius: 50%;
      width: 64rpx;
      height: 64rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
  .imgList {
    display: flex;
    overflow-x: scroll;
    img {
      width: 92rpx;
      height: auto;
    }
    .imgItem {
      width: 88rpx;
      margin-right: 40rpx;
      position: relative;
    }
    .level {
      position: absolute;
      right: 0;
      top: 44rpx;
      width: 40rpx;
      height: 36rpx;
      line-height: 36rpx;
      font-size: 24rpx;
      font-weight: bold;
      text-align: center;
      border-radius: 50%;
      background-color: rgb(187, 187, 187);
      color: #fff;
    }
    .name {
      margin: 16rpx auto 0;
      line-height: 36rpx;
      height: 36rpx;
      background-color: rgb(221, 221, 221);
      text-align: center;
      border-radius: 200rpx;
      color: #fff;
      font-size: 20rpx;
      width: 88rpx;
    }
  }

  .box2 {
    background-color: #fff;
    margin-top: 24rpx;
    padding: 30rpx 20rpx;
    .boxLabel {
      line-height: 44rpx;
      margin-bottom: 12rpx;
      margin-top: 48rpx;
      font-size: 28rpx;
      font-weight: bold;
    }
    .vipTable {
      .lineTr {
        text-align: center;
        display: flex;
        color: rgb(102, 102, 102);
        font-size: 24rpx;
        border-bottom: 2rpx solid rgb(221, 221, 221);
        .lineTd1 {
          width: 40%;
          line-height: 68rpx;
          border: 2rpx solid rgb(221, 221, 221);
          border-right: none;
          border-bottom: none;
        }
        .lineTd2 {
          width: 60%;
          line-height: 68rpx;
          border: 2rpx solid rgb(221, 221, 221);
          border-bottom: none;
        }
      }
    }
  }

  .fourCard {
    color: #fff;

    .cardItem {
      background-color: #fff;
      padding: 22rpx 24rpx;
      border-radius: 20rpx;

      .title {
        color: rgb(51, 51, 51);
        // line-height: 44rpx;
      }
      .box {
        position: relative;
        img {
          width: 100%;
          height: auto;
        }
        .text {
          position: absolute;
          left: 0;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          text-align: center;
        }
      }
      .desc {
        line-height: 36rpx;
        height: 36rpx;
        background-color: rgb(221, 221, 221);
        border-radius: 12rpx;
        text-align: center;
        font-size: 20rpx;
      }
    }
  }
  .vipDesc {
    line-height: 44rpx;
    font-size: 24rpx;
    color: rgb(102, 102, 102);
    .longText {
      margin-bottom: 48rpx;
    }
  }
}
</style>
