<template>
  <!-- 会员列表 -->
  <div class="f-col f-a-c j-auto">
    <ConfigAgent @user-agent-level="(e) => (mQuery.UserAgentLevel = e)" />
    <div class="p-r w_100 f-row f-a-c j-s-e mb5">
      <van-button @tap.stop="dateFun(1)" class="f-s" color="var(--theme-color, #0c186c)" size="small" :plain="show.time != 1" type="primary">
        {{ $t('今日') }}
      </van-button>
      <van-button @tap.stop="dateFun(2)" class="f-s" color="var(--theme-color, #0c186c)" size="small" :plain="show.time != 2" type="primary">
        {{ $t('本月') }}
      </van-button>
      <input
        class="p-r w_73 p6 lh30 borr6 bsall pl6 pr6"
        @tap.stop="show.date = true"
        :placeholder="$t('选择日期')"
        :value="mQuery.StartTime ? mQuery.StartTime.slice(0, 10) + '/' + (mQuery.EndTime + '').slice(0, 10) : ''"
      />
      <van-icon
        name="cross"
        v-show="mQuery.StartTime"
        @tap.stop="(mQuery.StartTime = undefined), (mQuery.EndTime = undefined), (show.time = -1), queryFun()"
        class="p-a r10"
        size="14"
      />
    </div>
    <div class="f-row f-a-c w_100 j-s-e">
      <div class="p-r f-row w_72 f-a-c">
        <input class="p-r w_100 p6 lh30 borr6 bsall pl6 pr6" v-model="mQuery.UserAccount" :placeholder="$t('请输入下级会员账号')" />
      </div>
      <van-button @tap.stop="queryFun" class="f-s" color="var(--theme-color, #0c186c)" size="small" type="primary"> {{ $t('查询') }}</van-button>
      <van-button @tap.stop="reset" class="f-s" size="small"> {{ $t('重置') }}</van-button>
    </div>
  </div>
  <div class="f-col f-a-c w_100 mt8 fz13" v-if="mData.value.length">
    <div class="f-row f-a-c f-j-e mt8 w_100 item_head">玩家数量：{{ mData.Total }}</div>
    <div
      v-for="c in mData.value"
      :key="JSON.stringify(c)"
      class="w_100 pt10 pb10 item_box"
      @tap.stop="$router.push({ name: 'agent-promotion', query: c })"
    >
      <div class="f-row w_100">
        <p class="w_36">{{ c.UserAccount }}</p>
        <p>{{ $t('最近投注') }}: {{ c.LastBetTime }}</p>
      </div>
      <div class="f-row">
        <p class="w_33 f-row f-a-c">{{ $t('订单数量') }}: {{ c.OrderCount }}</p>
        <p class="w_33 f-row f-a-c">{{ $t('充值次数') }}: {{ c.DepositCount }}</p>
        <p class="w_33 f-row f-a-c">{{ $t('提现次数') }}: {{ c.WithdrawCount }}</p>
      </div>
    </div>
    <div class="f-row f-cc item_box w_100 pt10">
      <van-loading v-if="mData.loading" />
      <p class="f-row f-cc" v-else-if="mData.value.length < mData.Total" @tap.stop="addIdxFun">{{ $t('加载更多') }}</p>
      <p class="f-row f-cc" v-else>{{ $t('没有更多了') }}</p>
    </div>
  </div>
  <div v-else>
    <Empty :des="mData.loading ? $t('加载中...') : undefined" />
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
</template>

<script lang="ts" setup>
import { agentSettleUser } from '@/api/agent';
import dayjs from 'dayjs';
import { reactive, ref, toRef, watch } from 'vue';
import Empty from '@/components/Empty/index.vue';
import { useRoute } from 'vue-router';
import ConfigAgent from './ConfigAgent.vue';
const show = reactive({ date: false, cur: false, time: -1 });
const mRquery = toRef(useRoute(), 'query');
const mQuery = ref<IAgentSettleUser>({
  Page: { Idx: 1, Size: 50 }
  // EndTime: '',
  // StartTime: '',
  // UserAccount: ''
});

const mData = reactive<{ value: OAgentSettleUser[]; Total: number; loading: boolean }>({ loading: false, value: [], Total: 0 });

function reset() {
  mQuery.value.Page.Idx = 1;
  delete mQuery.value.UserAccount;
  delete mQuery.value.EndTime;
  delete mQuery.value.StartTime;
  dateFun(+(mRquery.value.time || '-1'));
}
function addIdxFun() {
  mQuery.value.Page.Idx++;
  queryFun();
}

function dateFun(num: number) {
  show.time = num;
  if (num == 1) {
    mQuery.value.StartTime = dayjs().format('YYYY-MM-DD 00:00:00');
    mQuery.value.EndTime = dayjs().format('YYYY-MM-DD 23:59:59');
  } else if (num == 2) {
    mQuery.value.StartTime = dayjs().format('YYYY-MM') + '-01 00:00:00';
    mQuery.value.EndTime = dayjs().format('YYYY-MM-DD 23:59:59');
  }
  mQuery.value.Page.Idx = 1;
  queryFun();
}

function queryFun() {
  if (mData.loading) {
    return;
  }
  mData.loading = true;

  agentSettleUser(mQuery.value)
    .then((res) => {
      if (res.status?.Code == 'ES_1000') {
        const rows =
          res.data?.Rows ||
          ([
            // {
            //   UserAccount: '账号', //会员账号
            //   OrderCount: 2, //订单总数
            //   DepositCount: '3', //充值次数
            //   WithdrawCount: '4', //提现次数
            //   RegisterTime: '2022-11-01', //注册时间
            //   LastBetTime: '2023-11-01'
            // }
          ] as OAgentSettleUser[]);
        if (mQuery.value.Page.Idx == 1) {
          mData.value = rows;
        } else {
          mData.value.push(...rows);
        }
        mData.Total = res.data?.Total || 0;
      }
    })
    .finally(() => (mData.loading = false));
}

function rangeConfirm(day: Date[]) {
  mQuery.value.StartTime = dayjs(day[0]).format('YYYY-MM-DD 00:00:00');
  mQuery.value.EndTime = dayjs(day[1]).format('YYYY-MM-DD 23:59:59');
  mQuery.value.Page.Idx = 1;
  queryFun();
  show.date = false;
}
watch(
  () => mQuery.value.UserAgentLevel,
  () => {
    dateFun(+(mRquery.value.time || '-1'));
  }
);
</script>

<style lang="scss" scoped>
.dark {
  .item_head,
  .item_box {
    color: #fff;
  }
  :deep(.van-button--warning) {
    .van-button__text {
      color: #fff;
    }
  }
  :deep(.van-button--warning) {
    .van-button__text {
      color: #fff !important;
    }
  }
}
.dark_green {
  .item_head,
  .item_box {
    color: #fff;
  }
  :deep(.van-button--warning) {
    .van-button__text {
      color: #fff;
    }
  }
  :deep(.van-button--warning) {
    .van-button__text {
      color: #fff !important;
    }
  }
}
.queryBox {
  border: 1px solid #dedede;
}
.resetBox {
  border: 1px solid #dedede;
}
.item_box {
  border-top: 1px solid #dedede;
  // &:last-of-type {
  //   border-bottom: 1px solid #dedede;
  // }
}
:deep(.van-button--warning) {
  .van-button__text {
    color: #000;
  }
}
</style>
