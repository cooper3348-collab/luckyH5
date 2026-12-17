<template>
  <!-- 活动优惠记录 -->
  <view class="f-col bg-[white] h-[100%] pb-[var(--umy-nav-bottom)]">
    <view class="f-row f-a-c j-s-e">
      <umy-date v-model="dateTime" class="w-[100%]" sel="0" />
    </view>
    <view class="f-row f-a-c j-s-e px-[26rpx] my-[20rpx]" style="--theme-n-color-3: #eff0f7">
      <uni-easyinput v-model="data.UserAccount" class="!h-[78rpx]" type="number" :placeholder="$t('会员UID')" />
      <view class="w-[10rpx]"></view>
      <uni-data-select :placeholder="$t('优惠类型')" class="!h-[78rpx]" v-model="data.RewardActivity"
        :localdata="options" />
      <view class="w-[10rpx]"></view>

      <nut-button type="primary" custom-color="#ebedf5" class="!h-[78rpx]" @tap="
        () => {
          delete data.RewardActivity;
          dateTime = [];
          getCoopUserDepositPage(1);
        }
      ">
        <span class="text-[#000]">
          {{ $t('重置') }}
        </span>
      </nut-button>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" class="!h-[78rpx]" custom-color="var(--theme-color)"
        @tap="getCoopUserDepositPage(1)">{{ $t('查询') }}</nut-button>
    </view>
    <!-- <view class="f-row f-a-c j-s-e px-[24rpx] mb-[20rpx]" style="--theme-n-color-3: #eff0f7">
      <uni-data-select v-model="data.RewardActivityTyp" :clear="false" @change="getCoopUserDepositPage(1)" :localdata="dictTyps"></uni-data-select>

      <view class="w-[10rpx]"></view>
      <nut-button
        type="primary"
        custom-color="#ebedf5"
        @tap="
          () => {
            (data.RewardActivityTyp = 1), (dateTime = []), getCoopUserDepositPage(1);
          }
        "
      >
        <span class="text-[#000]">
          {{ $t('重置') }}
        </span>
      </nut-button>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" custom-color="var(--theme-color)" @tap="getCoopUserDepositPage(1)">{{ $t('查询') }}</nut-button>
    </view> -->
    <scroll-view scroll-x :show-scrollbar="false" class="bg-[var(--theme-n-color-2)] flex-1">
      <nut-table bordered :columns="themedColumns" custom-class="min-h-[300rpx]" :data="state.data">
        <template #nodata>
          <view class="pt-[40rpx]">
            <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]" />
          </view>
        </template>
      </nut-table>
    </scroll-view>
    <view class="w-[100%] f-row f-cc" v-if="state.total > 20">
      <nut-pagination v-model="data.Page.Idx" :total-items="state.total" :show-page-size="4"
        :items-per-page="data.Page.Size" @change="
          (page) => {
            getCoopUserDepositPage(page);
          }
        " force-ellipses />
    </view>
  </view>
</template>

<script setup lang="ts">
import { coopUserDepositPage } from '@/api/coop';
import { t } from '@/i18n';
import { useDict, useUser } from '@/store';
import { formatDateTime, shortcuts } from '@/utils/time';
import { onShow } from '@dcloudio/uni-app';
import { computed, h, reactive, ref, watch } from 'vue';
import { formatWinFail } from "@/directive/numfmt";
import { useTheme } from '@/store/data/theme';
const mUser = useUser();
const theme = useTheme();
const headBg = computed(() => (theme.getTheme === 'orange' ? '#8D796B' : '#6d728d'));
const dateTime = ref(shortcuts(['day', 'yesterday', 'last7Days', 'last30Days'])[0].value());


const mDict = useDict();
mDict.apiDict('1q8u5');
const options = computed(() => [
  { text: t('全部'), value: 0 },
  ...mDict.option('1q8u5').map(({ Code, Val }) => ({
    text: Val,
    value: Code
  }))
])

const state = reactive({
  columns: [
    {
      title: t('会员UID'),
      align: 'center',
      key: 'Uid',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx '
      //   render: (record: any) => {
      //     return h('span', {}, dictTyps.find((x) => x.value == data.RewardActivityTyp)?.text);
      //   }
    },
    {
      align: 'center',
      title: t('优惠类型'),
      stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      key: 'Typ',
      render: (record: any) => {
        return h('span', {}, mDict.option('1q8u5').find((x) => x.Code == record.Typ)?.Val);
      }
    },
    {
      align: 'center',
      title: t('订单'),
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      key: 'OrderNo',
      render: (record: any) => {
        return h('span', {
          class: 'two-line'
        }, record.OrderNo);
      }
    },
    {
      align: 'center',
      title: t('金额'),
      stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      key: 'Amount',
      render: (record: any) => {
        return h('span', { class: record.Amount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, formatWinFail(record.Amount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ;padding-left:55rpx;padding-right:55rpx; ',
      title: t('时间'),
      key: 'SettleAt'
    }
  ],
  total: 0,
  data: []
});
const themedColumns = computed(() => state.columns.map((c: any) => c.stylehead ? { ...c, stylehead: c.stylehead.replace('#6d728d', headBg.value) } : c))
const data = reactive<{
  Currency: string; // 币种
  StartTime?: string; // 开始时间
  EndTime?: string; // 结束时间
  //   Typ?: number;
  Typ?: number; // 优惠记录中【优惠类型：6d5cz】
  RewardActivity?: string; // 优惠记录中【优惠类型：6d5cz】
  //   Uid?: number; // 用户id

  OrderNo?: string;
  UserAccount?: string; // 用户账号
  Uid?: number; // Uid
  Page: { Idx: number; Size: number };
}>({
  Currency: mUser.user.Currency,
  //   RewardActivityTyp: dictTyps[0].value || 1,
  Page: { Idx: 1, Size: 20 }
});
function getCoopUserDepositPage(Idx = 1) {
  if (!mUser.isLogin) return;
  if (data.Page.Idx != Idx) {
    data.Page.Idx = Idx;
  }
  data.Uid = parseInt(data.UserAccount || '0')
  data.EndTime = dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined;
  data.StartTime = dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined;
  data.Currency = mUser.user.Currency;
  data.Typ = data.RewardActivity ? parseInt(data.RewardActivity) : undefined;
  uni.showLoading();
  coopUserDepositPage(data)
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
  getCoopUserDepositPage();
});
watch(
  () => mUser.user.Currency,
  () => {
    getCoopUserDepositPage();
  }
);
</script>

<style lang="scss" scoped>
:deep(.nut-table__nodata) {
  height: auto !important;
}

:deep(.nut-popup) {
  --nut-white: #fff !important;
}

:deep(.uni-select) {
  height: 78rpx !important;
}

:deep(.two-line) {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  /* 关键：两行 */
  overflow: hidden;
  word-break: break-all;
}
</style>
