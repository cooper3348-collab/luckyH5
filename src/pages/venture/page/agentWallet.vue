<template>
  <view class="f-col f-a-c pt-[24rpx] bg-[white] h-[100%]">
    <view class="f-row j-s-e fz-14 f-a-c px-[28rpx]  py-[20rpx] w-[100%] text-[#404565]"
      @tap.stop="showWallet = !showWallet, showDetail = false">
      <view class="f-row f-a-c">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
        {{ $t('钱包管理') }}
      </view>
      <view class="f-row f-cc ">
        <nut-icon name="triangle-down" size="32rpx" v-if="!showWallet" />
        <nut-icon name="triangle-up" size="32rpx" v-else />
      </view>
    </view>
    <view class="f-row w-[100%] fz-12 text-[#3f4451] mt-[62rpx]" v-if="showWallet">
<!--      <view class="f-col flex-1 f-j-c f-cc">-->
<!--        <view class="font-[700]">{{ $t('钱包余额') }}</view>-->
<!--        <view class="my-[37rpx]">{{ balance.RechargeBalance }}</view>-->
<!--        <view class="btn rounded-[16rpx] text-[white] px-[18rpx] py-[18rpx]" @tap.stop="clickSHowTop">{{ $t('钱包充值') }}-->
<!--        </view>-->
<!--      </view>-->
      <view class="f-col flex-1 f-j-c  f-cc">
        <view class="font-[700]">{{ $t('本月代充金额') }}</view>
        <view class="my-[37rpx]">{{ balance.Amount }}</view>
        <view class="btn rounded-[16rpx] text-[white] px-[18rpx] py-[18rpx] " @tap.stop="clickRecharge">{{
          $t('下级代充') }}</view>
      </view>
      <view class="f-col flex-1 f-j-c  f-cc">
        <view class="font-[700]">{{ $t('本月代充次数') }}</view>
        <view class="my-[37rpx]">{{ balance.Cnt }}</view>
        <view class="btn rounded-[16rpx] text-[white] px-[18rpx] py-[18rpx] fz-12" @tap.stop="handleTap">{{ $t('代充详情')
          }}</view>
      </view>
    </view>
    <view class="bg-[#dbe1f0] h-[2rpx] mt-[50rpx] w-[699rpx]" />
    <view class="f-row j-s-e fz-14 text-[#404565] f-a-c px-[28rpx]  py-[26rpx] w-[100%] mt-[50rpx]"
      @tap.stop="showDetail = !showDetail, showWallet = false">
      <view class="f-row f-a-c">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
        {{ $t('代充记录') }}
      </view>
      <view class="f-row f-cc">
        <nut-icon name="triangle-down" size="32rpx" v-if="!showDetail" />
        <nut-icon name="triangle-up" size="32rpx" v-else />
      </view>
    </view>
    <agent-record class="w-[100%] flex-1" v-if="showDetail"/>
<!--    <view class="f-col w-[100%]" v-if="showDetail">-->
<!--      <view class="f-row f-a-c j-s-e mt-[10rpx]">-->
<!--        <umy-date v-model="dateTime" class="w-[100%]" />-->
<!--      </view>-->
<!--      &lt;!&ndash;      <view class="mt-[31rpx] mb-[31rpx] fz-14 text-[#3f4451] ml-[50rpx] font-[700]">{{$t('充值方式')}}</view>&ndash;&gt;-->
<!--      <view>-->

<!--      </view>-->
<!--      <view class="w-[100%]">-->
<!--        <nut-table bordered :columns="state.columns" custom-class="min-h-[300rpx]" :data="state.data">-->
<!--          <template #nodata>-->
<!--            <view class="pt-[240rpx]">-->
<!--              <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]" />-->
<!--            </view>-->
<!--          </template>-->
<!--        </nut-table>-->
<!--      </view>-->
<!--      <view class="w-[100%] f-row f-cc" v-if="state.total > 20">-->
<!--        <nut-pagination v-model="state.currentPage" :total-items="state.total" :show-page-size="7" :items-per-page="20"-->
<!--          @change="-->
<!--            (page) => {-->
<!--              getOrder();-->
<!--            }-->
<!--          " force-ellipses />-->
<!--      </view>-->
<!--    </view>-->
    <nut-popup v-model:visible="showTopUp" safe-area-inset-bottom @close="showTopUp = false"
      pop-class=" w-[526rpx] !p-[0]" round>
      <view class="f-col  bg-[white]  f-a-c">
        <view class="f-col text-[#000] bg-[white] px-[37rpx] f-a-c">
          <view class="bg-[var(--theme-color)] w-[214rpx] h-[8rpx] mx-[auto]" />
          <view class="fz-16 text-[#323232] mt-[22rpx]">{{ $t('代充钱包充值') }}</view>
          <view class="fz-10 text-[#99a0b3] mt-[14rpx]">{{ $t('请输入代充钱包充值金额') }}</view>
          <nut-input v-model="amount" :border="false" placeholder-style="color:#72798a63" input-style="padding: 20rpx;"
            :placeholder="mUser.user.Unit + t('请输入充值金额')" />
          <view class="bg-[#80828b] opacity-15 mt-[-15rpx] w-[409rpx] h-[2rpx]" />
          <view class="f-row j-s-e w-[100%] mt-[26rpx]">
            <view class="f-row text-[#8490b0] fz-10 f-a-c">
              {{ $t('主账户余额') }}
              <b v-numfmt="mUser.getWalletItem().Balance" class="text-[#a65af6]" />
            </view>
            <view class="text-[#a65af6] fz-10" @tap.stop="amount = mUser.getWalletItem().Balance">{{ $t('全部转入') }}</view>
          </view>
          <view class="fz-10 text-[#dc3030] my-[30rpx]">{{ $t('提醒：一旦转入无法转出，仅可用于下级代充') }}</view>
        </view>
        <view class="f-row fz-16  w-[100%]">
          <view class="flex-1 text-[#606060] text-center bg-[#eef0f8] pt-[33rpx] pb-[30rpx]"
            @tap.stop="showTopUp = false">
            {{ $t('取消') }}</view>
          <view class="flex-1 text-[white] text-center bg-[var(--theme-color)] pt-[33rpx] pb-[30rpx]"
            @tap.stop="recharge">
            {{ $t('转入') }}</view>
        </view>
      </view>
    </nut-popup>
    <nut-popup v-model:visible="showTopRecharge" safe-area-inset-bottom @close="showTopRecharge = false"
      pop-class=" w-[526rpx] !p-[0]" round>
      <view class="f-col  bg-[white]  f-a-c">
        <view class="f-col text-[#000] bg-[white] px-[37rpx] ">
          <view class="bg-[var(--theme-color)] w-[214rpx] h-[8rpx] mx-[auto]" />
          <view class="fz-16 text-[#323232] mt-[22rpx] mx-[auto]">{{ $t('代充充值') }}</view>
          <view class="fz-12 text-[#000] mt-[42rpx] ml-[0]">{{ $t('下级UID') }}</view>
          <nut-input v-model="uidVip" :border="false" placeholder-style="color:#72798a63" input-style="padding: 20rpx;"
            :placeholder="t('请输入下级UID')" @blur="getCoopSubPage" />
          <view class="bg-[#80828b] opacity-15 mt-[-15rpx] w-[409rpx] h-[2rpx]" />
          <view class="f-row fz-10 text-[#8490b0] mt-[30rpx] f-a-c">
            <view>{{ $t('UID:') }}</view>
            <view>{{ name }}</view>
            <view class="ml-[20rpx]">{{ $t('类型:') }}</view>
            <view>{{ type }}</view>
          </view>
          <view class="fz-12 text-[#000] mt-[48rpx]">{{ $t('代充金额') }}</view>
          <nut-input v-model="userAmount" :border="false" placeholder-style="color:#72798a63"
            input-style="padding: 20rpx;" :placeholder="mUser.user.Unit + t('请输入充值金额')" />
          <view class="bg-[#80828b] opacity-15 mt-[-15rpx] w-[409rpx] h-[2rpx]" />
<!--          <view class="f-row w-[100%] mt-[26rpx] mb-[60rpx]">-->
<!--            <view class="f-row text-[#8490b0] fz-10 f-a-c">-->
<!--              {{ $t('代充钱包余额') }}-->
<!--              <b v-numfmt="balance.RechargeBalance" class="text-[#a65af6]" />-->
<!--            </view>-->
<!--          </view>-->
        </view>
        <view class="f-row fz-16  w-[100%]">
          <view class="flex-1 text-[#606060] text-center bg-[#eef0f8] pt-[33rpx] pb-[30rpx]"
            @tap.stop="showTopRecharge = false">{{ $t('取消') }}</view>
          <view class="flex-1 text-[white] text-center bg-[var(--theme-color)] pt-[33rpx] pb-[30rpx]"
            :class="{ 'opacity-50': checkingSub }" @tap.stop="goTransferSubBalance">{{ $t('充值') }}</view>
        </view>
      </view>
    </nut-popup>
    <UmyPayPassWord v-if="showPasswordInput" :visible="showPasswordInput" :rechargeAmount="mUser.user.Unit + amount"
      :rechargeDesc="t('代充钱包充值')" :password-length="6" @confirm="handlePasswordComplete"
      @close="showPasswordInput = false" />
  </view>
</template>

<script setup lang="ts">
import UmyPayPassWord from '@/components/umy-payPassWord.vue';
import { h, inject, reactive, type Ref, ref, watch } from "vue";
import {
  userTransferBalance, transferBalancePage, transferRechargeBalance, coopSubPage, transferSubBalance,
  userTransferSubBalancePage
} from "@/api/coop";
import { useUser } from "@/store";
import { t } from "@/i18n";
import { onShow } from "@dcloudio/uni-app";
import { formatDateTime } from "@/utils/time";
import {formatWinFail} from "@/directive/numfmt";
import {checkWithdrawPassword, hasWithdrawPassword} from "@/api/user";
import {goRoute} from "@/utils/route";
import AgentRecord from "@/pages/venture/page/agentRecord.vue";
const dateTime = ref([]);
const showWallet = ref(true)
const showDetail = ref(false)
const hasPwd = ref(false)
const mUser = useUser();
const balance = ref({} as any)
const showTopUp = ref(false)
const showTopRecharge = ref(false)
const amount = ref('')
const userAmount = ref('')
const uidVip = ref('')
const name = ref('')
const type = ref('')
const showPasswordInput = ref(false)
const isRecharge=ref(false)
const canTran=ref(false)
const checkingSub = ref(false) // 下级 UID 校验请求进行中
let checkSeq = 0
const submitting = ref(false) // 请求进行中时禁止重复提交，防止卡顿期间多次点击导致重复转账
const data = reactive<{
  Currency: string; // 币种
  StartTime?: string; // 开始时间
  EndTime?: string; // 结束时间
  Page: { Idx: number; Size: number };
}>({
  Currency: mUser.user.Currency,
  Page: { Idx: 1, Size: 20 }
});
const getData = () => {
  if (!mUser.isLogin) return;
  userTransferBalance({ Currency: mUser.user.Currency }).then(res => {
    balance.value = res.data
  })
  getOrder()
}
function handlePasswordComplete(password: any) {
  if (submitting.value) return
  submitting.value = true
  uni.showLoading({ mask: true })
  const unlock = () => {
    submitting.value = false
    uni.hideLoading()
  }
  if(isRecharge.value){
    recharge_subbmit(password, () => {
      showPasswordInput.value = false
      unlock()
    })
  }else{
    checkWithdrawPassword({
      WithdrawPass:password,
    }).then((res)=>{
      if (res.status.Code == 'ES_1000') {
        return transferSubBalance({
          Currency: mUser.user.Currency,
          Amount: userAmount.value,
          UserAccount: uidVip.value,
          WithdrawPassword:password
        }).then((x) => {
          if (x.status.Code == 'ES_1000') {
            showTopRecharge.value = false
            uidVip.value = ''
            userAmount.value = ''
            uni.showToast({ title: t('充值成功'), mask: true });
            getData()
          } else {
            uni.showToast({ title: x.status.Msg, icon: 'none' })
          }
          showPasswordInput.value = false
          showTopRecharge.value = false
        })
      }else{
        uni.showToast({ title: res.status.Msg, mask: true,icon:"error" });
      }

    }).finally(unlock)
  }

}


function getOrder(Idx = 1) {
  if (data.Page.Idx != Idx) {
    data.Page.Idx = Idx;
  }
  data.EndTime = dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined;
  data.StartTime = dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined;
  data.Currency = mUser.user.Currency;
  uni.showLoading();
  userTransferSubBalancePage(data)
    .then((X) => {
      if (X.status.Code == 'ES_1000') {
        state.data = X.data.Rows || [];
        state.total = X.data.Total || 0;
      }
    })
    .finally(() => {
      uni.hideLoading();
    });
}
onShow(() => {
  getData()
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = res.data.HasWithdrawPass;
    }
  });
});

watch(
  () => mUser.user.Currency,
  () => {
    getData();
  }
);
const recharge = () => {
  if (submitting.value) return
  if (amount.value == '') {
    uni.showToast({ title: t('请输入充值金额'), icon: 'none' })
    return
  }
  isRecharge.value=true
  showPasswordInput.value = true
}
const recharge_subbmit = (password, fn) => {
  transferRechargeBalance({
    Currency: mUser.user.Currency,
    Amount: amount.value,
    WithdrawPassword: password
  }).then((x) => {
    if (x.status.Code == 'ES_1000') {
      showTopUp.value = false
      amount.value = ''
      uni.showToast({ title: t('代充记录'), mask: true });
      getData()
      mUser.apiWallet()
    } else {
      uni.showToast({ title: x.status.Msg, icon: 'none' })
    }
  }).finally(() => {
    fn()
  })
}
const goTransferSubBalance = () => {
  if (submitting.value) return
  if (checkingSub.value) {
    uni.showToast({ title: t('正在校验UID，请稍候'), icon: 'none' })
    return
  }
  if (uidVip.value == '') {
    uni.showToast({ title: t('请输入下级UID'), icon: 'none' })
    return
  }
  if(!canTran.value){
    uni.showToast({ title: t('该UID不是你的下级直属用户'), icon: 'none' })
    return
  }
  if (userAmount.value == '') {
    uni.showToast({ title: t('请输入充值金额'), icon: 'none' })
    return
  }
  showPasswordInput.value = true
  isRecharge.value=false
  amount.value=userAmount.value
}
const state = reactive({
  columns: [
    {
      title: t('时间'),
      align: 'center',
      key: 'CreatedAt',
      stylecolumn: 'font-size:22rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:22rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx '
      //   stylecolumn: 'font-size:10px;color:blue;'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:22rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:22rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',

      title: t('充值金额'),
      key: 'Amount',
      render: (record: any) => {
        return h('span', {class:record.Amount>0?'amount text-[red]':'amount text-[green]'},formatWinFail(record.Amount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:22rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:22rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      title: t('备注'),
      key: 'Remark',
    }
  ],
  data: [],
  total: 0,
  currentPage: 1,
  data2: {} as any,
});
const navCode = inject<Ref<string>>('navCode');
const navTitle = inject<Ref<string>>('headTitle');
function handleTap() {
  navCode.value = 'agentRecord'
  navTitle.value = '<t=代充记录'
  uni.setStorageSync('agentRecord', 2)
}

function clickRecharge() {
  if(!hasPwd.value){
    uni
        .showModal({
          title: '温馨提醒',
          content: t('您需要先设定提现密码'),
          confirmText: t('去设定'),
          showCancel: true
        })
        .then(({ confirm }) => {
          if (confirm){
            goRoute({
              url:'/pages/me/menu?name=modifyPassword&type=withdraw'
            })
          };
        });
    return
  }
  showTopRecharge.value = true
}

function clickSHowTop(){
  if(!hasPwd.value){
    uni
        .showModal({
          title: '温馨提醒',
          content: t('您需要先设定提现密码'),
          confirmText: t('去设定'),
          showCancel: true
        })
        .then(({ confirm }) => {
          if (confirm){
            goRoute({
              url:'/pages/me/menu?name=modifyPassword&type=withdraw'
            })
          };
        });
    return
  }
  showTopUp.value = true
}
function getCoopSubPage() {
  if (uidVip.value == '') {
    return
  }
  const seq = ++checkSeq
  checkingSub.value = true
  canTran.value = false
  uni.showLoading();
  type.value = ""
  name.value = ""
  coopSubPage({
    Currency: mUser.user.Currency,
    Uid: parseInt(uidVip.value||'0'),
    Page: { Idx: 1, Size: 20 }
  })
    .then((res: any) => {
      if (seq !== checkSeq) return
      if (res.status.Code == 'ES_1000') {
        (res.data.Rows || []).filter(x=>x.Typ==1).map((x) => {
          console.log(x)
          type.value = x.Typ == 1 ? t('直属') : t('团队')
          name.value = x.Uid
        })
        if ((res.data.Rows || []).filter(x=>x.Typ==1).length == 0) {
          canTran.value=false
          uni.showToast({ title: t('该UID不是你的下级直属用户'), icon: 'none' });
        }else{
          canTran.value=true
        }
      } else {
        uni.showToast({ title: res.status.Msg, icon: 'none' })
      }
    })
    .finally(() => {
      if (seq === checkSeq) checkingSub.value = false
      uni.hideLoading();
    });

}

watch(uidVip, () => {
  checkSeq++
  canTran.value = false
  checkingSub.value = false
})

</script>

<style lang="scss" scoped>
.btn {
  background-image: linear-gradient(to top, #8f2cf5, #8f2cf5);
}
.orange .btn {
  background-image: linear-gradient(to top, #f26d25, #f94b22);
}
</style>
