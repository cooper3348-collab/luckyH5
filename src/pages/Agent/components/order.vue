<template>
  <!-- 推广订单 -->
  <!-- <van-tabs>
      <van-tab v-for="tab in tabs" :key="tab.title" :title="tab.title" :name="tab.val" :disabled="tab.disabled"> </van-tab>
    </van-tabs> -->
  <ConfigAgent @user-agent-level="(e) => (mQuery.UserAgentLevel = e)" />
  <div class="f-row f-a-c j-auto" v-show="!query">
    <div class="p-r w240 f-row f-a-c">
      <van-button @tap.stop="dateFun(1)" class="f-s mr2" color="var(--theme-color, #0c186c)" size="small" :plain="show.time != 1" type="primary">
        {{ $t('今日') }}
      </van-button>
      <van-button @tap.stop="dateFun(2)" class="f-s mr3" color="var(--theme-color, #0c186c)" size="small" :plain="show.time != 2" type="primary">
        {{ $t('本月') }}
      </van-button>
      <input
        class="p-r w_100 p6 lh30 borr6 bsall pl6 pr6"
        @tap.stop="show.date = true"
        :placeholder="$t('选择日期')"
        :value="mQuery.StartTime ? mQuery.StartTime.slice(0, 10) + '/' + (mQuery.EndTime + '').slice(0, 10) : ''"
      />
      <van-icon
        name="cross"
        v-show="mQuery.StartTime"
        @tap.stop="(mQuery.StartTime = undefined), (mQuery.EndTime = undefined), (show.time = -1), getAgentOrder()"
        class="p-a r10 borr90 p3"
        style="background-color: #8886; color: #fff"
        size="14"
      />
    </div>
    <div class="p-r f-row w100 f-a-c">
      <input class="p-r w100 p6 lh30 borr6 bsall pl6 pr6" @tap.stop="show.cur = true" :value="mQuery.Currency" :placeholder="$t('选择币种')" />
      <van-icon name="cross" v-show="mQuery.Currency" @tap.stop="(mQuery.Currency = ''), getAgentOrder()" class="p-a r10" size="14" />
    </div>
  </div>

  <div class="f-col w_100 pt10 main_color">
    <template v-if="dataSettle.value.length">
      <div class="mt8 mb6 f-row" v-if="dataSettle.BetAmount">
        {{ $t('投注总额') }}: {{ dataSettle.BetAmount }} {{ $t('共') }}{{ dataSettle.Count }}{{ $t('笔') }}
      </div>
      <div class="w_100 borr6 f-a-c f-col j-s-e bsall p12 mb6" v-for="data in dataSettle.value" :key="data.AgentId">
        <div class="f-row j-s-e w_100">
          <p>{{ $t('投注时间') }}:{{ data.BetTime }}</p>
          <span>{{ $t(CategoryTyp(data.Category)) }}</span>
        </div>
        <div class="f-row j-s-e mt4 w_100">
          <div class="w_50">{{ $t('投注金额') }}: {{ data.BetAmount || '0' }} {{ data.Currency }}</div>
          <div class="w_50">{{ $t('派奖金额') }}: {{ data.SettleAmount || '0' }} {{ data.Currency }}</div>
        </div>
        <div class="f-row j-s-e mt4 w_100">
          <div class="w_50">{{ $t('抵用金额') }}: {{ data.DeductAmount || '0' }} {{ data.Currency }}</div>
          <div class="w_50">{{ $t('返点金额') }}: {{ data.ReturnAmount || '0' }} {{ data.Currency }}</div>
        </div>
        <div class="f-row j-s-e mt4 w_100">{{ $t('投注单号') }}: {{ data.BetOrder }}</div>
      </div>
      <div class="f-row f-cc">
        <van-loading v-if="dataSettle.loading" />
        <p class="f-row f-cc" v-else-if="dataSettle.value.length < dataSettle.Count" @tap.stop="addIdxFun">{{ $t('加载更多') }}</p>
        <p class="f-row f-cc" v-else>{{ $t('到底了') }}</p>
      </div>
    </template>
    <Empty v-else :des="dataSettle.loading ? $t('加载中...') : undefined" />
  </div>

  <van-calendar
    allow-same-day
    type="range"
    :over-range="90"
    :maxDate="new Date()"
    :minDate="new Date(2024, 0, 1)"
    @confirm="rangeConfirm"
    v-model:show="show.date"
    :style="{ height: '100vh', width: '100%' }"
  ></van-calendar>
  <van-popup v-model:show="show.cur" position="bottom">
    <van-picker :columns="columns" @confirm="CurrencyConfirm" @cancel="show.cur = false" />
  </van-popup>
</template>

<script lang="ts" setup>
import { agentOrder } from '@/api/agent';
import { computed, onMounted, reactive, ref, toRef, watch } from 'vue';
import Empty from '@/components/Empty/index.vue';
import dayjs from 'dayjs';
const props = defineProps<{ query?: { UserAccount?: string; EndTime?: string; StartTime?: string; Currency?: string } }>();
import { useUserStore } from '@/stores/user';
import { useRoute } from 'vue-router';
import ConfigAgent from './ConfigAgent.vue';

const show = reactive({ date: false, cur: false, time: -1 });
const mUser = useUserStore();
const mRquery = toRef(useRoute(), 'query');
const mQuery = ref<IAgentOrderList>({
  Idx: 1,
  Size: 20,
  // EndTime: props.query?.EndTime,
  // StartTime: props.query?.StartTime,
  UserAccount: props.query?.UserAccount,
  Currency: props.query?.Currency || mUser.defaultCurrency || ''
});

function dateFun(num: number) {
  show.time = num;
  if (num == 1) {
    mQuery.value.StartTime = dayjs().format('YYYY-MM-DD 00:00:00');
    mQuery.value.EndTime = dayjs().format('YYYY-MM-DD 23:59:59');
  } else if (num == 2) {
    mQuery.value.StartTime = dayjs().format('YYYY-MM') + '-01 00:00:00';
    mQuery.value.EndTime = dayjs().format('YYYY-MM-DD 23:59:59');
  } else if (props.query) {
    mQuery.value.EndTime = props.query?.EndTime;
    mQuery.value.StartTime = props.query?.StartTime;
  }
  mQuery.value.Idx = 1;
  getAgentOrder();
}

const columns = computed(() => mUser.walletList.map((x) => ({ text: x.Name + ` (${x.Code})`, value: x.Code })));
const tabs = [
  { title: '全部', val: 'all' },
  { title: '可结算', val: 'settleable' },
  { title: '已结算', val: 'settled' },
  { title: '日期', val: '', disabled: true }
];

function addIdxFun() {
  mQuery.value.Idx++;
  getAgentOrder();
}

function CategoryTyp(num: number): string {
  switch (num) {
    case 1:
      return '体育';
    case 2:
      return '游戏';
    case 3:
      return '彩票';
    default:
      return '';
  }
}

function rangeConfirm(day: Date[]) {
  mQuery.value.StartTime = dayjs(day[0]).format('YYYY-MM-DD 00:00:00');
  mQuery.value.EndTime = dayjs(day[1]).format('YYYY-MM-DD 23:59:59');
  mQuery.value.Idx = 1;
  getAgentOrder();
  show.date = false;
  show.time = -1;
}

function CurrencyConfirm(d: any) {
  mQuery.value.Currency = d.selectedValues[0];
  getAgentOrder();
  show.cur = false;
}

const dataSettle = reactive<{
  value: OAgentOrderList[];
  loading: boolean;
  Count: number;
  BetAmount: string;
}>({ value: [], loading: false, Count: 0, BetAmount: '' });
// {
//   Currency: 'CNY',
//   DateMonth: '2026-12-10',
//   Id: 1,
//   KickbackAmount: '200'
// }
function getAgentOrder() {
  if (dataSettle.loading) {
    return;
  }
  dataSettle.loading = true;

  agentOrder(mQuery.value)
    .then((x) => {
      if (x?.status?.Code == 'ES_1000') {
        const rows =
          x.data?.Rows ||
          ([
            // {
            //   AgentAccount: 'string', // 代理账号
            //   AgentId: 1, //代理ID
            //   BetAmount: 'string', //投注金额
            //   BetOrder: 'string', // 投注订单号
            //   BetTime: '2022-12-27', //投注时间
            //   Category: 1, // 类别 1.体育 2.游戏 3.彩票
            //   Currency: 'string', //币种
            //   DeductAmount: 'string', //抵扣金额
            //   OrderState: 5665461324654, //订单状态
            //   ReturnAmount: 'string', //返点金额
            //   SettleAmount: 'string', //派奖金额
            //   UserAccount: 'string' //会员账号
            // }
          ] as OAgentOrderList[]);
        if (mQuery.value.Idx > 1) {
          dataSettle.value.push(...rows);
        } else {
          dataSettle.value = rows;
        }
        dataSettle.Count = x.data?.Total || 0;
        dataSettle.BetAmount = x.data?.BetAmount || '';
      }
    })
    .finally(() => {
      dataSettle.loading = false;
    });
}
onMounted(() => {
  dateFun(+(mRquery.value.time || '-1'));
});

watch(
  () => props.query,
  (newQ, oldQ) => {
    mQuery.value.EndTime = newQ?.EndTime;
    mQuery.value.StartTime = newQ?.StartTime;
    mQuery.value.UserAccount = newQ?.UserAccount || '';
    mQuery.value.Currency = newQ?.Currency || mUser.defaultCurrency || '';
    if (oldQ?.EndTime != newQ?.EndTime || oldQ?.StartTime != newQ?.StartTime) {
      mQuery.value.Idx = 1;
    }
    getAgentOrder();
  }
);
watch(() => mQuery.value.UserAgentLevel, getAgentOrder);
</script>

<style lang="scss" scoped>
.dark {
  .main_color {
    color: #fff;
  }
}
.dark_green {
  .main_color {
    color: #fff;
  }
}
</style>
