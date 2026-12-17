<template>
  <!-- <van-tabs>
    <van-tab v-for="tab in tabs" :key="tab.title" :title="tab.title" :name="tab.val" :disabled="tab.disabled"> </van-tab>
  </van-tabs> -->
  <ConfigAgent @user-agent-level="(e) => (mQuery.UserAgentLevel = e)" />
  <div class="w_100 f-row mb6">
    <div
      v-for="data in states"
      class="w100 p4 fz14 mr4 borr6 f-row f-cc state_box"
      @tap.stop="StateFun(data.value)"
      :class="{ isSel: data.value == mQuery.State }"
      :key="data.value"
    >
      {{ $t(data.text) }}
    </div>
  </div>

  <div class="f-row f-a-c j-s-e">
    <div class="p-r w_100 f-row f-a-c">
      <input
        class="p-r w_100 p6 lh30 borr6 bsall pl6 pr6"
        @tap.stop="show.date = true"
        :placeholder="$t('选择日期')"
        :value="mQuery.StartTime ? mQuery.StartTime.slice(0, 7) + '/' + mQuery.EndTime?.slice(0, 7) : ''"
      />
      <van-icon
        name="cross"
        v-show="mQuery.StartTime"
        @tap.stop="(mQuery.StartTime = undefined), (mQuery.EndTime = undefined), getAgentSettle()"
        class="p-a r10"
        size="14"
      />
    </div>
    <div class="p-r f-row w150 f-s ml8 f-a-c">
      <input class="p-r w150 p6 lh30 borr6 bsall pl6 pr6" @tap.stop="show.cur = true" :value="mQuery.Currency" :placeholder="$t('选择币种')" />
      <van-icon name="cross" v-show="mQuery.Currency" @tap.stop="mQuery.Currency = undefined" class="p-a r10" size="14" />
    </div>
    <!-- <div class="p-r f-row w70 f-a-c">
      <input
        class="p-r w70 p6 lh30 borr6 bsall pl6 pr6"
        @tap.stop="show.state = true"
        :value="$t(states.find((x) => x.value == mQuery.State)?.text || '')"
        :placeholder="$t('选择状态')"
      />
      <van-icon name="cross" v-show="mQuery.State" @tap.stop="mQuery.State = undefined" class="p-a r10" size="14" />
    </div> -->
  </div>

  <div class="f-col w_100 pt10" v-if="dataSettle.value.length">
    <div
      class="w_100 borr6 f-a-c f-row j-s-e h42 bsall pt16 pb16 pl14 pr14"
      v-for="data in dataSettle.value"
      @tap.stop="$router.push({ name: 'agent-confirm', query: { ...data, State: mQuery.State } })"
      :key="data.Id"
    >
      <div class="left">
        {{ $t('日期') }}
        {{ dayjs(data.DateMonth).format('YYYY-MM-DD') }}
      </div>
      <div class="right f-row f-cc">
        {{ $t('佣金') }}
        <span class="ml8" style="color: rgb(37 175 255)">
          {{ data.KickbackAmount }}
        </span>
        <img class="wh20 ml4" :src="mUser.getWalletItem(data.Currency)" />
      </div>
    </div>
    <div class="f-row f-cc mt10">
      <van-loading v-if="dataSettle.loading" />
      <p class="f-row f-cc" v-else-if="dataSettle.value.length < dataSettle.Count" @tap.stop="addIdxFun">{{ $t('加载更多') }}</p>
      <p class="f-row f-cc" v-else>{{ $t('到底了') }}</p>
    </div>
  </div>
  <div v-else>
    <Empty :des="dataSettle.loading ? $t('加载中...') : undefined" />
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
  <!-- <van-popup v-model:show="show.state" position="bottom">
    <van-picker :columns="states.map((x) => ({ ...x, text: $t(x.text) }))" @confirm="StateConfirm" @cancel="show.state = false" />
  </van-popup> -->
</template>

<script lang="ts" setup>
import { agentSettleList } from '@/api/agent';
import { computed, onMounted, reactive, Ref, ref, toRef, watch } from 'vue';
import Empty from '@/components/Empty/index.vue';
import dayjs from 'dayjs';
import ConfigAgent from './ConfigAgent.vue';
import { useUserStore } from '@/stores/user';
import { t } from '@/lang';
import { useRoute } from 'vue-router';
const mUser = useUserStore();
const show = reactive({ date: false, cur: false, state: false });
const query = toRef(useRoute(), 'query') as Ref<{ code: string }>;
const mQuery = ref<IAgentSettleList>({
  Idx: 1,
  Size: 20,
  State: !isNaN(+query.value?.code) ? +query.value.code : 3,
  Currency: mUser.defaultCurrency || undefined
});
const columns = computed(() => mUser.walletList.map((x) => ({ text: x.Name + ` (${x.Code})`, value: x.Code })));

const states = [
  { text: '可结算', value: 2 },
  // { text: '可结算', value: 3 },
  { text: '已结算', value: 4 }
];
function addIdxFun() {
  mQuery.value.Idx++;
  getAgentSettle();
}

function StateFun(data: number) {
  mQuery.value.State = data;
}
watch(
  () => mQuery.value.State,
  (newS, oldS) => {
    if (newS != oldS) {
      mQuery.value.Idx = 1;
      getAgentSettle();
    }
  }
);

watch(() => mQuery.value.UserAgentLevel, getAgentSettle);

function rangeConfirm(day: Date[]) {
  mQuery.value.StartTime = dayjs(day[0]).format('YYYY-MM-DD 00:00:00');
  mQuery.value.EndTime = dayjs(day[1]).format('YYYY-MM-DD 23:59:59');
  show.date = false;
  getAgentSettle();
}

function CurrencyConfirm(d: any) {
  mQuery.value.Currency = d.selectedValues[0];
  getAgentSettle();
  show.cur = false;
}
// function StateConfirm(d: any) {
//   mQuery.value.State = d.selectedValues[0];
//   getAgentSettle();
//   show.state = false;
// }
const dataSettle = reactive<{
  value: OAgentSettleList[];
  loading: boolean;
  Count: number;
}>({ value: [], loading: false, Count: 0 });
let inter: any;
function getAgentSettle() {
  dataSettle.loading = true;
  agentSettleList(mQuery.value)
    .then((x) => {
      if (x?.status?.Code == 'ES_1000') {
        const val =
          x.data?.Rows ||
          ([
            // {
            //   Currency: 'CNY',
            //   DateMonth: '2024-10',
            //   Id: 1,
            //   KickbackAmount: '3423',
            //   State: 1
            // }
          ] as OAgentSettleList[]);
        if (mQuery.value.Idx == 1) {
          dataSettle.value = val;
        } else {
          dataSettle.value.push(...val);
        }
        dataSettle.Count = x.data?.Total || 0;
      }
    })
    .finally(() => {
      dataSettle.loading = false;
    });
}
onMounted(() => {
  getAgentSettle();
});
</script>

<style lang="scss" scoped>
.dark {
  .state_box {
    &.isSel {
      background-color: #b9a37a;
    }
  }
}
.dark_green {
  .state_box {
    &.isSel {
      background-color: #c9fc01;
    }
  }
}
.state_box {
  background-color: #dddd;
  &.isSel {
    background-color: var(--theme-color, #0c186c);
    color: #fff;
  }
}
</style>
