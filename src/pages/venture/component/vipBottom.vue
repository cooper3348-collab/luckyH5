<template>
  <view class="f-col pb-[cal(--hy-nav-h)]">
    <view class="f-row f-a-c j-s-e mt-[20rpx]">
      <umy-date v-model="dateTime" class="w-[100%] vip-date-picker" :showTimeType="true"
        @update:timeType="(v) => { TimeType = v }" @update:modelValue="getCoopSubPage(1)"
        @show="(v) => { emits('showNav', v) }" />
    </view>
    <view class="f-row f-a-c j-s-e px-[26rpx] my-[20rpx]" style="--theme-n-color-3: #eff0f7">
      <uni-easyinput v-model="uidVip" type="number" class="!h-[78rpx] vip-uid-input" :placeholder="t('请输入会员UID')" />
      <view class="w-[10rpx]"></view>

    </view>
    <view class="f-row f-a-c px-[26rpx]">
      <view class="flex-1" />
      <nut-button type="primary" custom-color="#ebedf5" @tap="(uidVip = ''), (dateTime = []), getCoopSubPage(1)"
        class="!h-[73rpx] !w-[160rpx]">
        <span class="text-[#000]">
          {{ $t('重置') }}
        </span>
      </nut-button>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" custom-color="var(--theme-color)" @tap="getCoopSubPage(1)"
        class="!h-[73rpx] !w-[160rpx]">{{
          $t('查询')
        }}
      </nut-button>
    </view>
    <view class="mt-[24rpx]" style="overflow: hidden;">
      <scroll-view scroll-x style="width: 100%; overscroll-behavior-x: none;" @touchstart="onTouchStart"
        @touchmove="onTouchMove" @scroll="onScrollUpdate">
        <view style="display: inline-flex;" v-if="state.data.length > 0">
          <view class="sticky-left min-w-[160rpx]">
            <nut-table bordered :striped="true" :columns="scrollColumns1" :data="state.data">
              <template #nodata></template>
            </nut-table>
          </view>
          <nut-table bordered :striped="true" @sorter="sortList" :columns="scrollColumns" :data="state.data"
            custom-class="nut-table-body">
            <template #nodata>
              <view class="pt-[40rpx]">
                <umy-img src="src\static\venture\nodata.png" class="h-[200rpx]" />
              </view>
            </template>
          </nut-table>
        </view>
        <view v-else>
          <nut-table bordered :striped="true" @sorter="sortList" :columns="themedColumns" :data="state.data"
            custom-class="nut-table-body">
            <template #nodata>
              <view class="pt-[40rpx]">
                <umy-img src="src\static\venture\nodata.png" class="h-[200rpx]" />
              </view>
            </template>
          </nut-table>
        </view>
      </scroll-view>
    </view>
    <view class="w-[100%] f-row f-cc" v-if="state.total > 20">
      <nut-pagination v-model="state.currentPage" :total-items="state.total" :show-page-size="4" :items-per-page="20"
        @change="getCoopSubPage" force-ellipses />
    </view>
  </view>
</template>
<script setup lang="ts">
import { t } from "@/i18n";
import { computed, h, inject, onMounted, reactive, ref, type Ref } from "vue";
import { formatDateTime, shortcuts } from "@/utils/time";
import { coopSubPage } from "@/api/coop";
import { useUser } from "@/store";
import { useTheme } from "@/store/data/theme";
import { onShow } from "@dcloudio/uni-app";
import type { ICoopRebatePromoCfg } from "@/api/venture";

// 点位功能仅无限代模式（多方案）才展示
const promoCfg = inject<Ref<ICoopRebatePromoCfg>>('promoCfg');
const isInfiniteMode = computed(() => promoCfg?.value?.InfiniteMode === 1);
const canEdit = computed(() => promoCfg?.value?.AllowModifySub);

interface Props {
  type?: number;
}
const props = withDefaults(defineProps<Props>(), {
  type: 0,
});
onMounted(() => {
  SortOrder.value[1] = true
  SortOrder.value[2] = true
  SortOrder.value[3] = true
  SortOrder.value[4] = true
})

const theme = useTheme();
const headBg = computed(() => (theme.getTheme === 'orange' ? '#8D796B' : '#6d728d'));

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
        return h('view', { class: 'f-row f-cc' }, [
          h('span', {
            class: 'text-[var(--theme-color)]',
            onClick: () => {
              goDetail(record)
            }
          }, t('详情')),
          ...(record.Typ == 1 && isInfiniteMode.value && canEdit.value ? [
            h('span', { class: 'mx-[10rpx] text-[#ddd]' }, ' '),
            h('span', {
              class: 'text-[var(--theme-color)]',
              onClick: () => {
                goRebate(record)
              }
            }, t('点位'))
          ] : [])
        ]);
      }
    },
  ],
  data: [],
  total: 0,
  currentPage: 1
});

const mUser = useUser();
const dateTime = ref(shortcuts(['day', 'yesterday', 'last7Days', 'last30Days'])[0].value());
const TimeType = ref(0)
const SortField = ref(0)
const SortOrder = ref({} as any)
const themedColumns = computed(() => state.columns.map((c: any) => c.stylehead ? { ...c, stylehead: c.stylehead.replace('#6d728d', headBg.value) } : c))
const scrollColumns = computed(() => themedColumns.value.slice(2, themedColumns.value.length))
const scrollColumns1 = computed(() => themedColumns.value.slice(0, 2))
const uidVip = ref('');
const emits = defineEmits(['goDetail', 'goRebate', 'showNav']);

// 防止 iOS 左边界橡皮筋回弹
const _scrollLeft = ref(0);
let _touchStartX = 0;
function onScrollUpdate(e: any) {
  _scrollLeft.value = e.detail?.scrollLeft ?? 0;
}
function onTouchStart(e: any) {
  _touchStartX = e.touches[0].clientX;
}
function onTouchMove(e: any) {
  const deltaX = e.touches[0].clientX - _touchStartX;
  // 在左边界继续右滑时阻止默认行为，避免页面级橡皮筋
  if (_scrollLeft.value <= 0 && deltaX > 0) {
    e.preventDefault();
  }
}
function sortList(column: any) {
  if (column.key == "RcghAmount") {
    if (SortField.value != 1) {
      SortOrder.value[1] = true
    } else {
      SortOrder.value[1] = !SortOrder.value[1]
    }
    SortField.value = 1

  } else if (column.key == "WithdrawAmount") {
    if (SortField.value != 2) {
      SortOrder.value[2] = true
    } else {
      SortOrder.value[2] = !SortOrder.value[2]
    }
    SortField.value = 2
  } else if (column.key == "BetAmount") {
    if (SortField.value != 3) {
      SortOrder.value[3] = true
    } else {
      SortOrder.value[3] = !SortOrder.value[3]
    }
    SortField.value = 3
  } else if (column.key == "PofitAmount") {
    if (SortField.value != 4) {
      SortOrder.value[4] = true
    } else {
      SortOrder.value[4] = !SortOrder.value[4]
    }
    SortField.value = 4
  }
  getCoopSubPage(1)

}
onShow(() => {
  getCoopSubPage(1);
})
function getCoopSubPage(Idx = 1) {
  if (!mUser.isLogin) return;
  if (state.currentPage != Idx) {
    state.currentPage = Idx;
  }
  uni.showLoading();
  coopSubPage({
    Currency: mUser.user.Currency,
    Typ: props.type,
    SortField: SortField.value,
    SortOrder: SortOrder.value[SortField.value] ? 2 : 1,
    Uid: parseInt(uidVip.value || '0'),
    Page: { Idx: state.currentPage, Size: 20 },
    ...(TimeType.value == 1
      ? {
        StartTime: dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined,
        EndTime: dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined,
      }
      : {
        RegStartAt: dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined,
        RegEndAt: dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined,
      }),
  })
    .then((res: any) => {
      if (res.status.Code == 'ES_1000') {
        state.data = res.data.Rows || [];
        state.total = res.data.Total || 0;
      }
    })
    .finally(() => {
      uni.hideLoading();
    });
}
function goDetail(item) {
  emits("goDetail", item)
}
function goRebate(item) {
  emits("goRebate", item)
}
</script>

<style lang="scss" scoped>
.sticky-left {
  position: sticky;
  left: 0;
  z-index: 10;
  background: white;
}

.title {
  font-family: SourceHanSansSC
}

:deep(.nut-button--normal) {
  font-size: 24rpx !important;
}

:deep(.uni-date__x-input) {
  font-size: 28rpx !important;
}

:deep(.uniui-clear) {
  font-size: 28rpx !important;
}

:deep(.uniui-calendar) {
  font-size: 28rpx !important;
}

:deep(.uni-easyinput__placeholder-class) {
  font-size: 30rpx !important;
}

:deep(.uni-input-input) {
  font-size: 30rpx !important;
}

:deep(.uni-date-x--border) {
  height: 77rpx;
}

.orange .vip-uid-input :deep(.uni-easyinput__placeholder-class) {
  color: #3f4451 !important;
}

.orange .text-\[\#000\] {
  color: #3f4451 !important;
}

.orange .vip-date-picker :deep(.uni-date__x-input) {
  color: #3f445a !important;
}
</style>
