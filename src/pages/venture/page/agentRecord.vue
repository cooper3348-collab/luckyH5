e<template>
  <!-- 代充记录 - 未完成 -->
  <view class="f-col bg-[white] ">
    <view class="f-row">
      <umy-date v-model="dateTime" class="w-[100%]" sel="0" />
    </view>
    <uni-easyinput v-model="uidVip" type="number" class="!h-[78rpx] inUnset pr-[26rpx] pl-[22rpx] mt-[20rpx]"
      :placeholder="t('请输入会员UID')" />
    <view class="f-row f-a-c j-s-e pr-[26rpx] pl-[22rpx] my-[20rpx]" style="--theme-n-color-3: #eff0f7">
      <uni-data-select v-model="data.Typ" :clear="false" @change="getOrder(1)" :localdata="dictTyps"
        class="!h-[78rpx]"></uni-data-select>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" custom-color="#ebedf5" class="!h-[78rpx]" @tap="
        () => {
          (data.Typ = 0), (dateTime = []), getOrder(1);
        }
      ">
        <span class="text-[#000]">
          {{ $t('重置') }}
        </span>
      </nut-button>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" class="!h-[78rpx]" custom-color="var(--theme-color)" @tap="getOrder(1)">{{ $t('查询')
        }}</nut-button>
    </view>
    <view class="w-[100%] bg flex-1">
      <nut-table bordered :columns="themedColumns" custom-class="min-h-[300rpx]" :data="state.data">
        <template #nodata>
          <view class="pt-[40rpx]">
            <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]" />
          </view>
        </template>
      </nut-table>
    </view>
    <view class="w-[100%] f-row f-cc pb-[var(--umy-nav-bottom)]" v-if="state.total > 20">
      <nut-pagination v-model="data.Page.Idx" :total-items="state.total" :show-page-size="4"
        :items-per-page="data.Page.Size" @change="
          (page) => {
            getOrder(page);
          }
        " force-ellipses />
    </view>
  </view>
</template>

<script setup lang="ts">
import { coopHelpOrderPage, userTransferSubBalancePage } from '@/api/coop';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { formatDateTime, shortcuts } from '@/utils/time';
import { onShow } from '@dcloudio/uni-app';
import { computed, h, reactive, ref, watch } from 'vue';
import { formatWinFail } from "@/directive/numfmt";
import { useTheme } from '@/store/data/theme';
const mUser = useUser();
const theme = useTheme();
const headBg = computed(() => (theme.getTheme === 'orange' ? '#8D796B' : '#6d728d'));
const dateTime = ref(shortcuts(['day', 'yesterday', 'last7Days', 'last30Days'])[0].value());
const uidVip = ref('')
const dictTyps = [
  { value: 0, text: t('全部') },
  { value: 1, text: t('直属') },
  { value: 2, text: t('团队') },
];

const state = reactive({
  columns: [
    {
      title: t('会员UID'),
      align: 'center',
      key: 'SubUid',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
    },
    {
      align: 'center',
      title: t('金额'),
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      key: 'Amount',
      render: (record: any) => {
        return h('span', { class: record.Amount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, formatWinFail(record.Amount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      title: t('时间'),
      key: 'CreatedAt'
    },
    {
      align: 'center',
      title: t('归属'),
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      key: 'Typ',
      render: (record: any) => {
        return h('span', {}, record.Typ == 1 ? t('直属') : t('团队'));
      }
    },
  ],
  total: 0,
  data: []
});
const themedColumns = computed(() => state.columns.map((c: any) => c.stylehead ? { ...c, stylehead: c.stylehead.replace('#6d728d', headBg.value) } : c))
const data = reactive<{
  Currency: string; // 币种
  StartTime?: string; // 开始时间
  EndTime?: string; // 结束时间
  Typ?: number;
  Uid?: number;
  UserAccount?: string;
  Page: { Idx: number; Size: number };
}>({
  Currency: mUser.user.Currency,
  Typ: dictTyps[0].value || 0,
  Page: { Idx: 1, Size: 20 }
});
function getOrder(Idx = 1) {
  if (!mUser.isLogin) return;
  if (data.Page.Idx != Idx) {
    data.Page.Idx = Idx;
  }
  data.Uid = parseInt(uidVip.value || '0')

  data.EndTime = dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined;
  data.StartTime = dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined;
  data.Currency = mUser.user.Currency;
  uni.showLoading();
  userTransferSubBalancePage(data)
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
onShow(() => {
  getOrder();
});
watch(
  () => mUser.user.Currency,
  () => {
    getOrder();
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

.inUnset {
  flex: unset;
}

.bg {
  background: var(--theme-n-color-2)
}
</style>
