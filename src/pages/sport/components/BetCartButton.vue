<script setup lang="ts">
import { useBetCart as useBetCartStore } from '@/store';
import { useUser as useUserStore } from '@/store';
const betCartStore = useBetCartStore();
const userStore = useUserStore();

const onBetCartButtonClick = (e: MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
  if (!!userStore.user.Id) {
    betCartStore.showCart();
  } else {
    userStore.popupSign('in');
    // router.push({ name: 'login' });
  }
};
</script>

<template>
  <div class="bet-cart-button p-f right-[10rpx] bottom-[190rpx]" @tap="(e) => onBetCartButtonClick(e)">
    <div class="bet-cart-badge">
      <div class="badge">{{ betCartStore.itemCounts }}</div>
    </div>
    <umy-img src="static/lottery/icons/betcart.svg" />
  </div>
  <!-- <BetCart v-model="betCartStore.show" /> -->
</template>

<style lang="scss" scoped>
.bet-cart-button {
  align-items: center;
  // background-color: var(--theme-color, #0c186c);
  border-radius: 20rpx;
  box-shadow: 4rpx 4rpx 12rpx 0 rgba(12, 24, 108, 0.3);
  display: flex;
  height: 88rpx;
  justify-content: center;
  margin-right: 20rpx !important;
  width: 88rpx;
  z-index: 3;
}
.bet-cart-badge {
  bottom: 72rpx;
  position: absolute;
  right: 4rpx;

  .badge {
    align-items: center;
    background-color: rgb(203, 2, 2);
    border-radius: 50%;
    color: white;
    display: flex;
    font-size: 26rpx;
    font-weight: 600;
    height: 32rpx;
    justify-content: center;
    line-height: 20rpx;
    width: 32rpx;
  }
}
</style>
