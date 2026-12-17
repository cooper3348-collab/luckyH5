<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useGame, useUser } from '@/store';
import {
  drawUserGiftMoneyOrder,
  drawUserGiftMoneyOrderAutomatic,
  getUserLevelList,
  type IUserLevelData,
  userGiftMneyCfgList,
  userLevelConfig
} from '@/api/user';
import { electricHead } from '@/pages/view/heads'
import UmyImg from "@/components/umy-img.vue";
import { goRoute } from "@/utils/route";
import { t } from '@/i18n';

import dayjs from 'dayjs';
import { imgSrc } from "@/api/axios";
import { isIOSDevice, useDevice } from "@/utils/device";

const userStore = useUser();

const list = ref([] as IUserLevelData[]);
const active = ref('');
const userVip = ref(0);
const EveryTimeTypes = ref([
  {
    typ: 0,
    name: '',
    can: false,
    key: 'RedPacketAmount',
    icon: '@/static/electric_purple/vip_welfare1.png',
    amount: 0,
  },
  {
    typ: 1,
    name: '',
    can: false,
    key: 'HolidayAmount',
    icon: '@/static/electric_purple/vip_privilege0.png',
    amount: 0,
  },
  {
    typ: 2,
    name: '',
    can: false,
    icon: '@/static/electric_purple/vip_privilege0.png',
    amount: 0,
  },
  {
    typ: 3,
    key: 'BirthdayAmount',
    name: '',
    can: false,
    icon: '@/static/electric_purple/vip_welfare0.png',
    amount: 0,
  },
  {
    typ: 4,
    name: '',
    can: false,
    key: 'LevelAmount',
    icon: '@/static/electric_purple/vip_welfare2.png',
    amount: 0,
  }
] as any)
const state = reactive({
  page: 0,
  list: []
});
const showRegister = ref(false)
function setShowRegister() {
  var times = new Date().getTime() - new Date(userStore.user.CreatedAt).getTime()
  showRegister.value = times / 1000 / 24 / 3600 <= 30
}
onMounted(() => {
  setShowRegister()
  getUserGiftMoneyOrderList()
  automatic()
  userStore.apiUser(false).then(() => {
    getUserLevelList().then((res) => {
      if (res.data) {
        list.value = res.data?.Rows?.sort((a: any, b: any) => a.Level - b.Level) || [];
        if (list.value.length > 0) {
          userVip.value = userStore.user?.Level?.Level || 0;
          const index = list.value.findIndex((item) => item.Id === userStore.user?.Level?.Id);
          if (index != -1) {
            active.value = list.value[index].Name || '';
            state.page = index
            selectIndex.value = index
            getLevelData()
          } else {
            active.value = userStore.user?.Level?.Name || '';
          }
          if (index != list.value.length - 1) {
            let tempData = list.value[index + 1];
            const topUp = parseInt(tempData.DepositAmount) - parseInt(list.value[index].DepositAmount);
            const topBetUp = parseInt(tempData.BetAmount) - parseInt(list.value[index].BetAmount);
            upLevelTop.value = parseInt(tempData.DepositAmount) - parseFloat((userStore.user?.TotalTopUp || '0') + '')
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
            percentage1.value = 100 - (100 * upLevelBet.value) / topBetUp
            if (percentage1.value > 100) {
              percentage1.value = 100;
            }
            if (percentage1.value < 0) {
              percentage1.value = 0;
            }
            day.value = tempData.RelegationDays;
            mNextName.value = tempData.Name || userStore.user?.Level?.Name;
            return;
          }
          mNextName.value = 'VIP?';
        }
      }
    });
  });
});
const percentage = ref(0);
const percentage1 = ref(0);
const upLevelTop = ref(0);
const upLevelBet = ref(0);
const selectIndex = ref(0);
const hideVipDetail = ref(true);


const mNextName = ref('');
const day = ref('');
const dat = ref([]);
const gift = ref([]);

const items = ref([] as any)
const getVipImageUrl = (lv: string) => {
  return `/static/electric_purple/vip/vip${lv || 0}.png`;
}
const isIosApp = computed(() => {
  return useDevice().isApp && isIOSDevice()
})
const getLevelData = () => {
  userLevelConfig({
    UserLevelConfigId: list.value[selectIndex.value].Id
  }).then((res) => {
    // 构造表头配置（仅取第一项或可覆盖）console.log(res)
    const target = res?.filter(
      (x: any) => x.GameClass === 'SLOT' && (x.GameCode === 'PG' || x.GameCode === 'OPG')
    )

    const game = useGame()
    const slotGameCodes = game.homeList.find((x: any) => x.Code === 'SLOT')?.Gamelist
      ?.filter((x: any) => x.GameCode !== 'PG' && x.GameCode !== 'OPG')
      ?.map((x: any) => x.GameCode) || []
    const target1 = res?.filter(
      (x: any) => x.GameClass === 'SLOT' && x.GameCode !== 'PG' && x.GameCode !== 'OPG'
    ).sort((a: any, b: any) => {
      const ai = slotGameCodes.indexOf(a.GameCode)
      const bi = slotGameCodes.indexOf(b.GameCode)
      return (ai === -1 ? Infinity : ai) - (bi === -1 ? Infinity : bi)
    })
    const others = res?.filter(
      (x: any) => !(x.GameClass === 'SLOT')
    )
    items.value = [...target, ...target1, ...others]
    hideVipDetail.value = items.value.length == 0;
  })
}

function getEveryTimeTypes(type: number, key: string) {
  const item = EveryTimeTypes.value.find((a: any) => a.typ == type)
  return item ? item[key] : ''
}
function setEveryTimeTypes(type: number, key: string, value: any) {
  EveryTimeTypes.value.forEach((a: any) => {
    if (a.typ == type) {
      a[key] = value
    }
  })
}
const getUserGiftMoneyOrderList = () => {
  userGiftMneyCfgList().then(res => {
    if (res.status.Code == 'ES_1000') {
      gift.value = res.data
    }
  })
}

const setDrawUserGiftMoneyOrder = (typ: number) => {
  drawUserGiftMoneyOrder(typ).then(res => {
    if (res.status.Code == 'ES_1000') {
      uni.showToast({ icon: 'none', title: t(`领取成功！`) })
      setEveryTimeTypes(typ, 'amount', 0)
      // 重新获取数据更新显示状态
      automatic()
    }
  })
}

// 检查是否应该显示某个类型的福利项
const shouldShowWelfareItem = (typ: number) => {
  // 查找dat.value中是否有对应的类型
  const dataItem = dat.value.find((item: any) => item.EveryTimeType === typ)

  // 如果没有找到对应的数据，不显示
  if (!dataItem) {
    return false
  }

  // 如果找到数据，返回true（显示）
  return true
}

// 检查是否应该显示领取按钮 - 修改为只检查ShowButton
const shouldShowReceiveButton = (typ: number) => {
  // 查找dat.value中对应的数据
  const dataItem = dat.value.find((item: any) => item.EveryTimeType === typ)

  // 如果没有找到数据，不显示按钮
  if (!dataItem) {
    return false
  }

  // 根据ShowButton的值决定是否显示按钮
  // 只要ShowButton为false就显示按钮，不管有没有金额
  return dataItem.ShowButton
}

const automatic = () => {
  drawUserGiftMoneyOrderAutomatic().then(res => {
    if (res.status.Code == 'ES_1000') {
      dat.value = res.data || []
      dat.value.map((x) => {
        setEveryTimeTypes(x.EveryTimeType, 'name', x.ShowName)
        setEveryTimeTypes(x.EveryTimeType, 'can', x.IsDraw)
      })

    }
  })
}
watch(() => selectIndex.value, () => {
  EveryTimeTypes.value.forEach((a: any) => {
    setEveryTimeTypes(a.typ, 'amount', gift.value[selectIndex.value][a.key])
  })
})
const displayAccount = computed(() => {
  const acc = userStore.user?.Account || ''
  if (acc.length <= 4) return '*'.repeat(acc.length)

  // 显示前两位 + 星号 + 后两位
  return `${acc.slice(0, 2)}${'*'.repeat(acc.length - 4)}${acc.slice(-2)}`
})
</script>

<template>
  <div class="vipContent">
    <electricHead :title="$t('VIP')" bar-class="!bg-[white]">
      <template #right>
        <view class="fz-12 pr-[4rpx] text-[#54575c]"
          @tap="goRoute({ url: '/pages/me/menu?name=vipDetail&title=' + t('VIP详情') })">{{
            t('VIP详情') }}</view>
      </template>
    </electricHead>
    <view class="top w-full  f-col f-a-c fz-14 mb-[32rpx]">
      <div class="f-col f-a-c f-cc mt-[60rpx]">
        <umy-img :src="imgSrc(userStore.user.Head)" class="w-[120rpx] h-[120rpx] rounded-full"
          :defaultImg="`@/static/lottery/me/head/0.png`" />
      </div>
      <!--      <umy-img class="!w-[120rpx] mt-[60rpx] h-[120rpx] f-row  rounded-[120rpx]" :src="userStore.getUserImg" alt="Avatar" />-->
      <view class="f-row mt-[20rpx] f-a-c f-cc text-[#45494e]">
        <view class="text-[#45494e] mr-[10rpx]">{{ displayAccount }} </view>
        <umy-img class="ml-[10rpx] w-[86rpx]" :src="getVipImageUrl(userStore.user?.Level.Level)" />
      </view>
      <view class="f-row f-a-c fz-11 text-[#45494e] f-cc mt-[41rpx]">
        <view class="f-row f-a-c">
          <view class="w-[22rpx] h-[22rpx] rounded-full bg-[#a034f0]" />
          <view>{{ t('存款') }}</view>
        </view>
        <view class="f-row f-a-c ml-[56rpx]">
          <view class="w-[22rpx] h-[22rpx] rounded-full bg-[#1bc96c]" />
          <view>{{ t('投注') }}</view>
        </view>
      </view>
      <view class="flex items-center fz-12 mt-[20rpx]">
        <view class="text-[#45494e] mr-[10rpx]">{{ userStore.user?.Level?.Name }}</view>
        <view class="f-col">
          <nut-progress :percentage="percentage" :show-text="false" style="width: 500rpx" :show-pivot="false"
            stroke-width="11" />
          <nut-progress :percentage="percentage1" :show-text="false" style="width: 500rpx;margin-top:14rpx"
            :show-pivot="false" stroke-width="11" stroke-color="linear-gradient(90deg,#0ec664,#35cf7d)" />
        </view>
        <view class="text-[#45494e] ml-[10rpx]">{{ mNextName }}</view>
      </view>
      <view class="mt-[20rpx] fz-10 text-[#828fbe] f-row f-a-c">
        {{ t('您已累计完成') }}
        <view class="text-[#9231f5]">{{ userStore.user?.TotalTopUp }}</view>
        {{ t('存款和') }}
        <view class="text-[#9231f5]">{{ userStore.user?.TotalBet }}</view>
        {{ t('流水') }}
      </view>
    </view>
    <nut-swiper :init-page="state.page" :loop="list.length > 0 && userVip < list[list.length - 1]?.Level" @change="
      (number) => {
        selectIndex = number;
        active = list[number].Name;
        getLevelData()
      }" ref="swipe">
      <nut-swiper-item v-for="(item, index) in list" :key="index" :id="`popup-item-${index}`" loop class="f-row f-j-c "
        :class="[index - 1 == selectIndex || (index == selectIndex && index != 0) ? 'ml-[-36rpx]' : '', index == selectIndex - 1 ? 'ml-[36rpx]' : '']"
        height="315rpx">
        <view :class="userVip >= item.Level ? 'vip_level_item_select' : 'vip_level_item'">
          <view class="text-[white] font-[700] fz-14 p-a pt-[8rpx]  ml-[32rpx] text-outline-red">
            {{ userVip >= item.Level ? t('已解锁') : t('未解锁') }}</view>
          <view class="f-row mt-[50rpx]">
            <view class="text-[white] text-outline-red ml-[40rpx] mt-[30rpx] text-vip-badge font-[700]">{{ item.Name }}
            </view>
            <text
              class="text-[white] text-outline-red  ml-[auto] mt-[74rpx]  leading-[56rpx] text-vip-badge font-[700] h-[56rpx]"
              :class="item.Level === 1 ? (isIosApp ? 'mr-[202rpx]' : 'mr-[200rpx]') : item.Level == 4 ? 'mr-[28.6%]' : item.Level < 10 ? 'mr-[28%]' : item.Level == 11 && isIosApp ? 'mr-[27%]' : 'mr-[26.3%]'">{{
                item.Level }}
            </text>
          </view>
          <view class="fz-10 text-[white] f-col ml-[44rpx] mt-[-36rpx]">
            <template v-if="userVip <= item.Level">
              <view class="mt-[10rpx]" v-if="index < list.length - 1">{{ t('您需要 ') + Math.max(
                Number(list[index + 1]?.DepositAmount || 0)
                - Number(userStore.user?.TotalTopUp || 0),
                0
              ) + t('存款和') }}</view>
              <view class="mt-[10rpx]" v-if="index < list.length - 1">{{ Math.max(
                Number(list[index + 1]?.BetAmount || 0)
                - Number(userStore.user?.TotalBet || 0),
                0
              ) + t('流水升级至') + (list[index + 1]?.Name || '') }}</view>
              <view class="mt-[10rpx]">{{ t('保级充值:') + item.RelegationDepositAmount }}</view>
              <view class="mt-[10rpx]">{{ t('保级流水:') + item.RelegationAmount }}</view>
            </template>
            <template v-else>
              <view class="mt-[10rpx]" v-if="index < list.length - 1">{{ t('您需要 ') + 0 + t('存款和') }}</view>
              <view class="mt-[10rpx]" v-if="index < list.length - 1">{{ 0 + t('流水升级至') + (list[index + 1]?.Name || '')
                }}
              </view>
              <view class="mt-[10rpx]">{{ t('保级充值:') + item.RelegationDepositAmount }}</view>
              <view class="mt-[10rpx]">{{ t('保级流水:') + item.RelegationAmount }}</view>
            </template>

          </view>
        </view>
      </nut-swiper-item>
    </nut-swiper>

    <view class="bg-[white] f-col mt-[32rpx] pb-[42rpx]">
      <view class="fz-14 f-row f-a-c f-cc mt-[27rpx]">
        <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
        <view class="text-[#525667] mx-[20rpx]">{{ active + t('特权') }}</view>
        <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
      </view>
      <view class="f-row f-a-c j-s-e mx-[26rpx] mt-[30rpx]">
        <view class="f-row f-a-c flex-1">
          <umy-img :src="getEveryTimeTypes(1, 'icon')" class="w-[80rpx]" />
          <view class="f-col ml-[19rpx]">
            <view class="text-vip-benefit-amount text-[#954ef7]">{{ getEveryTimeTypes(1, 'amount') }}</view>
            <view class="text-vip-benefit-label text-[#413a3c] mt-[10rpx]">{{ t(getEveryTimeTypes(1, 'name')) }}</view>
          </view>
          <view class="ml-[40rpx]" v-if="shouldShowReceiveButton(1)">
            <view v-if="getEveryTimeTypes(1, 'can')" @tap.stop='setDrawUserGiftMoneyOrder(1)'
              class="fz-10 pt-[8rpx] pb-[8rpx] px-[15rpx] py-[15rpx]  rounded-[24rpx] bg-[#954ef7] text-[#fefdff]">
              {{ $t('领取') }}
            </view>
            <view v-else
              class="fz-10 pt-[8rpx] pb-[8rpx] px-[15rpx] py-[15rpx]  rounded-[24rpx] bg-[#bfbfcc] text-[#fefdff]">{{
                $t('领取') }}</view>
            <!-- 当不满足显示条件时，完全不显示按钮 -->
          </view>
        </view>
        <view class="w-[2rpx] h-[45rpx] bg-[#dbe2ed] opacity-50" />
        <view class="f-row f-a-c flex-1 pl-[20rpx]">
          <umy-img src="@/static/electric_purple/vip_privilege2.png" class="w-[80rpx]" />
          <view class="f-col ml-[19rpx]">
            <view class="text-vip-benefit-amount text-[#954ef7]">{{ list[selectIndex]?.DailyWithdrawTimes + t('次') }}
            </view>
            <view class="text-vip-benefit-label text-[#413a3c] mt-[10rpx]">{{ t('日提款次数') }}</view>
          </view>
        </view>
      </view>
      <view class="f-row f-a-c j-s-e mx-[26rpx] mt-[30rpx]">
        <view class="f-row f-a-c flex-1">
          <umy-img src="@/static/electric_purple/vip_privilege1.png" class="w-[80rpx]" />
          <view class="f-col ml-[19rpx]">
            <view class="text-vip-benefit-amount text-[#954ef7]">{{ list[selectIndex]?.DailyWithdrawAmount }}</view>
            <view class="text-vip-benefit-label text-[#413a3c] mt-[10rpx]">{{ t('日提款额度') }}</view>
          </view>
        </view>
      </view>
    </view>
    <view class="bg-[white] f-col mt-[32rpx] pb-[46rpx]">
      <view class="fz-14 f-row f-a-c f-cc mt-[27rpx]">
        <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
        <view class="text-[#525667] mx-[20rpx]">{{ active + t('福利') }}</view>
        <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
      </view>
      <!-- 遍历所有福利类型，但只显示dat.value中存在的类型 -->
      <view v-for="(item, i) in [4, 0, 3, 2].filter(typ => shouldShowWelfareItem(typ))" :key="i"
        class="f-row f-a-c mx-[26rpx] mt-[44rpx]">
        <umy-img :src="getEveryTimeTypes(item, 'icon')" class="w-[80rpx]" />
        <view class="f-col ml-[19rpx]">
          <view class="text-vip-benefit-amount text-[#954ef7]">{{ getEveryTimeTypes(item, 'amount') }}</view>
          <view class="text-vip-benefit-label text-[#413a3c] mt-[10rpx]">
            {{ t(getEveryTimeTypes(item, 'name')) }}
            <span
              v-if="item == 3 && userStore.user && userStore.user.Birthday && dayjs(userStore.user.Birthday).isValid()"
              class="text-[#a7a9b4]">
              {{ "(" + t('您的生日:') + dayjs(userStore.user.Birthday).format('MM月DD日') + ")" }}
            </span>
          </view>
        </view>
        <view class="flex-1"></view>
        <view v-if="shouldShowReceiveButton(item)">
          <!-- 只要ShowButton为false就显示领取按钮 -->
          <view v-if="getEveryTimeTypes(item, 'can')" @tap.stop='setDrawUserGiftMoneyOrder(item)'
            class="text-vip-claim-btn  px-[30rpx] f-row h-[60rpx] content-center f-cc f-a-c rounded-[40rpx] bg-[#954ef7] text-[#fefdff]">
            {{ $t('立即领取') }}
          </view>
          <view v-else
            class="text-vip-claim-btn  px-[30rpx]  f-row h-[60rpx] content-center f-cc f-a-c rounded-[40rpx] bg-[#bfbfcc] text-[#fefdff]">
            {{
              $t('立即领取') }}</view>
          <!-- 当不满足条件时，完全不显示按钮 -->
        </view>
      </view>
    </view>
    <view class="bg-[white] f-col mt-[32rpx] pb-[46rpx]" v-if="!hideVipDetail">
      <view class="fz-14 f-row f-a-c f-cc mt-[27rpx]"
        @tap="goRoute({ url: '/pages/me/menu?name=vipDetail&title=' + t('VIP详情') })">
        <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
        <view class="text-[#525667] mx-[20rpx]">{{ active + t('详情') }}</view>
        <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
      </view>
      <view class="table-box mt-[51rpx] mx-[26rpx]">
        <view v-for="(item, index) in items" :key="index" class="table-item fz-12 text-[#424043] f-cik">
          <view class="text-[#9231f5] pt-[15rpx]">
            {{ (item.Rebate * 100).toFixed(2).toString().replace(/\.0+$|(\.\d*[1-9])0+$/, '$1') + '%' }}
          </view>
          <view class="mt-[15rpx] pb-[15rpx]">{{ item.ShowName }}</view>
        </view>
      </view>
    </view>
  </div>
</template>

<style lang="scss" scoped>
.top {
  background: url("@/static/electric_purple/vip_top.png") no-repeat;
  background-size: 100% auto;
}

.orange .top {
  background-image: url("@/static/orange/vip_top.png");
}

.table-box {
  display: flex;
  flex-wrap: wrap;
}

/* 每个格子 */
.table-item {
  width: calc((100%) / 3);
  border-left: 2rpx solid #eee;
  border-top: 2rpx solid #eee;
  box-sizing: border-box;
  border-right: 2rpx solid #eee;
  border-bottom: 2rpx solid #eee;
  text-align: center;
}

.vip_level_item {
  background: url("@/static/electric_purple/vip_level_lock.png") no-repeat;
  background-size: 100% 100%;
  width: 698rpx;
  height: 315rpx;
}

.vip_level_item_select {
  background: url("@/static/electric_purple/vip_level.png") no-repeat;
  background-size: 100% 100%;
  width: 698rpx;
  height: 315rpx;
}

.orange .vip_level_item {
  background-image: url("@/static/orange/vip_level_lock.png");
}

.orange .vip_level_item_select {
  background-image: url("@/static/orange/vip_level.png");
}

.text-outline-red {
  text-shadow:
    -2rpx -2rpx 0 #A290A9,
    2rpx -2rpx 0 #A290A9,
    -2rpx 2rpx 0 #A290A9,
    2rpx 2rpx 0 #A290A9;
}
.orange .text-\[\#9231f5\] {
  color: #fc5800 !important;
}
.orange .bg-\[\#a034f0\] {
  background-color: #fc5800 !important;
}
.orange .text-\[\#954ef7\] {
  color: #fc5800 !important;
}
.orange .bg-\[\#954ef7\] {
  background-color: #fc5800 !important;
}
.orange .text-\[\#413a3c\] {
  color: #333333 !important;
}
</style>
