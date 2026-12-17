<template>
  <div class="p-r w_100 f-row f-a-c mb5">
    <div>
      <van-button @tap.stop="dateFun(1)" class="f-s" color="var(--theme-color, #0c186c)" size="small" :plain="mQuery.time != 1" type="primary">
        {{ $t('今日') }}
      </van-button>
      <van-button @tap.stop="dateFun(2)" class="f-s ml10" color="var(--theme-color, #0c186c)" size="small" :plain="mQuery.time != 2" type="primary">
        {{ $t('本月') }}
      </van-button>
    </div>
    <div class="p-r f-row w150 f-a-c ml10">
      <input class="p-r w150 p6 lh30 borr6 bsall pl6 pr6" @tap.stop="show.cur = true" :value="mQuery.Currency" :placeholder="$t('选择币种')" />
      <van-icon name="cross" v-show="mQuery.Currency" @tap.stop="mQuery.Currency = ''" class="p-a r10" size="14" />
    </div>
  </div>
  <div class="f-col f-a-c main_color">
    <div class="f-row w_100 borr6 mt20" style="border: 1px solid #a8a8a8">
      <div class="w_50 f-col p10">
        <p class="f-row f-a-c">
          <span class="w_46">{{ $t('充值次数') }}:</span><span>{{ query.DepositCount || '-' }}</span>
        </p>
        <p class="f-row f-a-c">
          <span class="w_46">{{ $t('充值金额') }}:</span><span v-numfmt="query.DepositAmount || '0'"></span>
        </p>
      </div>
      <div class="w_50 f-col p10" style="border-left: 1px solid #a8a8a8">
        <p class="f-row f-a-c">
          <span class="w_46">{{ $t('提现次数') }}:</span><span>{{ query.WithdrawCount || '-' }}</span>
        </p>
        <p class="f-row f-a-c">
          <span class="w_46">{{ $t('提现金额') }}:</span><span v-numfmt="query.WithdrawAmount || '0'"></span>
        </p>
      </div>
    </div>
    <Order :query="{ ...query, StartTime: mQuery.StartTime, EndTime: mQuery.EndTime, Currency: mQuery.Currency }" />
  </div>
  <van-popup v-model:show="show.cur" position="bottom">
    <van-picker :columns="columns" @confirm="CurrencyConfirm" @cancel="show.cur = false" />
  </van-popup>
</template>

<script lang="ts" setup>
import { useUserStore } from '@/stores/user';
import dayjs from 'dayjs';
import { useRoute } from 'vue-router';
import { computed, reactive, Ref, ref, toRef } from 'vue';
import Order from './order.vue';
const show = reactive({ cur: false });
const mUser = useUserStore();
const query = toRef(useRoute(), 'query') as Ref<{
  UserAccount: string; //会员账号
  OrderCount: string; //订单总数
  DepositCount: string; //充值次数
  WithdrawCount: string; //提现次数
  DepositAmount: string; //充值次数
  WithdrawAmount: string; //提现次数
  RegisterTime: string; //注册时间
  LastBetTime: string; //最后投注时间
}>;
const mQuery = ref<{
  time?: number;
  Currency?: string;
  StartTime?: string;
  EndTime?: string;
}>({
  // EndTime: '',
  // StartTime: '',
  Currency: mUser.defaultCurrency
});
dateFun(1);
function dateFun(num: number) {
  mQuery.value.time = num;
  if (num == 1) {
    mQuery.value.StartTime = dayjs().format('YYYY-MM-DD 00:00:00');
    mQuery.value.EndTime = dayjs().format('YYYY-MM-DD 23:59:59');
  } else if (num == 2) {
    mQuery.value.StartTime = dayjs().format('YYYY-MM') + '-01 00:00:00';
    mQuery.value.EndTime = dayjs().format('YYYY-MM-DD 23:59:59');
  }
}

const columns = computed(() => mUser.walletList.map((x) => ({ text: x.Name + ` (${x.Code})`, value: x.Code })));

function CurrencyConfirm(d: any) {
  mQuery.value.Currency = d.selectedValues[0];
  show.cur = false;
}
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
