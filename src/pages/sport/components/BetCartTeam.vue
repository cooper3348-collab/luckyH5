<script setup lang="ts">
import { computed } from 'vue';
import type { ListItem } from '@/api/fb';
import { useBetCart as useBetCartStore, type IBetCartItem } from '@/store';
import { sportTypeName } from '../olympic';
// import { sportTypeName } from '@/utils/sportTypeName';
const props = defineProps({
  betItem: {
    type: Object as () => IBetCartItem,
    required: true
  }
});
const betCartStore = useBetCartStore();

const gameItem = computed(() => props.betItem.gameItem || ({} as ListItem));

const onRemoveButtonClick = () => {
  betCartStore.removeItem(props.betItem);
};
</script>

<template>
  <div class="bet-cart-team">
    <div class="left">
      <div class="type">{{ $t(sportTypeName[gameItem.sid]) }} {{ props.betItem?.mgItem?.nm || '--' }}</div>
      <div class="league">{{ gameItem.lg?.na }}</div>
      <div class="team">{{ gameItem.nm }}</div>
    </div>

    <div class="right">
      <div class="remove-btn" @tap="onRemoveButtonClick">
        <umy-img src="@/static/lottery/icons/subtract-circle.svg" />
      </div>
      <div class="odds">
        <umy-img src="@/static/lottery/icons/select-arrow-up.svg" />
        <span class="fz-16">@{{ props.betItem?.opSon.od || '--' }}</span>
      </div>
      <div class="league">{{ props.betItem?.opSon.na }}</div>
    </div>
  </div>
</template>

<style lang="scss">
.bet-cart-team {
  display: flex;
  justify-content: space-between;

  .left {
    display: flex;
    flex-direction: column;
    gap: 4rpx;

    .type {
      line-height: 44rpx;
      font-size: 28rpx;
      font-weight: 500;
      color: rgb(51, 51, 51);
      text-align: left;
    }
    .league {
      line-height: 44rpx;
      color: rgb(153, 153, 153);
      font-size: 24rpx;
      font-weight: 500;
      text-align: left;
    }
    .team {
      font-size: 24rpx;
      line-height: 40rpx;
      color: rgb(51, 51, 51);
      text-align: left;
      font-weight: bold;
    }
  }

  .right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4rpx;

    .remove-btn {
      display: flex;
      justify-content: flex-end;
    }
    .odds {
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 8rpx;
      height: 46rpx;
      gap: 12rpx;
      padding: 20rpx 0;
      background: var(--theme-color, #0c186c);
      color: white;
      padding: 0 15rpx;

      > span {
        // font-size: 40rpx;
        // line-height: 40rpx;
      }
    }
    .league {
      font-size: 24rpx;
      line-height: 44rpx;
      color: rgb(153, 153, 153);
    }
  }
}
</style>
