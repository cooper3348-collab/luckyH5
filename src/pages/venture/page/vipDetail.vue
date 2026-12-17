<template>
  <view class="f-col  pt-[24rpx]">
    <view class="f-row j-s-e fz-15 f-a-c px-[24rpx]  py-[20rpx] w-[100%]"
          @tap.stop="toggleInfoDebounce()">
      <view class="f-row f-a-c">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
        {{ $t('下级基本信息') }}
      </view>
      <view class="f-row f-cc pr-[30rpx]">
        <nut-icon name="triangle-down" size="32rpx" v-if="!showInfo"/>
        <nut-icon name="triangle-up" size="32rpx" v-else/>
      </view>
    </view>
    <view class="bg-[#dbe1f0] h-[2rpx]  w-[699rpx] mx-[auto]"/>
    <nut-transition :show="showInfo" name="fade-left">
      <view class="f-row w-[100%] fz-12 text-[#3f4451] mt-[62rpx] pl-[55rpx] j-s-e pr-[24rpx]" v-if="showInfo">
        <view class="f-col ">
          <view class="f-row f-a-c fz-13">
            <view>{{ t('会员UID:') }}</view>
            <view class="ml-[45rpx]">{{ userInfo.Id }}</view>
            <view class="fz-10 px-[15rpx] py-[8rpx] rounded-[6rpx]  ml-[25rpx] mr-[35rpx] text-[white]" :class="typeInt==2?'typeBtn1':'typeBtn'">
              {{ type }}
            </view>
            <umy-img src="@/static/venture/coop_copy.png" class="w-[37rpx]" @tap="copy"/>
          </view>
          <view class="f-row f-a-c fz-13 mt-[35rpx]">
            <view>{{ t('最后登录:') }}</view>
            <view class="ml-[38rpx]">{{ userInfo.LastLoginTime }}</view>
          </view>
          <view class="f-row f-a-c fz-13 mt-[35rpx]">
            <view>{{ t('注册时间:') }}</view>
            <view class="ml-[38rpx]">{{ userInfo.CreatedAt }}</view>
          </view>
          <view class="f-row f-a-c fz-13 mt-[35rpx]">
            <view>{{ t('钱包余额:') }}</view>
            <view class="ml-[38rpx]">{{ userInfo.Balance }}</view>
          </view>
        </view>
        <umy-img :src="imgSrc(userInfo.Head)" defaultImg="@/static/lottery/me/head/0.png" class="w-[65rpx] h-[65rpx]"/>
      </view>
      <view class="bg-[#dbe1f0] h-[2rpx]  w-[699rpx] mt-[33rpx] mx-[auto]" v-if="showInfo"/>
      <view class="f-col fz-12 ml-[55rpx]" v-if="showInfo">
        <view class="p-r f-row  mt-[36rpx]">
          <view class="f-row">
            <view class="text-[#242428]">{{t('存款金额:')}}</view>
            <view class="text-[#49494b] ml-[30rpx]">{{userInfo.RchgTotalAmount}}</view>
          </view>
          <view class="p-a left-[354rpx] f-row">
            <view class="text-[#242428]">{{t('提款金额:')}}</view>
            <view class="text-[#49494b] ml-[30rpx]">{{userInfo.WdTotalAmount}}</view>
          </view>
        </view>
        <view class="p-r f-row  mt-[36rpx]">
          <view class="f-row">
            <view class="text-[#242428]">{{t('代充金额:')}}</view>
            <view class="text-[#49494b] ml-[30rpx]">{{userInfo.RechargeBalance}}</view>
          </view>
          <view class="p-a left-[354rpx] f-row">
            <view class="text-[#242428]">{{t('返水金额:')}}</view>
            <view class="text-[#49494b] ml-[30rpx]">{{userInfo.RebateAmount}}</view>
          </view>
        </view>
        <view class="p-r f-row  mt-[36rpx]">
          <view class="f-row">
            <view class="text-[#242428]">{{t('有效投注:')}}</view>
            <view class="text-[#49494b] ml-[30rpx]">{{userInfo.ValidBetAmount}}</view>
          </view>
          <view class="p-a left-[354rpx] f-row">
            <view class="text-[#242428]">{{t('总投注额:')}}</view>
            <view class="text-[#49494b] ml-[30rpx]">{{userInfo.BetAmount}}</view>
          </view>
        </view>
        <view class="p-r f-row  mt-[36rpx]">
          <view class="f-row">
            <view class="text-[#242428]">{{t('今日输赢:')}}</view>
            <view class="text-[#49494b] ml-[30rpx]">{{userInfo.TodayProfitAmount}}</view>
          </view>
          <view class="p-a left-[354rpx] f-row">
            <view class="text-[#242428]">{{t('总输赢额:')}}</view>
            <view class="text-[#49494b] ml-[30rpx]">{{userInfo.TotalProfitAmount}}</view>
          </view>
        </view>
      </view>
      <view class="bg-[#dbe1f0] h-[2rpx]  w-[699rpx] mt-[33rpx] mx-[auto]" v-if="showInfo"/>
    </nut-transition>

    <view class="f-row j-s-e fz-15 f-a-c px-[24rpx]  py-[20rpx] w-[100%] mt-[50rpx]"
          @tap.stop="toggleDetailInfoDebounce()">
      <view class="f-row f-a-c">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
        {{ $t('游戏记录') }}
      </view>
      <view class="f-row f-cc pr-[30rpx]">
        <nut-icon name="triangle-down" size="32rpx" v-if="!showDetail"/>
        <nut-icon name="triangle-up" size="32rpx" v-else/>
      </view>
    </view>
    <nut-transition :show="showDetail" name="fade-left" >
      <Childlist class="h-[calc(var(--layout-nonav-view-h)-246rpx)]" :Sub="SubUid" :name="demo1.names" :value="demo1.value" :is-sub="true" @show="demo1.visible=true" v-if="SubUid"/>
    </nut-transition>
    <umy-game_type :show="demo1.visible" :lottery="true"  @close="demo1.visible=false" @change="events.change"/>
<!--    <nut-cascader-->
<!--        :title="t('游戏分类选择')"-->
<!--        v-model:visible="demo1.visible"-->
<!--        v-model="demo1.value"-->
<!--        @change="events.change"-->
<!--        @pathChange="events.pathChange"-->
<!--        :options="demo1.options"-->
<!--    ></nut-cascader>-->
  </view>
</template>

<script setup lang="ts">
import UmyPayPassWord from '@/components/umy-payPassWord.vue';
import {h, inject, onMounted, reactive, type Ref, ref, watch} from "vue";
import {
  userTransferBalance, transferBalancePage, transferRechargeBalance, coopSubPage, transferSubBalance,
  getUserCoopInfo
} from "@/api/coop";
import {useUser} from "@/store";
import {t} from "@/i18n";
import {onShow} from "@dcloudio/uni-app";
import {formatDateTime} from "@/utils/time";
import {imgSrc} from "@/api/axios";
import Childlist from "@/pages/venture/page/childlist.vue";

const dateTime = ref([]);
const showInfo = ref(true)
const showDetail = ref(false)
const mUser = useUser();
const userInfo = ref({} as any)
const type = ref('')
const typeInt = ref(1)
const SubUid=ref(0)
const events = {
  change(value: any[]) {
    demo1.visible=false
    console.log(value)
    demo1.names = (value || []).map((r) => r.ShowName).join('-');
    if(value[1].Code=='All'){
      demo1.value =[value[0].Code,""]
    }else{
      demo1.value = (value || []).map((r) => r.Code);
    }
  },
  pathChange(...args: any) {

  }
};
const demo1 = reactive({
  visible: false,
  value: [] as string[],
  names: '' as string,
  page: 1,
  options: [] as { value: string; text: string; children: { value?: string; text: string }[] }[]
});
const data = reactive<{
  Currency: string; // 币种
  StartTime?: string; // 开始时间
  EndTime?: string; // 结束时间
  Page: { Idx: number; Size: number };
}>({
  Currency: mUser.user.Currency,
  Page: {Idx: 1, Size: 20}
});
const getData = () => {
  if (!mUser.isLogin) return;
  type.value = uni.getStorageSync('vipDetail').Typ == 1 ? t('直属') : t('团队')
  typeInt.value=uni.getStorageSync('vipDetail').Typ
  getUserCoopInfo({SubUid: uni.getStorageSync('vipDetail').Uid}).then(res => {
    userInfo.value = res.data
    SubUid.value=  res.data.Id
  })
  getOrder()
}
const copy=()=>{
  uni.setClipboardData({
    data: userInfo.value.Id+"",
    success: function () {
     uni.showToast({
       title:t('复制成功')
     })
    }
  });
}
let toggleTimer: number | null = null

function toggleInfoDebounce() {
  // 防止连续触发
  if (toggleTimer) {
    clearTimeout(toggleTimer)
    toggleTimer = null
  }

  toggleTimer = setTimeout(() => {
    showInfo.value = !showInfo.value
    toggleTimer = null
    showDetail.value=false
  }, 250) // 200~300ms 最稳，和动画时长接近
}

let toggleTimer1: number | null = null

function toggleDetailInfoDebounce() {
  // 防止连续触发
  if (toggleTimer1) {
    clearTimeout(toggleTimer1)
    toggleTimer1 = null
  }

  toggleTimer1 = setTimeout(() => {
    showDetail.value = !showDetail.value
    toggleTimer1 = null
    showInfo.value=false
  }, 250) // 200~300ms 最稳，和动画时长接近
}
function getOrder(Idx = 1) {
  if (data.Page.Idx != Idx) {
    data.Page.Idx = Idx;
  }
  data.EndTime = dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined;
  data.StartTime = dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined;
  data.Currency = mUser.user.Currency;
  uni.showLoading();
  transferBalancePage(data)
      .then((X) => {
        console.log(X);
        if (X.status.Code == 'ES_1000') {
          state.data = X.data.Rows || [];
          state.total = X.data.Total || 0;
        }
      })
      .finally(() => {
        uni.hideLoading();
      });
}

onMounted(async () => {
  SubUid.value=uni.getStorageSync('vipDetail').Uid
  console.log(SubUid.value)
})

onShow(() => {
  getData()
});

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
        return h('span', {class: 'amount'}, record.Amount);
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

</script>

<style lang="scss" scoped>
.btn {
  background-image: linear-gradient(to top, #8f2cf5, #8f2cf5);
}
.orange .btn {
  background-image: linear-gradient(to top, #f26d25, #f94b22);
}

.typeBtn {
  background-image: linear-gradient(to top, #d61919, #f49595);
}
.typeBtn1 {
  background-image: linear-gradient(to top, #58c8f6, #429aec);
}
:deep(.nut-table__nodata) {
  height: auto !important;
}
:deep(.nut-popup) {
  --nut-white: #fff !important;
}
:deep(.nut-popover-content-group){
  font-size: 20rpx;
  padding: 20rpx;
}
</style>
