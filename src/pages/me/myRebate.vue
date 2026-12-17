<script setup lang="ts">
defineOptions({ name: 'MyRebate' });
import { computed, onMounted, ref } from 'vue';
import { coopRebateUserApi, type IRebateSimpleItem } from '@/api/venture';
import { t } from '@/i18n';


const tabs = ref<{ label: string; leftHeader: string; list: IRebateSimpleItem[] }[]>([
  { label: t('三方游戏返点'), leftHeader: t('游戏类型'), list: [] },
  { label: t('28游戏返点'), leftHeader: t('游戏倍场'), list: [] }
]);
const activeIndex = ref(0);
const activeTab = computed(() => tabs.value[activeIndex.value]);

function getData() {
  coopRebateUserApi().then((res) => {
    tabs.value[1].list = res.data?.Lottery28List || [];
    tabs.value[0].list = res.data?.GameList || [];
  });
}

function goBack() {
  uni.navigateBack();
}

onMounted(() => {
  getData();
});
</script>

<template>
  <scroll-view scroll-y class="p-r w-[100%] h-[var(--layout-nonav-view-h)] bg-[#F5F7FD]">
    <div class="f-row w-[100%] px-[20rpx] py-[16rpx] typeTabs">
      <div v-for="(tab, idx) in tabs" :key="tab.label" class="w-[48%] mt-[15rpx]" :class="idx == 0 ? 'mr-[86rpx]' : ''">
        <nut-button block :custom-color="activeIndex === idx ? 'var(--theme-color, #0c186c)' : '#aaa9'"
          style="height: 68rpx; border-radius: 30rpx;  font-size: 28rpx" @tap="activeIndex = idx">
          {{ tab.label }}
        </nut-button>
      </div>
    </div>
    <div v-if="activeTab.list.length"
      class="f-col mx-[20rpx] rounded-[20rpx] overflow-hidden mt-[32rpx] border-1 border-[#bdc3d3]">
      <div class="f-row j-s-e f-a-c px-[24rpx] h-[92rpx]  fz-13 text-[#202a39]  rebate-row">
        <div class="flex-1 f-cc f-row">
          <umy-img src="@/static/venture/rebate_game_icon.png" class="w-[48rpx] mr-[8rpx]" />
          {{ activeTab.leftHeader }}
        </div>
        <div class="flex-1 f-cc f-row">
          <umy-img src="@/static/venture/rebate_percent_icon.png" class="w-[27rpx] mr-[8rpx]" />
          {{ $t('流水返点点位(%)') }}
        </div>
      </div>
      <div v-for="r in activeTab.list" :key="r.Name" class="f-row j-s-e f-a-c px-[24rpx] h-[92rpx] rebate-row">
        <div class="fz-14 flex-1 f-cc f-row">{{ r.Name }}</div>
        <div class="fz-14 font-[600] flex-1 f-cc f-row">{{ r.Rebate }}</div>
      </div>
    </div>
    <nut-empty v-else />
  </scroll-view>
</template>

<style lang="scss" scoped>
.rebate-row {
  border-bottom: 1rpx solid #bdc3d3;

  >div:first-child {
    align-self: stretch;
    border-right: 1rpx solid #bdc3d3;
  }

  &:nth-child(odd) {
    background: #e8eefa;
  }

  &:nth-child(even) {
    background: #fcfdff;
  }

  &:last-child {
    border-bottom: none;
  }
}
</style>
