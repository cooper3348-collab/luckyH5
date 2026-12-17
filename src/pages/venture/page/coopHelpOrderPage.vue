<template>
  <view class="f-col bg-[white] h-[100%] pb-[var(--umy-nav-bottom)]">
    <view class="f-row f-a-c j-s-e">
      <umy-date v-model="dateTime" class="w-[100%]" sel="0"/>
    </view>
    <view class="f-row f-a-c j-s-e px-[24rpx] my-[20rpx]" style="--theme-n-color-3: #eff0f7">
      <uni-data-select v-model="data.Typ" :clear="false" @change="getCoopHelpOrderPage(1)"
                       :localdata="dictTyps" class="!h-[78rpx]"></uni-data-select>
      <view class="w-[10rpx]"></view>
      <nut-button
          type="primary"
          custom-color="#ebedf5"
          class="!h-[78rpx]"
          @tap="
          () => {
            (data.Typ = 1), (dateTime = []), getCoopHelpOrderPage(1);
          }
        "
      >
        <span class="text-[#000]">
          {{ $t('重置') }}
        </span>
      </nut-button>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" class="!h-[78rpx]" custom-color="var(--theme-color)" @tap="getCoopHelpOrderPage(1)">
        {{ $t('查询') }}
      </nut-button>
    </view>
    <view class="w-[100%] flex-1 bg-[var(--theme-n-color-2)]">
      <nut-table bordered :columns="themedColumns" custom-class="min-h-[300rpx]" :data="state.data">
        <template #nodata>
          <view class="pt-[40rpx]">
            <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]"/>
          </view>
        </template>
      </nut-table>
    </view>
    <view class="w-[100%] f-row f-cc" v-if="state.total > 20">
      <nut-pagination
          v-model="data.Page.Idx"
          :total-items="state.total"
          :show-page-size="4"
          :items-per-page="data.Page.Size"
          @change="
          (page) => {
            getCoopHelpOrderPage(page);
          }
        "
          force-ellipses
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import {coopHelpOrderPage, coopHelpOrderPageData, coopHelpTyp} from '@/api/coop';
import {t} from '@/i18n';
import {useUser} from '@/store';
import {formatDateTime, shortcuts} from '@/utils/time';
import {onShow} from '@dcloudio/uni-app';
import {computed, h, reactive, ref, watch} from 'vue';
import {formatWinFail} from "@/directive/numfmt";
import {useTheme} from '@/store/data/theme';

const mUser = useUser();
const theme = useTheme();
const headBg = computed(() => (theme.getTheme === 'orange' ? '#8D796B' : '#6d728d'));

const dateTime = ref(shortcuts(['day', 'yesterday', 'last7Days', 'last30Days'])[0].value());
const dictTyps = ref([] as any[]);

const state = reactive({
  columns: [
    {
      title: t('红利类型'),
      align: 'center',
      key: 'Tye',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      render: (record: any) => {
        return h('span', {}, record.Typ);
      }
    },
    {
      align: 'center',
      title: t('金额'),
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      key: 'Amount',
      render: (record: any) => {
        return h('span', {class: record.Amount > 0 ? 'amount text-[red]' : 'amount text-[green]'}, formatWinFail(record.Amount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      title: t('时间'),
      key: 'CreatedAt'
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
  Typ?: string;
  Page: { Idx: number; Size: number };
}>({
  Currency: mUser.user.Currency,
  Typ: "",
  Page: {Idx: 1, Size: 20}
});

function getCoopHelpOrderPage(Idx = 1) {
  if (!mUser.isLogin) return;
  if (data.Page.Idx != Idx) {
    data.Page.Idx = Idx;
  }
  data.EndTime = dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined;
  data.StartTime = dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined;
  data.Currency = mUser.user.Currency;
  uni.showLoading();
  coopHelpOrderPageData(data)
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
  coopHelpTyp().then((X) => {
    dictTyps.value=[]
    dictTyps.value.push({value: '', text: t('全部')})
    if (X.status.Code == 'ES_1000') {
      (X.data.Typs || []).forEach((x) => {
        dictTyps.value.push({value: x, text: x})
      })
    }
  })
  getCoopHelpOrderPage();
});
watch(
    () => mUser.user.Currency,
    () => {
      getCoopHelpOrderPage();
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
</style>
