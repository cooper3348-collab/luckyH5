<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { invitationRcdPage } from '@/api/user';
import { useUser } from '@/store';
import dayjs from 'dayjs';
const mUser = useUser();
const query = reactive<{
  Time?: [string, string];
  Currency: string;
  LowerUserAccount?: string;
  LowerLevel?: 1 | 2;
  Page: {
    Idx: number;
    Size: number;
  };
}>({
  Currency: mUser.user.Currency || 'CYN',
  Page: { Idx: 1, Size: 20 }
});
const loading = ref(false);
const finished = ref(false);
let num = 0;
const list = reactive<{
  value: OInvitationRcdPage[];
  total: number;
  TotalAmount: number;
}>({ value: [], total: 0, TotalAmount: 0 });
async function getInvitaPage(pId = 1) {
  if (loading.value) {
    return;
  }
  loading.value = true;
  query.Page.Idx = pId;
  try {
    const dtat = {
      Currency: query.Currency,
      LowerUserAccount: query.LowerUserAccount,
      LowerLevel: query.LowerLevel,
      StartTime: query.Time ? dayjs(query.Time[0]).format('YYYY-MM-DD 00:00:00') : undefined,
      EndTime: query.Time ? dayjs(query.Time[1]).format('YYYY-MM-DD 23:59:59') : undefined,
      Page: query.Page
    };
    const res = await invitationRcdPage(dtat);
    console.log(res?.status?.Code);

    if (res?.status?.Code == 'ES_1000') {
      num = 0;
      list.total = res?.data?.Count || 0;
      list.TotalAmount = res?.data?.TotalAmount || 0;
      const rows = res?.data?.Rows || [];
      if (pId == 1) {
        list.value = rows;
      } else {
        list.value.push(...rows);
      }
      if (list.value.length == list.total) {
        finished.value = true;
      }
    }
  } catch (error) {
    num++;
    if (num > 3) {
      finished.value = true;
    }
  }

  loading.value = false;
}

function onLoadCall() {
  loading.value = false;
  query.Currency = mUser.user.Currency;
  getInvitaPage(query.Page.Idx + 1);
}

function reLoad() {
  finished.value = false;
  loading.value = false;
  list.value = [];
  getInvitaPage(1);
}
const show = ref(false);
function onConfirm(values: any) {
  show.value = false;
  reLoad();
}
onMounted(reLoad);
</script>

<template>
  <div class="bgContent h-[calc(100vh-92rpx)]">
    <div class="f-col w-[100%]">
      <div class="f-row f-a-c j-s-e over w-[100%] bg-[#fff] p-[10rpx_20rpx]">
        <div class="f-row f-a-c f-g">
          <nut-button
            :type="typeof query.LowerLevel === 'undefined' ? 'primary' : 'default'"
            class="f-s"
            @tap.stop="delete query.LowerLevel, reLoad()"
            style="height: 52rpx; line-height: 52rpx; border-radius: 40rpx; font-size: 24rpx; min-width: 120rpx"
          >
            {{ $t('全部') }}
          </nut-button>
          <nut-button
            :type="query.LowerLevel === 1 ? 'primary' : 'default'"
            class="f-s mx-[12rpx]"
            @tap.stop="(query.LowerLevel = 1), reLoad()"
            style="height: 52rpx; line-height: 52rpx; border-radius: 40rpx; font-size: 24rpx; min-width: 120rpx"
          >
            {{ $t('一级') }}
          </nut-button>
          <nut-button
            @tap.stop="(query.LowerLevel = 2), reLoad()"
            :type="query.LowerLevel === 2 ? 'primary' : 'default'"
            class="f-s"
            style="height: 52rpx; line-height: 52rpx; border-radius: 40rpx; font-size: 24rpx; min-width: 120rpx"
          >
            {{ $t('二级') }}
          </nut-button>
        </div>
        <div class="fz-14">
          {{ $t('总计') }}
          <span v-numfmt="list.TotalAmount"></span>
        </div>
      </div>
      <umy-date v-model="query.Time" @change="onConfirm" />
    </div>
    <scroll-view scroll-y class="w-[100%] h-[calc(100%-152rpx)]" @scrolltolower="finished ? undefined : onLoadCall()">
      <div v-if="list.value.length">
        <div class="f-col p-[8rpx_20rpx]">
          <div class="w_100 f-col borr10 mb10 p-[16rpx_24rpx] bg-[#fff]" :key="val.Id" v-for="val in list.value">
            <b class="f-row j-s-e w_100 fz-17">
              <span>{{ val.LowerLevel == 1 ? $t('一级会员') : $t('二级会员') }} ({{ val.LowerUserAccount }})</span>
              <span class="_theme-txt kadd" v-numfmt="val.Commission"></span>
            </b>
            <span class="mt-[4rpx] text-[#666]">
              {{ $t('订单时间：') }}
              {{ dayjs(val.SettleTime).format('YYYY-MM-DD HH:mm:ss') }}</span
            >
          </div>
        </div>
        <div class="f-row f-a-c f-j-c" v-if="!finished">
          <uni-load-more
            v-if="loading"
            status="loading"
            :contentText="{
              contentrefresh: $t('正在加载...')
            }"
          />
        </div>
        <div class="f-row f-a-c f-j-c" v-else>
          <uni-load-more
            status="noMore"
            :contentText="{
              contentnomore: $t('没有更多数据了')
            }"
          />
        </div>
      </div>
      <nut-empty v-else />
    </scroll-view>
  </div>
  <nut-calendar
    :min-date="new Date(2024, 0, 1)"
    safe-area-inset-top
    safe-area-inset-bottom
    allow-same-day
    v-model:show="show"
    type="range"
    @confirm="onConfirm"
  />
</template>

<style lang="scss" scoped>
.dark {
  .bg_date,
  .bgContent {
    background-color: #202125;
  }
  .typeTabs {
    background-color: #31343b;

    :deep() {
      .nut-tabs__nav {
        background-color: #31343b;
      }

      .nut-tab {
        background-color: #31343b;
        color: rgb(211, 212, 215);
      }

      .nut-tab--active {
        color: rgb(34, 41, 57);
        background-color: rgb(198, 172, 122);
      }
    }
  }
}
.dark_green {
  .bg_date,
  .bgContent {
    background-color: #202125;
  }
  .typeTabs {
    background-color: #31343b;

    :deep() {
      .nut-tabs__nav {
        background-color: #31343b;
      }

      .nut-tab {
        background-color: #31343b;
        color: rgb(211, 212, 215);
      }

      .nut-tab--active {
        color: rgb(34, 41, 57);
        background-color: #c9fc01;
      }
    }
  }
}
.bg_date,
.bgContent {
  background-color: rgb(238, 238, 238);
}
.bgContent {
  //   min-height: 100vh;
}
.overx {
  overflow: auto hidden;
}
.kadd {
  &::before {
    content: '+';
  }
}

.nut-button {
  margin-right: 12rpx;
  --nut-button-default-bg-color: #edf1f9;
}

.typeTabs {
  padding: 16rpx 30rpx;
  background-color: #fff;

  .nut-tab--active {
    background-color: var(--theme-color, #0c186c);
    color: #fff;
    border: 0;
  }
}
</style>
