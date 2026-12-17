<script setup lang="ts">
import { computed, onMounted, reactive, ref, watchEffect } from 'vue';
import { useConfig, useGame, useUser } from '@/store';
import {
  drawUserGiftMoneyOrderAutomatic,
  getUserLevelList,
  userGiftMneyCfgList,
  userGiftMoneyOrderList,
  userLevelConfig
} from '@/api/user';
import UmyImg from "@/components/umy-img.vue";
import { t } from "@/i18n";
import { isIOSDevice, useDevice } from "@/utils/device";

const userStore = useUser();
const userVip = ref(0);
const mIndex = ref(0)
const mId = ref(0)
const EveryTimeTypes = ref([
  {
    typ: 0,
    name: '',
    key: 'RedPacketAmount',
    icon: '@/static/electric_purple/vip_welfare1.png',
    amount: 0,
  },
  {
    typ: 1,
    name: '',
    key: 'HolidayAmount',
    icon: '@/static/electric_purple/vip_privilege0.png',
    amount: 0,
  },
  {
    typ: 2,
    name: '',
    icon: '@/static/electric_purple/vip_privilege0.png',
    amount: 0,
  },
  {
    typ: 3,
    key: 'BirthdayAmount',
    name: '',
    icon: '@/static/electric_purple/vip_welfare0.png',
    amount: 0,
  },
  {
    typ: 4,
    name: '',
    key: 'LevelAmount',
    icon: '@/static/electric_purple/vip_welfare2.png',
    amount: 0,
  }
] as any)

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
  userGiftMoneyOrderList().then(res => {
    if (res.status.Code == 'ES_1000') {
      res.data?.forEach((item: any) => {
        setEveryTimeTypes(item.EveryTimeType, 'amount', item.Amount)
      })
    }
  })
}
const hideVipDetail = ref(true);
const dat = ref([]);
const vipDataList = ref([])
const state = reactive({
  columns: [
    {
      title: t('等级'),
      align: 'center',
      key: 'Name',
      stylecolumn: 'font-size:24rpx;',
      stylehead: 'font-size:24rpx;font-weight:bolder;border:unset;background:#EDEDF1;white-space: nowrap'
    }
  ],
  cashback: [],
  cashbackData: [],
  data: [] as any[]
});
onMounted(() => {
  getUserGiftMoneyOrderList()

  userStore.apiUser(false).then(() => {
    getUserLevelList().then((res1) => {
      if (res1.data) {
        vipDataList.value = res1.data.Rows || []
        userVip.value = userStore.user?.Level?.Level || 0;
        drawUserGiftMoneyOrderAutomatic().then(res => {
          if (res.status.Code == 'ES_1000') {
            (res.data || []).map((x) => {
              setEveryTimeTypes(x.EveryTimeType, 'name', x.ShowName)
            })
            dat.value = res.data || []
            userGiftMneyCfgList().then((res) => {
              dat.value.map((x) => {
                state.columns.push({
                  align: 'center',
                  title: x.ShowName,
                  stylecolumn: 'font-size:24rpx;',
                  stylehead: 'font-size:24rpx;font-weight:bolder;border:unset;background:#EDEDF1;white-space: nowrap;',
                  key: getEveryTimeTypes(x.EveryTimeType, 'key')
                })
              })
              console.log(res.data)
              state.data = (res.data?.sort((a: any, b: any) => a.Level - b.Level) || []).map((x) => {
                const temp = vipDataList.value.filter((xx) => x.Level == xx.Level) || []
                return {
                  ...x,
                  betAmount: x.BetAmount,
                  ...temp[0],
                  id: temp[0].Id
                }
              });
              getLevelData()
            })
          }
        })

      }
    });
  });
});
const getLevelData = async () => {
  const allPromises = state.data.map((data: any) => {
    return userLevelConfig({ UserLevelConfigId: data.Id }).then((res: any) => {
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
      const newRes = [...target, ...target1, ...others]
      state.cashback = newRes.map((x: any) => ({
        title: x.ShowName,
        align: 'center',
        key: x.GameClassName,
        stylecolumn: 'font-size:24rpx;',
        stylehead: 'font-size:24rpx;font-weight:bolder;border:unset;background:#EDEDF1;white-space: nowrap'
      })) || []

      // 构造数据
      const tempData: Record<string, any> = {}

      newRes.forEach((x: any) => {
        tempData[x.GameClassName] =
          ((x.Rebate * 100).toFixed(2)).replace(/\.0+$|(\.\d*[1-9])0+$/, '$1') + '%'

      })
      return tempData
    })
  })

  // 等待所有请求完成
  const result = await Promise.all(allPromises)
  // 汇总数据
  state.cashbackData = result
  if (result.length > 0) {
    hideVipDetail.value = JSON.stringify(result[0]) === '{}' ? true : false;
  } else {
    hideVipDetail.value = true
  }

}

const mConfig = useConfig();
const company = () => {
  let name = mConfig.getSys('SYS_NAME');
  if (!name) {
    name = uni.getStorageSync('name');
  }
  return name;
};

watchEffect(() => {
  if (state.data.length > 0) {
    mIndex.value = state.data.findIndex((item) => item.Id === userStore.user?.Level?.Id);
    mId.value = userStore.user?.Level?.Id
  }
});
function clickIndex(item) {
  state.data.map((x, index) => {
    if (x.Id == item.Id) {
      mIndex.value = index
      mId.value = x.Id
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
const isIosApp = computed(() => {
  return useDevice().isApp && isIOSDevice()
})
// 除去第一列用于横向滚动显示
const scrollColumns = computed(() => state.cashback)
const scrollColumns1 = computed(() => state.columns.slice(0, 1))
const rule = computed(() => {
  let number = state.data[mIndex.value]?.RedPacketCnt
  let bet = state.data[mIndex.value]?.betAmount
  let rchg = state.data[mIndex.value]?.RchgAmount
  let date = state.data[mIndex.value]?.DateStr
  console.log(state.data[mIndex.value])
  if (date == "" || date == undefined) {
    return ""
  }
  let dateList = date.split(",")
  let dateStr = dateList.map((x: any) => x + t('号')).join("/")
  const expire = state.data[mIndex.value]?.ExpiredDays
  let dateStr1 = dateList.map((x: any, index: number) => {
    let str = ""
    if (state.data[mIndex.value].IsAll) {
      if (rchg != 0 && bet != 0) {
        str = t('{rchg}充值和{bet}投注', { rchg: rchg, bet: bet })
      } else if (rchg == 0 && bet != 0) {
        str = t('{bet}投注', { rchg: rchg, bet: bet })
      } else {
        str = t('{rchg}充值', { rchg: rchg })
      }
    } else {
      if (rchg != 0 && bet != 0) {
        str = t('{rchg}充值或{bet}投注', { rchg: rchg, bet: bet })
      } else if (rchg == 0 && bet != 0) {
        str = t('{bet}投注', { rchg: rchg, bet: bet })
      } else {
        str = t('{rchg}充值', { rchg: rchg })
      }
    }
    if (index == 0) {
      if (parseInt(x) == 1) {
        return t('{date}号领取的红包需在上月{min}号-上月月底最后一天达标{str}即可领取', { date: x, min: dateList[dateList.length - 1] + "", str: str })
      } else {
        return t('{date}号领取的红包需在上月{min}号-本月{max}号达标{str}即可领取', { date: x, min: dateList[dateList.length - 1] + "", max: (parseInt(x) - 1) + "", str: str })
      }
    } else {
      return t('{date}号领取的红包需在本月【{min}-{max}】号达标{str}即可领取', { date: x, min: dateList[index - 1] + "", max: (parseInt(x) - 1) + "", str: str })
    }

  }).join(",")
  return t('会员每月红包分{number}次发放（发放时间：每月{date}04:00发放会员等级对应红包的1 / {number}），{dateDetail}，会员领取对应的红包金额，vip 页面自助领取，需要打码 1 倍流水可提现，每月红包达标的需要在 {day} 天内领取，逾期的视为自动放弃', { number: number, date: dateStr, dateDetail: dateStr1, day: expire })
})
</script>

<template>
  <div class="f-col bg-[white]">
    <umy-img src="@/static/electric_purple/vip_detail_top.png" class="w-full " />
    <view class="px-[26rpx] flex flex-wrap pt-[27rpx] pb-[45rpx] bg-[#F6F7FA]">
      <view v-for="(item, index) in state.data.filter((x) => x.Name != 'VIP0')" :key="index"
        @tap.stop="clickIndex(item)"
        :class="mId == item.Id ? 'now_vip text-[white]' : 'bg-[white] rounded-[20rpx] text-[#3b3f4d]'"
        class="w-[calc(20%-12rpx)] mx-[6rpx] text-center  mb-[12rpx] fz-12 f-row f-a-c pl-[15rpx]">
        <umy-img src="@/static/electric_purple/vip_detail_level.png" v-if="mId != item.Id" class="w-[40rpx]" />
        <umy-img src="@/static/electric_purple/vip_detail_now_level.png" v-else class="w-[40rpx]" />
        <view class="ml-[9rpx]"> {{ item.Name }}</view>
      </view>
    </view>
    <view class="f-col mt-[47rpx] ml-[26rpx] mr-[26rpx] vip_item"
      :class="userVip >= state.data[mIndex]?.Level ? 'vip_item_select' : 'vip_item'">
      <view class="text-[white] font-[700] fz-14 p-a pt-[8rpx]   ml-[32rpx] text-outline-red">
        {{ userVip >= state.data[mIndex]?.Level ? $t('已解锁') : $t('未解锁') }}</view>
      <view class="f-row mt-[50rpx]">
        <view class="text-[white] text-outline-red ml-[40rpx] mt-[30rpx] fz-25 font-[700]">{{ state.data[mIndex]?.Name
          }}</view>
        <text class="text-[white] text-outline-red  ml-[auto] mt-[74rpx]  leading-[56rpx] fz-25 font-[700] h-[56rpx]"
          :class="state.data[mIndex]?.Level === 1 ? (isIosApp ? 'mr-[202rpx]' : 'mr-[200rpx]') : state.data[mIndex]?.Level == 4 ? 'mr-[28.6%]' : state.data[mIndex]?.Level < 10 ? 'mr-[28%]' : state.data[mIndex]?.Level == 11 && isIosApp ? 'mr-[27%]' : 'mr-[26.3%]'">{{
            state.data[mIndex]?.Level }}
        </text>
      </view>
      <view class="fz-10 text-[white] f-col ml-[44rpx] mt-[-36rpx]">
        <template v-if="userVip <= state.data[mIndex]?.Level">
          <view class="mt-[10rpx]" v-if="mIndex < state.data.length - 1">
            {{
              t('您需要 ')
              + Math.max(
                Number(state.data[mIndex + 1]?.DepositAmount || 0)
                - Number(userStore.user?.TotalTopUp || 0),
                0
              )
              + t('存款和')
            }}
          </view>

          <view class="mt-[10rpx]" v-if="mIndex < state.data.length - 1">
            {{
              Math.max(
                Number(state.data[mIndex + 1]?.BetAmount || 0)
                - Number(userStore.user?.TotalBet || 0),
                0
              )
              + t('流水升级至')
              + (state.data[mIndex + 1]?.Name || '')
            }}
          </view>

          <view class="mt-[10rpx]">
            {{ t('保级充值:') + state.data[mIndex]?.RelegationDepositAmount }}
          </view>
          <view class="mt-[10rpx]">
            {{ t('保级流水:') + state.data[mIndex]?.RelegationAmount }}
          </view>
        </template>

        <template v-else>
          <view class="mt-[10rpx]" v-if="mIndex < state.data.length - 1">
            {{ t('您需要 ') + 0 + t('存款和') }}
          </view>
          <view class="mt-[10rpx]" v-if="mIndex < state.data.length - 1">
            {{ 0 + t('流水升级至') + (state.data[mIndex + 1]?.Name || '') }}
          </view>
          <view class="mt-[10rpx]">
            {{ t('保级充值:') + state.data[mIndex]?.RelegationDepositAmount }}
          </view>
          <view class="mt-[10rpx]">
            {{ t('保级流水:') + state.data[mIndex]?.RelegationAmount }}
          </view>
        </template>

      </view>
    </view>

    <view class="f-row flex-wrap mx-[26rpx] mt-[30rpx]">
      <view v-for="item in [4, 0, 3, 1, 2].filter(typ => shouldShowWelfareItem(typ))" :key="item"
        class="f-row f-a-c bg-[#f8f8fb] rounded-[11rpx] py-[24rpx] px-[26rpx] flex-1" style="min-width: 45%;">
        <umy-img :src="getEveryTimeTypes(item, 'icon')" class="w-[80rpx]" />
        <view class="f-col ml-[19rpx]">
          <view class="text-vip-welfare-item text-[#954ef7]">{{ state.data[mIndex]?.[getEveryTimeTypes(item, 'key')] }}
          </view>
          <view class="text-vip-welfare-item text-[#413a3c] mt-[10rpx]">{{ $t(getEveryTimeTypes(item, 'name')) }}</view>
        </view>
      </view>
    </view>

    <view class="fz-14 f-row f-a-c f-cc mt-[40rpx]" v-if="!hideVipDetail">
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
      <view class="text-[#525667] mx-[17rpx]">{{ $t('VIP返水比例') }}</view>
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
    </view>
    <view class="f-row mx-[26rpx] mt-[24rpx]" v-if="!hideVipDetail">
      <view class="w-1/4 min-w-[160rpx]">
        <nut-table bordered :striped="true" :columns="scrollColumns1" :data="state.data" />
      </view>
      <!-- 可横向滚动的部分 -->
      <scroll-view scroll-x class="w-3/4" overflow-x-auto>
        <nut-table bordered :striped="true" :columns="scrollColumns" :data="state.cashbackData"
          custom-class="nut-table-body" />
      </scroll-view>
    </view>
    <view class="bg-[#F6F7FA] w-full h-[45rpx] mt-[40rpx]" />
    <view class="fz-14 f-row f-a-c f-cc mt-[40rpx]">
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
      <view class="text-[#525667] mx-[17rpx]">{{ $t('VIP福利') }}</view>
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
    </view>
    <scroll-view scroll-x class="mt-[40rpx] px-[26rpx] mb-[45rpx]">
      <nut-table bordered :columns="state.columns" :data="state.data" :striped="true" />
    </scroll-view>

    <view class="w-ful h-[45rpx] bg-[#F6F7FA]" />
    <view class="fz-14 f-row f-a-c f-cc mt-[40rpx]">
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
      <view class="text-[#525667] mx-[20rpx]">{{ $t('规则说明') }}</view>
      <umy-img src="@/static/electric_purple/vip_tip_star.png" class="w-[21rpx]" />
    </view>
    <div class="fz-12 mx-[26rpx] mt-[70rpx]">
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
      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('3.佳节礼金') }}：</div>
      <div class="text-[#525667]">
        {{ $t('佳节礼金为：端午、中秋、国庆、春节，每个节日当天发放会员等级对应金额的1/4。') }}
      </div>
      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('4.每月红包') }}：</div>
      <div class="text-[#525667]">
        {{ rule }}
      </div>
      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('5.生日礼金') }}：</div>
      <div class="text-[#525667]">
        {{ $t('会员注册日期即为生日礼金发放时间，每年可领取一次，需生日当天在VIP页面自助领取，超时未领取视为作废，打码1倍流水可提现。') }}
      </div>
      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('6.VIP返水') }}：</div>
      <div class="text-[#525667]">
        {{ $t('VIP返水优惠发放金额根据会员当天北京时间00:00--23.59之间的有效投注进行计算，当天所有的投注额返水将在注单结算当天结束后24小时内进行发放到会员账户内') }}
      </div>
      <div class="text-[#242737] font-[700] mt-[69rpx]">{{ $t('7.违规处理') }}：</div>
      <div class="text-[#525667]">
        {{ $t('每一位会员只能持有一个账户享受晋级礼金、每月红包、生日礼金、如发现会员套取优惠、官方会进行将账户关闭没收。') }}
      </div>
      <div class="fz-14 text-[#303030] font-[700] mt-[90rpx] mb-[107rpx] text-center">{{ company() }}{{
        $t('保留对活动的修改，停止及最终解释权。') }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.now_vip {
  background: url("@/static/electric_purple/vip_detail_item_select.png") no-repeat;
  background-size: 100% 100%;
}

.vip_item {
  background: url("@/static/electric_purple/vip_level_lock.png") no-repeat;
  background-size: 100% 100%;
  width: 698rpx;
  height: 315rpx;
}

.vip_item_select {
  background: url("@/static/electric_purple/vip_level.png") no-repeat;
  background-size: 100% 100%;
  width: 698rpx;
  height: 315rpx;
}

.orange .now_vip {
  background-image: url("@/static/orange/vip_detail_item_select.png");
}

.orange .vip_item {
  background-image: url("@/static/orange/vip_level_lock.png");
}

.orange .vip_item_select {
  background-image: url("@/static/orange/vip_level.png");
}

.text-outline-red {
  text-shadow:
    -1px -1px 0 #A290A9,
    1px -1px 0 #A290A9,
    -1px 1px 0 #A290A9,
    1px 1px 0 #A290A9;
}

.orange .text-\[\#954ef7\] {
  color: #F24D00 !important;
}

.orange .text-\[\#413a3c\] {
  color: #333333 !important;
}
</style>
