<script setup lang="ts">
import { computed, h, onMounted, reactive, ref, watchEffect } from 'vue';
import { useUser } from '@/store';
import { getUserLevelList, userLevelConfig } from '@/api/user';
import { useConfig } from '@/store';
import UmyImg from "@/components/umy-img.vue";
import { t } from "@/i18n";
import { tdGetPlatform } from "@/api/third";
import { coopSupportInfo, coopSupportSendUserList, coopSupportUserList } from "@/api/coop";
import { imgSrc } from "@/api/axios";

const classTabId = ref(1)
const showHigh = ref(false)
const showNormal = ref(false)
const data = ref({})
const uid = ref('')
onMounted(() => {
  const item = uni.getStorageSync('support')
  if (item.agnet) {
    showNormal.value = item?.AgentSupportInfo?.NormalSupportInfo?.IsShow
    showHigh.value = item?.AgentSupportInfo?.HighSupportInfo?.IsShow
  } else {
    showNormal.value = item?.UserSupportInfo?.NormalSupportInfo?.IsShow
    showHigh.value = item?.UserSupportInfo?.HighSupportInfo?.IsShow
  }
  data.value = item
  getList()
})

const state = reactive({
  data: [] as any[],
  total: 0,
  currentPage: 1,
  columns: [
    {
      title: t('UID'),
      align: 'center',
      key: 'id',
      stylecolumn: 'font-size:24rpx;white-space:nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space:nowrap;color:#413d3f;border: unset;background:#F1F1F1;border-radius:14rpx 0px 0px 14rpx'
    },
    {
      title: t('注册时间'),
      align: 'center',
      key: 'created_at',
      stylecolumn: 'font-size:24rpx;white-space:nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space:nowrap;color:#413d3f;border: unset;background:#F1F1F1'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset;padding-top:15rpx;padding-bottom:15rpx;align-content:center',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;color:#413d3f;border:unset;background:#F1F1F1;',
      title: t('存款'),
      key: 'rcgh_amount',
      render: (record: any) => {
        return h('span', { class: 'amount' }, record.rcgh_amount);
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset;padding-top:15rpx;padding-bottom:15rpx;align-content:center',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;color:#413d3f;border:unset;background:#F1F1F1;',
      title: t('有效投注'),
      key: 'valid_bet_amount',
      render: (record: any) => {
        return h('span', { class: 'amount' }, record.valid_bet_amount);
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset;padding-top:15rpx;padding-bottom:15rpx;align-content:center',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;color:#413d3f;border:unset;background:#F1F1F1;border-radius:0 14rpx 14rpx 0',
      title: t('输赢'),
      key: 'profit_amount',
      render: (record: any) => {
        return h('span', { class: 'amount' }, record.profit_amount);
      }
    },
  ]
});
function getList() {
  uni.showLoading();
  coopSupportSendUserList({
    Uid: parseInt(uid.value || '0'),
    Typ: data.value.agent ? 2 : 1,
    SptTyp: data.value.High ? 2 : 1,
    Page: { Idx: state.currentPage, Size: 20 }
  }).then((res) => {
    state.data = res.Rows || []
    state.total = res.Total
    uni.hideLoading()
  })
}
</script>

<template>
  <view class="f-col bg-[white]  h-full">
    <view class="w-[100%] h-[17rpx] bg-[#F0F0F4]" />
    <view class="f-col px-[26rpx]">
      <view class="f-row  mt-[29rpx] j-s-e items-baseline">
        <view class="f-row f-a-c">
          <view class="w-[9rpx] h-[32rpx] bg-[#b55dee] rounded-[4rpx]" />
          <view class="text-[#242428] fz-16 ml-[18rpx]">{{ $t('扶持用户') }}</view>
        </view>
      </view>
      <view class="f-row f-a-c j-s-e  my-[20rpx]" style="--theme-n-color-3: #F1F1F1">
        <uni-easyinput v-model="uid" class="!h-[78rpx]" type="text" :placeholder="t('搜索下级UID')" />
        <view class="w-[10rpx]"></view>
        <nut-button type="primary" custom-color="var(--theme-color)" @tap="state.currentPage = 1; getList()"
          class="!h-[78rpx]">{{
            $t('查询')
          }}
        </nut-button>
      </view>
      <scroll-view scroll-x :showScrollbar="false">
        <nut-table bordered :columns="state.columns" custom-class="min-h-[300rpx]" :data="state.data">
          <template #nodata>
            <view class="mt-[250rpx] f-col f-cc">
              <umy-img src="src\static\electric_purple\support_empty.png" class="h-[200rpx]" />
              <view class="f-row text-[#413d3f] f-a-c fz-10">
                <view>{{ $t('搜索下级') }}</view>
                <view class="text-[#aa59f7]">{{ $t('【UID】') }}</view>
                <view>{{ $t('赠送彩金') }}</view>
              </view>
            </view>
          </template>
        </nut-table>
      </scroll-view>

      <view class="w-[100%] f-row f-cc" v-if="state.total > 20">
        <nut-pagination v-model="state.currentPage" :total-items="state.total" :show-page-size="4" :items-per-page="20"
          @change="getList" force-ellipses />
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.active-left {
  background: url('@/static/ranking/bg-6.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
}

.active-right {
  background: url('@/static/ranking/bg-7.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
}

.class-tab {
  height: 83rpx;
  background: linear-gradient(0.427turn, #fff 6.73%, #e6e8f2 55.77%, #f0f1f6 91.54%);
  border: 1px solid #d9dce9;
  border-radius: 20rpx 20rpx 0 0;
  overflow: hidden;
  color: #74767b;
}

.orange .active-left {
  background: url('@/static/ranking/orange/bg-6.png') no-repeat;
  background-size: 100% 100%;
}

.orange .active-right {
  background: url('@/static/ranking/orange/bg-7.png') no-repeat;
  background-size: 100% 100%;
}

.orange .bg-\[\#b55dee\] {
  background-color: #fc5800 !important;
}
</style>
