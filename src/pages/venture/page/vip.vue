<template>
  <view class="f-col bg-[white]">
    <view class="f-row f-cc py-[10rpx] ">
      <view v-for="value in typItems" :key="value.id" @tap="typ = value.id"
        :class="{ 'bg-[var(--theme-color)] !text-[#fff]': value.id == typ }"
        class="f-row f-cc w-[120rpx] mx-[12rpx] text-[#888] h-[42rpx] fz-14 font-[500] rounded-[20rpx]">
        {{ $t(value.text) }}
      </view>
    </view>
    <view class="f-row fz-15 h-[62rpx] f-a-c px-[26rpx] j-s-e text-[#404565] section-title"
      @tap.stop="toggleInfoDebounce()">
      <view class="f-row f-a-c">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[#fc5800]"></view>
        <view>{{ $t('下级概览') }}</view>
      </view>
      <view class="f-row f-cc ">
        <nut-icon name="triangle-down" size="32rpx" v-if="!showInfo" />
        <nut-icon name="triangle-up" size="32rpx" v-else />
      </view>
    </view>
    <nut-transition :show="showInfo" name="fade-left">
      <view class="f-row f-w f-a-c border-[#dbe1f0] mx-[26rpx]"
        :class="index != mLayout.length - 1 ? 'border-b-[1px] ' : ''" v-for="(value, index) in mLayout"
        :key="JSON.stringify(value)">
        <view class="f-col f-cc flex-1 py-[30rpx] fz-12 text-[#404565]" v-for="val in value" :key="val.key">
          <template v-if="val.key == 'MonthValidActiveCnt'">
            <nut-popover v-model:visible="showTip" location="top" theme="dark" :offset="[0, 80]">
              <template #reference>
                <view class="f-col f-cc">
                  <span class="stat-label">{{ $t(val.keyName) }}</span>
                  <span>{{ mStatistic[val.key] || 0 }}</span>
                  <span class="text-[#6193f8]">{{ $t('点击查看') }}</span>
                </view>
              </template>
              <template #content>
                <view class="f-col  text-[white] fz-12 w-[350rpx] f-a-c py-[20rpx]">
                  <view v-for="item in mStatistic['MonthActiveList'] || []" :key="item.DateStr">{{ item.DateStr + ':' +
                    item.Cnt }}</view>
                </view>
              </template>
            </nut-popover>
          </template>
          <template v-else>
            <span class="stat-label">
              {{ $t(val.keyName) }}
            </span>
            <span class="amount fz-13">{{ mStatistic[val.key] || 0 }}</span>
          </template>
        </view>
      </view>
    </nut-transition>

    <view class="w-[100%] bg-[#F6F7FA] h-[13rpx]" />
    <view class="f-row fz-15 h-[62rpx] f-a-c px-[26rpx] j-s-e  text-[#404565] section-title"
      @tap.stop="toggleDetailInfoDebounce()">
      <view class="f-row f-a-c">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[#fc5800]"></view>
        <view> {{ $t('下级成员列表') }}</view>
      </view>
      <view class="f-row f-cc ">
        <nut-icon name="triangle-down" size="32rpx" v-if="!showDetail" />
        <nut-icon name="triangle-up" size="32rpx" v-else />
      </view>
    </view>
    <nut-transition :show="showDetail" name="fade-left" :class="{ 'anim-done': animDone }"
      @animationend="animDone = true">
      <vip-bottom v-for="value in typItems" :type="value.id" v-show="value.id == typ" @goDetail="goDetail"
        @goRebate="goRebate" @showNav="setShow" />
    </nut-transition>

  </view>
</template>

<script setup lang="ts">
defineOptions({ name: 'VentureVip' })
import { coopStatistics, coopSubPage } from '@/api/coop';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { onShow } from '@dcloudio/uni-app';
import { h, reactive, ref, watch, computed, inject, type Ref, onMounted } from 'vue';
import VipBottom from "@/pages/venture/component/vipBottom.vue";
const showTip = ref(false);
const navCode = inject<Ref<string>>('navCode');
const navTitle = inject<Ref<string>>('headTitle');
const showInfo = ref(true)
const showDetail = ref(true)
const animDone = ref(false)
watch(showDetail, () => { animDone.value = false })
const emit = defineEmits(['showNav'])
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
  }, 250) // 200~300ms 最稳，和动画时长接近
}
let toggleTimer1: number | null = null
const setShow = (isShow: boolean) => {
  emit('showNav', isShow)
}
function toggleDetailInfoDebounce() {
  // 防止连续触发
  if (toggleTimer1) {
    clearTimeout(toggleTimer1)
    toggleTimer1 = null
  }

  toggleTimer1 = setTimeout(() => {
    showDetail.value = !showDetail.value
    toggleTimer1 = null
  }, 250) // 200~300ms 最稳，和动画时长接近
}

function goDetail(item) {

  navCode.value = 'vipDetail'
  navTitle.value = item.Typ == 1 ? '<t=直属成员详情' : '<t=团队成员详情'
  uni.setStorageSync('vipDetail', item)
}
function goRebate(item) {
  navCode.value = 'vipRebate'
  navTitle.value = '<t=修改提成比例'
  uni.setStorageSync('vipRebate', item)
}
const typItems = [
  { id: 0, text: '<t=全部' },
  { id: 1, text: '<t=直属' },
  { id: 2, text: '<t=团队' }
];
const state = reactive({
  columns: [
    {
      title: t('UID'),
      align: 'center',
      key: 'Uid',
      stylecolumn: 'font-size:24rpx;border:unset;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap; background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;',
      render: (record: any) => {
        return h('span', { class: 'amount' }, record.Uid);
      }
    },
    {
      align: 'center',
      title: t('类型'),
      stylecolumn: 'font-size:24rpx;white-space: nowrap;border:unset;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx',
      key: 'Typ',
      render: (record: any) => {
        return h('span', { class: 'amount' }, record.Typ == 1 ? t('直属') : t('团队'));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border:unset;white-space: nowrap;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx',
      title: t('存款(元)'),
      sorter: true,
      key: 'RcghAmount',
      render: (record: any) => {
        return h('span', { class: record.RcghAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, (record.RcghAmount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border:unset;white-space: nowrap;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx',
      title: t('提款(元)'),
      key: 'WithdrawAmount',
      sorter: true,
      render: (record: any) => {
        return h('span', { class: record.WithdrawAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, (record.WithdrawAmount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border:unset;white-space: nowrap;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;',
      title: t('有效投注(元)'),
      key: 'BetAmount',
      sorter: true,
      render: (record: any) => {
        return h('span', { class: record.BetAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, (record.BetAmount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border:unset;white-space: nowrap;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx',
      title: t('输赢(元)'),
      sorter: true,
      key: 'PofitAmount',
      render: (record: any) => {
        return h('span', {
          class: record.PofitAmount > 0 ? 'amount text-[red]' : 'amount text-[green]',
        }, (record.PofitAmount));
      }
    },
    {
      align: 'center',
      title: t('最后登录'),
      stylecolumn: 'font-size:24rpx;white-space:nowrap;border:unset;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space:nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;',
      key: 'LastLoginTime'
    },
    {
      title: t('注册时间'),
      align: 'center',
      key: 'CreatedAt',
      stylecolumn: 'font-size:24rpx;white-space:nowrap;border:unset;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space:nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border:unset;white-space: nowrap;padding-top:15rpx;padding-bottom:15rpx;align-content:center;padding-left:20rpx;padding-right:20rpx',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;',
      title: t('操作'),
      key: 'PofitAmount',
      render: (record: any) => {
        return h('span', {
          class: 'text-[var(--theme-color)]',
          onClick: () => {
            goDetail(record)
          }
        }, t('查看详情'));
      }
    },
  ],
  data: [],
  total: 0,
  currentPage: 1
});
const typ = ref(0);
const mUser = useUser();
const mLayout = [
  [
    { key: 'SubUidCnt', keyName: '<t=下级成员' },
    { key: 'MonthAddCnt', keyName: '<t=本月新增' },
    { key: 'MonthActiveCnt', keyName: '<t=本月活跃' }
  ],
  [
    { key: 'MonthValidActiveCnt', keyName: '<t=本期有效活跃' },
    { key: 'TodayAddCnt', keyName: '<t=今日新增' },
    { key: 'TodayActiveCnt', keyName: '<t=今日活跃' }
  ],
  [
    { key: 'MonthRcghAmount', keyName: '<t=本月充值（元）' },
    { key: 'TodayRcghAmount', keyName: '<t=今日充值（元）' }
  ]
];


function getCoopSubPage(Idx = 1) {

}

const mStatistic = ref<any>({});
function getStatistic() {
  if (!mUser.isLogin) return;
  coopStatistics({ Typ: typ.value, Currency: mUser.user.Currency }).then((res) => {
    if (res.status.Code == 'ES_1000') {
      mStatistic.value = res.data;
    }
  });
}

onShow(async () => {
  if (!mUser.isLogin) return;
  await mUser.apiUser();
  getStatistic();
});

watch(
  () => [typ.value, mUser.user.Currency],
  () => {
    getStatistic();
    getCoopSubPage(1);
  }
);

watch(
  () => state.currentPage,
  (page) => {
    if (page) {

    }
  }
);
</script>

<style lang="scss" scoped>
:deep(.nut-table__nodata) {
  height: auto !important;
}



/* 动画结束后清掉 transform，避免成为内部 position:fixed 的包含块 */
.anim-done {
  transform: none !important;
  animation: none !important;
}

.orange .section-title,
.orange .section-title view {
  color: #383838 !important;
}

.orange .stat-label {
  color: #949494 !important;
}

.orange .amount {
  color: #333333 !important;
}
</style>
