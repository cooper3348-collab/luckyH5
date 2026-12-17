<template>
  <view class="f-col bg-[white] h-[100%] " :class="tabVal == 1 || tabVal == 2 ? ' pb-[var(--umy-nav-bottom)]' : ''">
    <!--    <view class="f-row h-[88rpx] w-[100%] j-auto px-[40rpx]">-->
    <!--      <view class="f-col f-cc h-[100%] fz-14 p-r text-[#9ca3bf]" @tap.stop="tabVal = tab.id" v-for="tab in tabs" :key="tab.id">-->
    <!--        <span :class="{ 'text-[var(&#45;&#45;theme-color)]': tab.id == tabVal }">{{ $t(tab.txt) }}</span>-->
    <!--        <view class="h-[8rpx] w-[100rpx] rounded-[4px] p-a bottom-[0]" :class="{ 'bg-[var(&#45;&#45;theme-color)]': tab.id == tabVal }"></view>-->
    <!--      </view>-->
    <!--    </view>-->
    <template v-if="tabVal == 1">
      <view class="f-row f-a-c j-s-e mt-[20rpx]">
        <umy-date v-model="dateTime" class="w-[100%]" sel="0" />
      </view>
      <view class="f-row f-a-c j-s-e px-[26rpx]" style="--theme-n-color-3: #eff0f7">
        <nut-cell :title="demo1.names || $t('游戏分类')" style="height: 78rpx;padding-top: 16rpx"
          @click="demo1.visible = true" is-link>
          <template #link>
            <view v-if="demo1.names" class="f-row f-cc w-[44rpx] h-[44rpx] bg-[#cccc] rounded-[40rpx]">
              <nut-icon name="close" :size="10" @click.stop="(demo1.names = ''), (demo1.value = [])" />
            </view>
          </template>
        </nut-cell>
        <view class="w-[10rpx]"></view>
        <nut-button type="primary" custom-color="#ebedf5"
          @tap="(demo1.value = []), events.change([], []), (dateTime = []), getCoopRptAgentGame()" class="!h-[78rpx]">
          <span class="text-[#000]">
            {{ $t('重置') }}
          </span>
        </nut-button>
        <view class="w-[10rpx]"></view>
        <nut-button type="primary" custom-color="var(--theme-color)" @tap.stop="getCoopRptAgentGame()"
          class="!h-[78rpx]">{{
            $t('查询') }}</nut-button>
      </view>
      <scroll-view scroll-y class="w-[100%] scrollBOX h-[calc(100%-346rpx)] bg-[var(--theme-n-color-2)] flex-1">
        <scroll-view scroll-x class="w-[100%] scrollBOX bg-[var(--theme-n-color-2)] flex-1">
          <nut-table bordered :columns="themedColumns" custom-class="min-h-[300rpx]" :data="state.data">
            <template #nodata>
              <view class="pt-[40rpx]">
                <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]" />
              </view>
            </template>
          </nut-table>
        </scroll-view>
      </scroll-view>
      <view class="w-[100%] f-row f-cc  shrink-0  bg-[var(--theme-n-color-2)]" v-if="state.total > 20">
        <nut-pagination v-model="state.currentPage" :total-items="state.total" :show-page-size="4" :items-per-page="20"
          @change="
            (page) => {
              getCoopRptAgentGame();
            }
          " force-ellipses />
      </view>
      <umy-game_type :show="demo1.visible" @close="demo1.visible = false" @change="events.change" />
    </template>
    <template v-else-if="tabVal == 2">
      <view class="f-row f-a-c j-s-e mt-[10rpx] mx-[26rpx] rounded-[10rpx] px-[20rpx] h-[88rpx] bg-[#eee]">
        <view class="f-row j-s-e f-a-c text-[#3f4451] w-[100%] py-[20rpx]" @tap="showDate = true">
          <view class="date-item custom-date">
            <view class="f-row f-a-c" v-if="date2Str"> {{ date2Str }} </view>
            <view v-else class="f-row f-a-c">
              {{ $t('请选择日期') }}
            </view>
          </view>
          <nut-icon name="triangle-down" size="32rpx" />
          <!-- <nut-icon v-else name="mask-close" size="32rpx" @click.stop="d" /> -->
        </view>
      </view>
      <view class="h-[27rpx] bg-[var(--theme-n-color-2)] mt-[26rpx]" />
      <view class="f-col w-[100%]">
        <view v-for="value in state.keys2" :key="value.txt"
          class="f-row f-a-c j-s-e mx-[26rpx] py-[24rpx] fz-12 text-[#5a5a68] border-b-1 border-[#e5eaf3]">
          <view class="fz-12">
            <span>{{ $t(value.txt) }}</span>
            <nut-popover v-if="value.tip != ''" v-model:visible="value.visible" theme="dark" :offset="[-12, 15]"
              custom-class="w-[500rpx] !fixed  z-[500]" location="top-start">
              <template #reference>
                <umy-img src="@/static/venture/ventrue_tip_icon.png" class="w-[24rpx] ml-[10rpx]"
                  @tap.stop="value.visible = true" />
              </template>
              <template #content>
                {{ value.tip }}
              </template>
            </nut-popover>
          </view>
          <view class="f-row f-a-c">
            <span class="text-[#E76575]" :class="value.key == 'EstimatedCommossion' ? '' : 'opacity-0'">{{
              state.data2.State == 0
                ? t("未发放") : state.data2.State == 1 ? t('未达标') : state.data2.State == 2 ? t('未派发') : state.data2.State ==
                  3 ?
                  t('已派发') : state.data2.State == 4 ? t('已废弃') : t('已挂账') }}</span>
            <span class="ml-[10rpx]">{{ state.data2[value.key] }}</span>
          </view>

        </view>
      </view>
    </template>
    <Childlist class="h-[100%]" v-else> </Childlist>
    <nut-popup v-model:visible="showDate" position="bottom" safe-area-inset-bottom>

      <umy-date-month v-model="currentDate" @cancel="showDate = false" :maxDate="new Date()"
        :minDate="new Date(new Date().setMonth(new Date().getMonth() - 2))" @confirm="onConfirm" />
    </nut-popup>

  </view>
</template>

<script setup lang="ts">
import { coopAgentCommissionOrder, coopRptAgentGame } from '@/api/coop';
import { t } from '@/i18n';
import { useTheme, useUser } from '@/store';
import { formatDate, formatDateStr, formatDateTime, shortcuts } from '@/utils/time';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { computed, h, reactive, ref, watch } from 'vue';
import Childlist from './childlist.vue';
import { formatWinFail } from "@/directive/numfmt";
import dayjs from "dayjs";
const mUser = useUser();
const props = defineProps<{ tap?: number }>();
const showDate = ref(false);
const currentDate = ref<Date>(new Date())
function onConfirm(e: Date) {
  date2Str.value = formatDateStr(e)
  showDate.value = false
}
const demo1 = reactive({
  visible: false,
  value: ['All', 'All'] as string[],
  names: t('全部-全部') as string,
});



const tabs = [
  { id: 1, txt: '<t=平台报表' },
  { id: 2, txt: '<t=佣金报表' },
  { id: 3, txt: '<t=游戏记录' } //'下级记录' }
];
const dateTime = ref(shortcuts(['day', 'yesterday', 'last7Days', 'last30Days'])[0].value());

const tabVal = ref(1);
const date2Str = ref<string>(formatDateStr(new Date()));
const state = reactive({
  columns: [
    {
      title: t('平台名称'),
      align: 'center',
      key: 'GameCodeName',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;white-space: nowrap; '
      //   stylecolumn: 'font-size:10px;color:blue;'
    },
    {
      align: 'center',
      title: t('游戏分类'),
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;white-space: nowrap; ',
      key: 'GameClassName'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;white-space:nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;white-space:nowrap; ',

      title: t('投注金额'),
      key: 'BetAmount',
      render: (record: any) => {
        return h('span', { class: record.BetAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, formatWinFail(record.BetAmount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;white-space:nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;white-space:nowrap; ',
      title: t('总输赢'),
      key: 'ProfitAmount',
      render: (record: any) => {
        return h('span', { class: record.ProfitAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, formatWinFail(record.ProfitAmount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;white-space:nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ;white-space:nowrap;',
      title: t('平台费用'),
      key: 'PlatformAmount',
      render: (record: any) => {
        return h('span', { class: record.PlatformAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, formatWinFail(record.PlatformAmount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;white-space:nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;white-space:nowrap; ',
      title: t('日期'),
      key: 'Date',
      render: (record: any) => {
        return h('span', formatDate(record.Date));
      }
    }
  ],
  data: [],
  total: 0,
  currentPage: 1,
  data2: {} as any,
  // EstimatedCommossion decimal.Decimal // 预估佣金=(本月净输赢+上月结余)*返佣比例
  //   LastMonthBalance    decimal.Decimal // 上月结余=上月净输赢

  //   NetAmount      decimal.Decimal // 总净输赢
  //   GrossAmount    decimal.Decimal // 总输赢
  //   PlatformAmount decimal.Decimal // 平台费用
  //   DiscountAmount decimal.Decimal // 优惠金额
  //   RebateAmount   decimal.Decimal // 返水金额
  //   HelpAmount     decimal.Decimal // 扶持费用
  //   BonusAmount    decimal.Decimal // 代理提成
  //   RechargeAmount decimal.Decimal // 充值金额
  //   WithdrawAmount decimal.Decimal // 提现金额
  //   InviteAmount   decimal.Decimal // 邀请奖励
  //   FundingAmount  decimal.Decimal // 资金费用

  //   Commossion decimal.Decimal // 佣金
  keys2: [
    { key: 'EstimatedCommossion', txt: '<t=预估佣金', tip: t('(本月净输赢+上月结余）* 返佣比例'), visible: false },
    { key: 'LastMonthBalance', txt: '<t=上月结余', tip: t('上月结余=上月净输赢-上月佣金=投注金额-派奖金额-平台费用-优惠活动-邀请奖励-返水金额-扶持金额-提成金额-上月佣金'), visible: false },
    { key: 'NetAmount', txt: '<t=净输赢', tip: t('投注金额-派奖金额-平台费用-优惠活动-邀请奖励-返水金额-扶持金额-提成金额'), visible: false },
    { key: 'GrossAmount', txt: '<t=总输赢', tip: '' },
    { key: 'PlatformAmount', txt: '<t=平台费用', tip: '' },
    { key: 'DiscountAmount', txt: '<t=优惠活动', tip: '' },
    { key: 'RebateAmount', txt: '<t=返水金额', tip: '' },
    { key: 'HelpAmount', txt: '<t=扶持金额', tip: '' },
    { key: 'BonusAmount', txt: '<t=代理提成', tip: '' },
    { key: 'RechargeAmount', txt: '<t=充值', tip: '' },
    { key: 'WithdrawAmount', txt: '<t=提现', tip: '' },
    { key: 'InviteAmount', txt: '<t=邀请奖励', tip: '' },
    { key: 'FundingAmount', txt: '<t=资金费用', tip: '' },
    { key: 'Commossion', txt: '<t=佣金', tip: '' }
  ]
});

const theme = useTheme();
const headBg = computed(() => (theme.getTheme === 'orange' ? '#8D796B' : '#6d728d'));
const themedColumns = computed(() => state.columns.map((c: any) => c.stylehead ? { ...c, stylehead: c.stylehead.replace('#6d728d', headBg.value) } : c))


const query = reactive({
  1: {
    Currency: mUser.user.Currency,
    Page: { Idx: 1, Size: 20 }
  } as {
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Currency: string; // 币种
    GameCode?: string; // 三方平台
    GameClass?: string;
    Page: { Idx: number; Size: number };
  },
  2: {
    Currency: mUser.user.Currency
  } as {
    Currency: string;
    DateStr?: string;
  }
});

const events = {
  change(value: any[], ..._args: any[]) {
    demo1.visible = false
    demo1.names = (value || []).map((r) => r.ShowName).join('-');
    demo1.value = (value || []).map((r) => r.Code);
    query[1].GameClass = demo1.value[0];
    query[1].GameCode = demo1.value[1];
  },
  pathChange(...args: any) {
    console.log('pathChange', ...args);
  }
};

onLoad(({ tab }: any) => {
  tabVal.value = tab || props.tap;
  getCoopAgentCommissionOrder()
});

watch(
  () => [mUser.user.Currency, tabVal.value],
  () => {
    if (tabVal.value == 1) getCoopRptAgentGame();
    else if (tabVal.value == 2) getCoopAgentCommissionOrder();
  }
);

watch(
  () => date2Str.value,
  () => {
    getCoopAgentCommissionOrder();
  }
);

function getCoopRptAgentGame() {
  if (!mUser.isLogin) return;
  query[1].EndTime = dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined;
  query[1].StartTime = dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined;
  if (demo1.value[0] == "LOTTERY" || demo1.value[0] == "LUK28") {
    if (demo1.value[1] != 'UMY_LOTTERY') {
      query[1].GameClass = demo1.value[1];
    } else {
      query[1].GameClass = "";
    }
    query[1].GameCode = demo1.value[0];
  } else {
    if (demo1.value[1] == demo1.value[0]) {
      if (demo1.value[1] != 'All') {
        query[1].GameClass = demo1.value[0];
        query[1].GameCode = "";
      } else {
        query[1].GameClass = "";
        query[1].GameCode = "";
      }
    } else {
      query[1].GameClass = demo1.value[0];
      if (demo1.value[1] != 'All') {
        query[1].GameCode = demo1.value[1];
      } else {
        query[1].GameCode = "";
      }

    }
  }

  query[1].Currency = mUser.user.Currency;
  query[1].Page.Idx = state.currentPage;
  uni.showLoading();

  coopRptAgentGame(query[1])
    .then((data) => {
      console.log(data, 'data');
      if (data.status.Code == 'ES_1000') {
        state.data = data.data.Rows || [];
        state.total = data.data.Count;
      }
    })
    .finally(() => {
      uni.hideLoading();
    });
}

onShow(() => {
  getCoopRptAgentGame();
});
function getCoopAgentCommissionOrder() {
  if (!mUser.isLogin) return;
  query[2].Currency = mUser.user.Currency;
  query[2].DateStr = date2Str.value;
  uni.showLoading();
  coopAgentCommissionOrder(query[2])
    .then((res) => {
      if (res.status.Code == 'ES_1000') {
        state.data2 = res.data || {};
      }
    })
    .finally(() => {
      uni.hideLoading();
    });
}

</script>

<style lang="scss" scoped>
:deep(.nut-table__nodata) {
  height: auto !important;
}

:deep(.nut-popup) {
  --nut-white: #fff !important;
}

:deep(.nut-popover-content-group) {
  font-size: 20rpx;
  padding: 20rpx;
}

.picker-view {
  width: 750rpx;
  height: 600rpx;
  margin-top: 20rpx;
}

.item {
  line-height: 100rpx;
  text-align: center;
}
</style>
