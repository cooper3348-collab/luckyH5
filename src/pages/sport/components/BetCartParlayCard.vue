<script setup lang="ts">
import BetCartCalculator from './BetCartCalculator.vue';
import { useBetCart as useBetCartStore } from '@/store';
// import { betTypeName } from '@/utils/sportTypeName';
import type { ISosData } from '@/api/fb';
// import { t } from "@/lang/index";
import { computed } from 'vue';
import { betTypeName } from '../olympic';
const betCartStore = useBetCartStore();

const props = defineProps({
  isParlayMode: {
    type: Boolean,
    default: false
  },
  sos: {
    type: Array as () => ISosData[],
    default: () => []
  }
});
const list = computed(() => {
  const { betMultipleData, items } = betCartStore;
  const newList = betMultipleData
    .filter((item) => (item.seriesValue <= items.length && item.seriesValue !== 0) || (item.seriesValue === 0 && items.length > 2))
    .reverse();
  return newList;
});

// 阶乘
const factorial = (n: number): any => {
  if (n === 0 || n === 1) {
    return 1;
  }
  return n * factorial(n - 1);
};

const getNum = (seriesValue: number) => {
  // 总数n
  const n = betCartStore.items.length;
  // 组合数C
  return factorial(n) / (factorial(seriesValue) * factorial(n - seriesValue));
};
const getSos = (seriesValue: number) => {
  return props.sos.find((x) => x.sn == seriesValue);
};
</script>

<template>
  <div class="bet-cart-parlay-card">
    <div class="parlay-item" v-for="(item, index) in list" :key="item.seriesValue">
      <div class="parlay-header">
        <div class="left">
          <div class="title" v-if="item.seriesValue === 0">
            {{ betTypeName[betCartStore.items.length].text }}
            <span>{{ getSos(item.seriesValue)?.in }}{{ $t('注') }}</span>
          </div>
          <div class="title" v-else>
            {{ item.thirdRemark }}
            <span v-if="item.seriesValue !== betCartStore.items.length"> {{ getNum(item.seriesValue) }} {{ $t('注') }}</span>
          </div>
        </div>
        <div class="right">
          <div class="odds"><span v-if="getSos(item.seriesValue)?.sodd">@</span>{{ getSos(item.seriesValue)?.sodd }}</div>
          <div>{{ $t('限額') }}: {{ getSos(item.seriesValue)?.mi.toLocaleString() }} ~ {{ getSos(item.seriesValue)?.mx.toLocaleString() }}</div>
        </div>
      </div>
      <BetCartCalculator :showReminder="false" :isParlayMode="props.isParlayMode" :betMultipleItem="item" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.bet-cart-parlay-card {
  background-color: white;
  border-radius: 40rpx;
  font-size: 24rpx;
  letter-spacing: 0;
  line-height: 1;
  padding: 20rpx 40rpx 60rpx;
  width: 100%;

  .parlay-item {
    padding-bottom: 10rpx;
    margin-bottom: 20rpx;

    .parlay-header {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      // align-items: center;
      margin-bottom: 24rpx;

      .left {
        display: flex;
        align-items: center;

        .title {
          color: black;
          font-weight: bold;
          font-size: 28rpx;
          margin-right: 10rpx;
        }

        .mention {
          color: #666666;
          font-size: 24rpx;
          font-weight: 600;
        }
      }

      .right {
        display: flex;
        flex-direction: column;
        gap: 7rpx;

        .odds {
          color: var(--theme-color, #0c186c);
          font-size: 40rpx;
          font-weight: 600;
          text-align: right;
        }
      }
    }
  }
}
</style>
