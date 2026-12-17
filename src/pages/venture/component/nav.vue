<template>
  <view v-show="code == 'home' || code == 'vip' || code == 'share' || code == 'finances' || code == 'my'"
    class="h-[var(--hy-nav-h)] f-s w-[100%] text-[#000]">
    <view
      class="h-[var(--hy-nav-h)] p-f left-[0] bottom-[0] pb-[var(--umy-nav-bottom)] rounded-[20rpx_20rpx_0_0]  w-[100%] f-row f-a-c f-s fz-12 bg-[#fff] box">
      <view class="text-center flex-1" :class="{
        'nav-name-active': code == nav.id
      }" v-for="nav in navTabs" :key="nav.id" @tap="$emit('change', nav)">
        <view class="f-col f-cc">
          <nut-badge v-if="nav.id == 'announcement'" :value="codef" :max="99" :top="10" :right="-21"
            custom-color="linear-gradient(315deg, #ea0811 0%, #ea0811 100%)" class="badge-container"> </nut-badge>
          <umy-img :src="nav.imgs[code == nav.id ? 1 : 0]" class="w-[39rpx] h-[39rpx]" />

          <span class="fz-10 mt-[5rpx]" :class="code == nav.id ? '' : 'nav-name-inactive'">
            {{ $t(nav.name) }}
          </span>
        </view>
      </view>
    </view>
    <view class="h-[100%] w-[100%]"></view>
  </view>
</template>

<script setup lang="ts">
import { navTabs } from '../page';
defineProps<{
  code: string;
  codef: number;
}>();
// defineProps<{ code:  string }>();
// defineProps<{ codef: number }>();

</script>

<style lang="scss" scoped>
.box {
  box-shadow: 0 2rpx 18rpx 0 rgba(59, 61, 66, 0.22);
}

.nav-name-inactive {
  color: #7c8ec1;
}

.orange .nav-name-inactive {
  color: #BCBCBC;
}

.nav-name-active {
  color: var(--theme-color);
}

.orange .nav-name-active {
  color: #fc5800 !important;
}
</style>
