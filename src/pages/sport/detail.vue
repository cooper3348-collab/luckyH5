<template>
  <umy-theme>
    <head-back :show-close="true">
      <view class="pr-[10rpx] text-[#000]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </head-back>

    <view class="w-[100%] h-[var(--layout-nonav-view-h)] p-r over text-[#000]">
      <!-- <scroll-view scroll-y class=""> -->
      <SportDetail />
      <!-- {{ betCartStore.itemCounts }} -->
      <BetCartButton v-if="betCartStore.itemCounts > 0" />
      <BetCart v-model="betCartStore.show" />
      <!--投注彈窗，之後要放到全域，用vuex處理注單-->
      <!-- </scroll-view> -->
    </view>
  </umy-theme>
</template>
<script lang="ts">
import { defineComponent } from 'vue';
import headBack from '../view/head.vue';
import Home from './game.vue';
import { goBack } from '@/utils/route';
import SportDetail from './components/SportDetail.vue';
import BetCartButton from './components/BetCartButton.vue';
import BetCart from './components/BetCart.vue';
import { useBetCart } from '@/store';
export default defineComponent({
  components: { headBack, Home, SportDetail, BetCart, BetCartButton },
  setup(props, context) {
    const betCartStore = useBetCart();
    return {
      goBack,
      betCartStore
    };
  }
});
</script>

<style scoped></style>
