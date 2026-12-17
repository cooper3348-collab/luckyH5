<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { appDataStore, useConfig, useUser } from '@/store';

const userStore = useUser();

import {
  getWithdrawChannelList,
  type IWithdrawChannelData,
  checkWithdrawPassword, withdraw, delBankCard, getCashOutChannelList
} from '@/api/cash';
import { t } from '@/i18n';
import { hasWithdrawPassword, marqueeList, pushMess, wdList } from "@/api/user";
import { goRoute } from "@/utils/route";
import { balanceRecycle } from "@/api/third";
import { userTransferBalance } from "@/api/coop";
import UmyImg from "@/components/umy-img.vue";
import { stripHtml } from "@/utils/imgSrcReplace";
import { onShow } from "@dcloudio/uni-app";
import { truncate } from "@/utils/date";
import { imgSrc } from "@/api/axios";
import UmyPayPassWord from "@/components/umy-payPassWord.vue";

const rateList = ref([] as any);
const rate = ref(0)
const rateNumber = ref('0')
const quickList = ref([] as any);
const showPop = ref(false)
const showTip = ref(false)
const showPasswordInput = ref(false);
const selectId = ref(-1)
const selectCode = ref('')
const selectItem = ref({ Id: 0 } as any);
const list = ref([] as IWithdrawChannelData[]);
const cashChannelList = ref([] as any[]);
const money = ref('');
const mList = ref([] as any)
const addressList = ref([] as any)
const selectedKey = ref('')
const itemKey = (item: any) => `${item.CardTyp}_${item.Id ?? ''}`
const nameRef = ref();
const mConfig = useConfig()
const getData = () => {
  const CurrencyCode: any = userStore.user.Currency;
  getCashOutChannelList({
    CurrencyCode: CurrencyCode,
    ChannelTyp: 6,
    ChannelCode: '',
    Device: (userStore.user.DevOs || 1).toString()
  }).then((cashRes: any) => {
    cashChannelList.value = (cashRes.data.Rows || []);
    getWithdrawChannelList({
      CurrencyCode,
      ChannelTyp: 0,
      Device: userStore.user.DevOs || 1
    }).then((res: any) => {
      if (!res.data.Rows) return
      list.value = res.data.Rows
      wdList().then((x) => {
        if (x?.status?.Code !== 'ES_1000') return
        addressList.value = []
        // AddressList → CardTyp = 6

        addressList.value.push(
          ...(x.data.AddressList || [])
            .map(xx => {
              const channel = getMatchedChannel(8, xx.WithdrawChannelId, "")
              if (!channel) return null
              return {
                ...xx,
                Image: channel.Image,
                CardTyp: 8,
                ChannelName: channel.ShowName || channel.Name   // ⭐️ 带上匹配的第一个 name
              }
            })
            .filter(Boolean)
        )
        // CardList（CardTyp=3 → 7）
        const tempChannel = getMatchedChannel(7, 0, "")
        addressList.value.push(
          ...(x.data.CardList || [])
            .map((xx: any) => {
              let cardType = xx.CardTyp
              const channel = getMatchedChannel(cardType, xx.WithdrawChannelId, "")
              if (!channel) return null
              return {
                ...xx,
                Image: channel.Image,
                CardTyp: cardType,
                ChannelName: channel.ShowName || channel.Name
              }
            })
            .filter(Boolean), ...(tempChannel
              ? [{
                Image: tempChannel.Image,
                WithdrawChannelId: 0,
                CardTyp: 7,
                ChannelName: t('免提直充'),
              }]
              : [])
        )
        // // DigitList → CardTyp = 3
        addressList.value.push(
          ...(x.data.DigitList || [])
            .map((xx: any) => {
              const channel = getMatchedChannel(6, 0, xx.PlatformCode)
              if (!channel) return null
              return {
                ...xx,
                Image: channel.Image,
                WithdrawChannelId: 0,
                CardTyp: 6,
              }
            })
            .filter(Boolean)
        )
        console.log(addressList.value)
        // 优先恢复上次选中项（App 切后台回来会重新拉取），否则默认第一个
        if (addressList.value.length > 0) {
          const prev = selectedKey.value
            ? addressList.value.find((a: any) => itemKey(a) === selectedKey.value)
            : undefined
          handleClick(prev || addressList.value[0])
        }
      })
    })
  })

  marqueeList({
    Position: 4
  }).then((res) => {
    mList.value = res.data.map((x) => {
      return {
        ...x,
        Content: stripHtml(x.Content)
      }
    })
  })
};

// const  getPayChannelList(userStore.defaultCurrency)
const hasPwd = ref(false)
const balance = ref('')
function getPwd() {
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = res.data.HasWithdrawPass;
    }
  });
}

async function init() {
  await userStore.apiWallet();
  getData();
  getPwd()
  userTransferBalance({ Currency: userStore.user.Currency }).then(res => {
    balance.value = res.data.RechargeBalance
  })
}

onMounted(init);
onShow(() => {
  appDataStore().getSmsCfg()
  getData()
  getPwd()
})



const withdrawOnConfirm = (WithdrawPass: string) => {
  if (!WithdrawPass) {
    uni.showToast({ title: t('请输入提现密码'), icon: 'none' });
    return;
  }
  checkWithdrawPassword({ WithdrawPass: WithdrawPass }).then((res) => {
    if (res?.status?.Code === 'ES_1000') {
      const data: any = {
        Amount: money.value,
        WithdrawPassword: WithdrawPass,
        Currency: `${selectCode.value}`,
        ChannelId: selectId.value
      };
      console.log(selectItem.value)
      if (selectItem.value.CardTyp == '7') {
        data.Address = '';
        data.AddressId = '';
      } else {
        data.Address = selectItem.value.Address;
        data.AddressId = selectItem.value.Id;
      }
      withdraw(data).then((res) => {
        if (res?.status?.Code === 'ES_1000') {
          mConfig.getPushMess([2])
          uni.showToast({ icon: 'none', title: t('提现申请已提交，正在审核，请稍候...') });
          init()
          money.value = ''
        } else {
          uni.showToast({ icon: 'none', title: res.status?.Msg });
        }
        showPasswordInput.value = false
      });
    } else {
      uni.showToast({ icon: 'none', title: res.status?.Msg });
      showPasswordInput.value = false
    }
  });
};

const getMatchedChannel = (cardTyp: number, channelId: number, PlatformCode: string): any => {
  if (channelId == 0) {
    if (cardTyp == 6) {
      const temp = cashChannelList.value.find((x: any) => x.PlatCode == PlatformCode)
      return list.value.find((x: any) => x.ChannelCode == temp?.ChannelCode)
    } else {
      const matchFn = cardChannelMap[cardTyp]
      if (!matchFn) return undefined
      return list.value.find((x: any) => matchFn(x.ChannelTyp))
    }
  } else {
    return list.value.find((x: any) => x.Id == channelId)
  }
}

// CardTyp -> ChannelTyp 匹配规则
const cardChannelMap: Record<number, (channel: number) => boolean> = {
  1: (c) => c === 1,
  2: (c) => c === 8,
  3: (c) => c === 9,
  4: (c) => c === 2,
  7: (c) => c === 7,
  5: (c) => c === 10,
  8: (c) => c >= 100,
  6: (c) => c === 6,
}

const handleClick = async (item: any) => {
  showPop.value = false
  selectItem.value = item
  selectedKey.value = itemKey(item)

  // 找到匹配的 channel
  const tempItem = getMatchedChannel(item.CardTyp, item.WithdrawChannelId, item.PlatformCode)
  console.log(tempItem, item)
  // 没有匹配项
  if (!tempItem) {
    selectedKey.value = ''
    selectItem.value.Id = 0
    selectId.value = -1
    selectCode.value = ''
    quickList.value = []
    rate.value = 0
    rateNumber.value = ''
    return
  }

  // 选中项赋值
  selectId.value = Number(tempItem.Id)
  selectCode.value = tempItem.CurrencyCode

  Object.assign(selectItem.value, {
    MinLimit: tempItem.MinLimit,
    MaxLimit: tempItem.MaxLimit,
    FeePrompt: tempItem.FeePrompt
  })

  // 快捷金额
  quickList.value = tempItem.QuickAmount
    ? tempItem.QuickAmount.split(/[,，]/)
    : []

  // 汇率处理
  if (tempItem.CurrencyCode !== userStore.user.Currency) {
    const rateItem = rateList.value.find(
      x => x.Currency === tempItem.CurrencyCode
    )

    if (rateItem) {
      rate.value = parseFloat(truncate(rateItem.Rate, 3))

      const result = (
        Number(money.value || '0') / rate.value
      ).toFixed(3)

      rateNumber.value = tempItem.CurrencyCode
        .toLowerCase()
        .includes('usdt')
        ? `${result}USDT`
        : `${result}${tempItem.CurrencyCode}`
    } else {
      rate.value = 0
      rateNumber.value = ''
    }
  } else {
    rate.value = 0
    rateNumber.value = `0${tempItem.CurrencyCode}`
  }
}

function upClose(bool: boolean) {
  if (bool) {
    userStore.apiUser().then()
  } else {
    uni.showToast({
      icon: 'none',
      title: t('取消设置操作，请先设置真实姓名')
    });
  }
  nameRef.value.close();
}

function goWithdrawAddress() {
  showPop.value = false
  if (!hasPwd.value) {
    uni
      .showModal({
        title: '温馨提醒',
        content: t('您需要先设定提现密码，才能提现'),
        confirmText: t('去设定'),
        showCancel: true
      })
      .then(({ confirm }) => {
        if (confirm) {
          goRoute({
            url: '/pages/me/menu?name=modifyPassword&type=withdraw'
          })
        }
      });
    return
  }

  if (!userStore.user?.Name?.trim()) {
    uni.showModal({
      title: t('温馨提示'),
      content: t('检测到您还未绑定真实姓名'),
      showCancel: false,
      confirmText: t('立即绑定'),
      success({ confirm }) {
        if (confirm) {
          // 修改名称
          // uni.navigateTo({})
          nameRef.value.open('center');
        }
      }
    });

    return
  }
  if (appDataStore().needMsg.BindWithdraw && !useUser().user.Phone) {
    uni.showModal({
      title: t('温馨提示'),
      content: t('检测到您还未绑定手机号'),
      showCancel: false,
      confirmText: t('立即绑定'),
      success({ confirm }) {
        if (confirm) {
          uni.navigateTo({
            url: `/pages/me/menu?name=modifyPhone`
          });
        }
      }
    });
    return
  }
  goRoute({
    url: '/pages/me/menu?name=WithAddress&title=' + t("添加提现账号")
  })
}


const clickRecycle = () => {
  balanceRecycle().then((x) => {
    if (x.status.Code == 'ES_1000') {
      userStore.apiWallet();
      uni.showToast({
        title: t('操作成功')
      })
    }
  })
}

const limit = computed(() => {
  if (selectItem.value.Id == 0) {
    return '';
  }
  return t('请输入取款金额') + (selectItem.value.MinLimit) + '~' + (selectItem.value.MaxLimit);
});
const restDMC = computed(() => {
  let m: any = 0;
  if (userStore.wallet.length > 0) {
    m = userStore.wallet.find((item) => item.Code === userStore.user.Currency)?.Dmc;
    if (!m) {
      m = 0
    }
  }
  return m ? Number(m).toFixed(2) : m;
});

function decimal(str: string, dec = 2) {
  const decIndex = str.indexOf('.');
  if (decIndex > -1) {
    return +str?.slice(0, decIndex + 1 + dec);
  } else {
    return +str;
  }
}

const restMoney = computed(() => {
  let m = Number(userStore.getWalletItem().Balance);
  if (Number(restDMC.value) > 0) {
    m = 0;
  }
  return decimal(m + '', 2);
});
const usdtCur = computed<any>(() => {
  if (!String(selectCode.value).toLowerCase().includes('usdt')) return undefined
  return mConfig.currencyList.find((x: any) => x.Code == selectCode.value && Number(x.ScoreRatio) > 0)
});
const estUsdt = computed(() => {
  if (!usdtCur.value || !Number(money.value)) return ''
  const v = Number(money.value) / Number(usdtCur.value.ScoreRatio)
  return `≈ ${Number(truncate(v, Number(usdtCur.value.Precision ?? 3)))} USDT`
});
const canSubmit = computed(() => {
  return !(money.value === '' || restMoney.value == 0 || selectItem.value.Id == 0)
});
const handleSubmitBefore = () => {
  if (selectItem.value.CardTyp != '7' && selectItem.value.Id == '') {
    uni.showToast({
      icon: 'none',
      title: t('您需要先选择提现账号，才能提现')
    })
    return;
  } else if (!hasPwd.value) {
    uni
      .showModal({
        title: '温馨提醒',
        content: t('您需要先设定提现密码，才能提现'),
        confirmText: t('去设定'),
        showCancel: true
      })
      .then(({ confirm }) => {
        if (confirm) {
          goRoute({
            url: '/pages/me/menu?name=modifyPassword&type=withdraw'
          })
        }
      });
    return;
  }
  if (!canSubmit.value) {
    return
  }
  if (selectItem.value.FeePrompt != '') {
    showTip.value = true
  } else {
    showPasswordInput.value = true
  }
};
watch(() => money.value, () => {
  if (rate.value != 0) {
    const result =
      Number((parseFloat(money.value || '0') / rate.value).toFixed(3)).toString()
    if (selectItem.value.CurrencyCode.toLowerCase().includes('usdt')) {
      rateNumber.value = result + 'USDT'
    } else {
      rateNumber.value = result + selectItem.value.CurrencyCode
    }

  }
})
function depositIcon(type: number) {
  switch (type) {
    case 1:
      return 'static/lottery/card/yhk.png';
    case 7:
      return 'static/lottery/card/yhk.png';
    case 2:
      return 'static/lottery/card/huiwang.png';
    case 3:
      return 'static/lottery/card/virtual_coin.png';
    case 4:
      return 'static/lottery/card/ali.png';
    case 5:
      return 'static/lottery/card/phone.svg';
    case 6:
      return 'static/lottery/card/digiccy.png';
    case 8:
      return 'static/lottery/card/virtual_coin.png';
  }
}
</script>
<template>
  <view class="f-col bg-[white] ">
    <div class="main">
      <view class="py-[20rpx] px-[26rpx] f-row  bg-[#f4f6fa] f-a-c j-s-e  text-[var(--theme-n-color-4)]">
        <umy-img src="src\static\electric_purple\notice1.png" class="h-[30rpx]" />
        <div class="f-g ml-[10rpx] fz-11 over"
          style="--nut-noticebar-box-padding: 0 0;--nut-noticebar-across-height:50rpx">
          <nut-noticebar direction='across' :speed='50' :standTime='1000' :text="mList.map(x => {
            return x.Content
          }).join('&nbsp&nbsp&nbsp&nbsp')" background="rgba(251, 248, 220, 0)" custom-color="#000"
            :left-icon="false"></nut-noticebar>
        </div>
      </view>
      <view class="w-[100%] f-col pb-[45rpx]">
        <div
          class="topRight top_bg f-col text-[#fff] j-s-e rounded-[16rpx] pt-[30rpx] pb-[24rpx] pl-[34rpx] pr-[53rpx] mx-[26rpx] mt-[25rpx] p-r fz-13">
          <view class="f-row j-s-e ">
            <view class="f-row mt-[10rpx]">
              <view
                class="border-1 border-[white] rounded-full w-[36rpx] h-[36rpx] text-center f-row f-a-c mr-[11rpx] mt-[4rpx]">
                {{ userStore.user.Unit }}
              </view>
              <view>
                {{ $t('账户总资产') + "(" + userStore.user.Currency + ")" }}
              </view>
            </view>
            <view
              class="f-row pt-[30rpx] pb-[40rpx] px-[48rpx] wallet_recycle_bg f-a-c ml-[auto] mr-[-40rpx] top-[0rpx] ">
              <view class="border-1 border-[white] rounded-full w-[36rpx] h-[36rpx] text-center f-row f-a-c mr-[11rpx]">
                {{ userStore.user.Unit }}
              </view>
              <view class="fz-12" @tap="clickRecycle">{{ $t('一键取回') }}</view>
            </view>
          </view>
          <view class="f-row j-s-e f-a-c mt-[45rpx]">
            <view class="f-col">
              <view>{{ $t('主账户余额') }}</view>
              <view class="fz-18 text-[white] f-row">
                <view>{{ userStore.user.Unit }}</view>
                <view>{{ userStore.getWalletItem().Balance }}</view>
              </view>
            </view>
          </view>
        </div>
      </view>

      <view class="bg-[#F4F5FB] h-[23rpx] w-[100%]" />
      <view class="f-row j-s-e">
        <view class="m-[26rpx] text-[#303030] fz-12  f-row f-a-c font-[700]">
          <view class="type_tip mr-[9rpx]" />
          {{ $t('取款账户') }}
        </view>
      </view>
      <view class="bg-[white] py-[20rpx] px-[26rpx] w-[100%] f-row f-a-c j-s-e" @tap.stop="showPop = true">
        <view class="f-row f-a-c text-[#404565] fz-14" v-if="selectItem.Id != 0">
          <umy-img :src="depositIcon(selectItem.CardTyp)" class="w-[65rpx] h-[65rpx] mr-[13rpx]"
            v-if="selectItem.Image == ''" />
          <umy-img :src="imgSrc(selectItem.Image)" class="w-[65rpx] h-[65rpx] mr-[13rpx]" v-else />
          <view>
            <view class="f-col" v-if="selectItem.CardTyp == 1">
              <view>{{ selectItem.BankName }}</view>
              <view>{{ selectItem.CardNumber }}</view>
            </view>
            <view class="f-col" v-if="selectItem.CardTyp == 2">
              <view>{{ selectItem.ChannelName }}</view>
              <view>{{ selectItem.CardNumber }}</view>
            </view>
            <view class="f-col" v-if="selectItem.CardTyp == 3">
              <view>{{ selectItem.PlatformCode }}</view>
              <view>{{ selectItem.Address }}</view>
            </view>
            <view class="f-col" v-if="selectItem.CardTyp == 4">
              <view>{{ selectItem.ChannelName }}</view>
              <view>{{ selectItem.CardNumber }}</view>
            </view>
            <view class="f-col" v-if="selectItem.CardTyp == 5">
              <view>{{ selectItem.ChannelName }}</view>
              <view>{{ selectItem.CardNumber }}</view>
            </view>
            <view class="f-col" v-if="selectItem.CardTyp == 6">
              <view>{{ selectItem.PlatformCode }}</view>
              <view>{{ selectItem.Address }}</view>
            </view>
            <view class="f-col" v-if="selectItem.CardTyp == 7">
              <view>{{ selectItem.ChannelName }}</view>
            </view>
            <view class="f-col" v-if="selectItem.CardTyp == 8">
              <view>{{ selectItem.ChannelName }}</view>
              <view>{{ selectItem.Address }}</view>
            </view>
          </view>
          <text class="mt-[auto] ml-[20rpx]">
            {{ selectItem.RealName }}
          </text>
        </view>
        <uni-icons type="down" size="38rpx" />
      </view>
      <view class="bg-[#F4F5FB] h-[33rpx] w-[100%]" />
      <view class="m-[26rpx] text-[#303030] fz-12  f-row f-a-c font-[700]">
        <view class="type_tip mr-[9rpx]" />
        {{ $t('选择金额') }}
      </view>
      <view class="text-[#7b82a1] fz-9 mt-[21rpx] ml-[26rpx] mb-[19rpx]">
        {{ t('*若有行政费用与优惠稽核费用将从提现金额中抵扣') }}
      </view>
      <view class="mx-[26rpx]">
        <nut-input class="flex-1   _theme-txt4 !bg-[#f3f3f6] rounded-[15rpx] !pl-[45rpx] withdraw-amount-input"
          v-model="money" clearable type="digit" :placeholder="limit">
          <template #left>
            <view>{{ userStore.user.Unit }}</view>
          </template>
          <template #right v-if="estUsdt">
            <view class="text-[#a533ff] fz-13">{{ estUsdt }}</view>
          </template>
        </nut-input>
      </view>
      <div class="f-col">
        <div class="item-list mx-[16rpx] mt-[10rpx] " v-if="quickList.length > 0">
          <div class="item-content" v-for="item in quickList" :key="item" @tap="money = item">
            <div class="border-1 p-r text-withdraw-quick-amount rounded-[8rpx]   f-col f-a-c  f-cc f-a-c p-r"
              :class="[item == money ? 'border-[#9f4cf5] text-[#a533ff]' : 'border-[#ddd]']">
              <view>{{ userStore.user.Unit + item }}</view>
              <umy-img v-if="item == money" src="@/static/electric_purple/withdraw_active_tip.png"
                class="w-[32rpx] p-a bottom-[0] right-[0]" />
            </div>
          </div>
        </div>
      </div>
      <div class="rest-wrap">
        <div>
          <div>{{ $t('剩余打码量') }} {{ restDMC }}</div>
          <div>{{ $t('目前可提现金额') }} {{ restMoney }}</div>
          <div v-if="usdtCur">{{ $t('提现汇率') }}: <span class="text-[#a533ff]">{{ usdtCur.ScoreRatio }}</span></div>
        </div>
      </div>
      <div class="mx-[170rpx] mt-[86rpx] f-s ">
        <nut-button type="primary" :custom-color="!canSubmit ? '#C9CFE4' : ''" @tap="handleSubmitBefore" block>{{
          $t('确认提现')
        }}
        </nut-button>
      </div>
      <view class="mt-[55rpx] mb-[43rpx] text-[#616161] fz-14 w-[100%] f-cc f-row">
        {{ t('提款遇到问题？联系') }}
        <view class="text-[#a85bf6]" @tap.stop="userStore.showService = true">{{ t('人工客服') }}</view>
        {{ t('解决') }}
      </view>
    </div>

    <nut-popup v-model:visible="showTip" @close="showTip = false" pop-class="!bg-[white] w-[600rpx] !p-[0]"
      :close-on-click-overlay="false" round :z-index="4002">
      <view class="bg-[#902df5] w-[244rpx] h-[8rpx] mx-[auto] rounded-[8rpx]" />
      <div class="f-col ">
        <b class=" fz-15 text-[#000] font-[700] mx-[auto] mt-[20rpx]">{{ $t('提示') }}</b>
        <div class="fz-14 text-[#000] mt-[10rpx] mx-[30rpx]">{{ selectItem?.FeePrompt }}</div>
        <view class="f-row bg-[#F0F0FA] mt-[40rpx] py-[10rpx]">
          <div class="flex-1 text-center fz-14 text-[#2b2b2b] font-[700]" @tap.stop="showTip = false">
            {{ $t('取消') }}
          </div>
          <div class="flex-1 text-center fz-14 text-[#902df5] font-[700]"
            @tap.stop="showTip = false; showPasswordInput = true">
            {{ $t('继续') }}
          </div>
        </view>
      </div>
    </nut-popup>
    <nut-popup v-model:visible="showPop" @close="showPop = false" position="bottom"
      pop-class="!bg-[#f3f4fa] rounded-[20rpx_20rpx_0_0] w-[750rpx] !p-[0]" :z-index="4002">
      <scroll-view :scroll-y="true" class="h-[60vh] ">
        <view
          class="bg-[#f3f4fa] my-[20rpx] py-[20rpx] px-[26rpx]  border-[#e5eaf3] border-b-1 w-[100%] f-row f-a-c j-s-e"
          v-for="item in addressList" @tap.stop="handleClick(item)">
          <view class="f-row f-a-c  text-[#404565] fz-14">
            <umy-img :src="depositIcon(item.CardTyp)" class="w-[65rpx] h-[65rpx] mr-[13rpx]" v-if="item.Image == ''" />
            <umy-img :src="imgSrc(item.Image)" class="w-[65rpx] h-[65rpx] mr-[13rpx]" v-else />
            <view class="f-col" v-if="item.CardTyp == 1">
              <view>{{ item.BankName }}</view>
              <view>{{ item.CardNumber }}</view>
            </view>
            <view class="f-col" v-if="item.CardTyp == 2">
              <view>{{ item.ChannelName }}</view>
              <view>{{ item.CardNumber }}</view>
            </view>
            <view class="f-col" v-if="item.CardTyp == 3">
              <view>{{ item.ChannelName }}</view>
              <view>{{ item.Address }}</view>
            </view>
            <view class="f-col" v-if="item.CardTyp == 4">
              <view>{{ item.ChannelName }}</view>
              <view>{{ item.CardNumber }}</view>
            </view>
            <view class="f-col" v-if="item.CardTyp == 5">
              <view>{{ item.ChannelName }}</view>
              <view>{{ item.CardNumber }}</view>
            </view>
            <view class="f-col" v-if="item.CardTyp == 6">
              <view>{{ item.PlatformCode }}</view>
              <view>{{ item.Address }}</view>
            </view>
            <view class="f-col" v-if="item.CardTyp == 7">
              <view>{{ item.ChannelName }}</view>
            </view>
            <view class="f-col" v-if="item.CardTyp == 8">
              <view>{{ item.ChannelName }}</view>
              <view>{{ item.Address }}</view>
            </view>
            <text class="mt-[auto] ml-[20rpx]">
              {{ item.RealName }}
            </text>
          </view>
          <umy-img src="/static/electric_purple/address_select.png" class="w-[35rpx]"
            v-if="selectItem?.Id == item.Id" />

        </view>
      </scroll-view>
      <view class="f-row f-a-c ml-[34rpx] py-[34rpx] f-cc" @tap.stop="goWithdrawAddress">
        <umy-img src="/static/electric_purple/add_address.png" class="w-[43rpx]" />
        <view class="fz-16 text-[#222222] ml-[29rpx]">{{ t('添加提现账户') }}</view>
      </view>
    </nut-popup>
    <uni-popup mask-click is-mask-click ref="nameRef">
      <umy-upname typ="Name" @close="upClose" showClose />
    </uni-popup>
    <UmyPayPassWord v-if="showPasswordInput" :visible="showPasswordInput" :rechargeAmount="''" :rechargeDesc="''"
      :rechargeTitle="t('请输入提现密码')" :password-length="6" @confirm="withdrawOnConfirm"
      @close="showPasswordInput = false" />
  </view>
</template>

<style lang="scss" scoped>
.top_bg {
  background: url("@/static/electric_purple/wallet_top_bg.png");
  background-size: 100% 100%;
}

.wallet_recycle_bg {
  background: url("@/static/electric_purple/wallet_banlance_reycle.png");
  background-size: 100% 100%;
}

.orange .top_bg {
  background-image: url("@/static/orange/wallet_top_bg.png");
}

.orange .wallet_recycle_bg {
  background-image: url("@/static/orange/wallet_banlance_reycle.png");
}

.right {
  color: rgba(66, 66, 67, 0.72);
}

.item-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0;
}

.item-content {
  width: 33%;
  /* 每行 4 个 */
  padding: 10rpx;
  /* 去掉内边距 */
  margin: 0;
  /* 去掉外边距 */
  position: relative;
}

.item-content1 {
  width: 50%;
  /* 每行 4 个 */
  padding: 10rpx;
  /* 去掉内边距 */
  margin: 0;
  /* 去掉外边距 */
  position: relative;
}

.tip_bg {
  z-index: 1;
  background-image: url("@/static/electric_purple/replenish_bg.png");
  background-size: 100% 100%;
}

.orange .tip_bg {
  background-image: url("@/static/orange/replenish_bg.png");
}

.orange .border-\[\#9f4cf5\] {
  border-color: #fc5800 !important;
}

.orange .border-\[\#ddd\] {
  border-color: #ccaa98 !important;
  color: #32364a !important;
}

.orange .text-\[\#a533ff\] {
  color: #ff4e00 !important;
}

.orange .text-\[\#a85bf6\] {
  color: #ff4e00 !important;
}

.orange .text-\[\#7b82a1\] {
  color: #ccaa98 !important;
}

.withdraw-amount-input :deep(.uni-input-placeholder) {
  font-size: 24rpx !important;
}

.withdraw-amount-input :deep(.uni-input-input) {
  font-size: 24rpx !important;
}

.orange .withdraw-amount-input :deep(.uni-input-placeholder) {
  color: #9f7c68 !important;
}

.type_tip {
  background-image: linear-gradient(to top, #a122ff, #cb7ffe);
  width: 4rpx;
  height: 23rpx;
}

.orange .type_tip {
  background-image: linear-gradient(to top, #fc5800, #fc5800);
}

.rest-wrap {
  font-size: 24rpx;
  padding-top: 20rpx;
  padding-left: 26rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .withdraw-all {
    color: rgb(12, 24, 108);
    text-decoration: underline;
    margin-left: 12rpx;
  }
}
</style>
