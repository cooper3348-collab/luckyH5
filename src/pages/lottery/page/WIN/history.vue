<template>
  <view class="f-col h-[100%] w-[100%] j-s-e over">
    <view class="f-row f-a-c h-[84rpx] j-s-e bg-[#ccd1db] fz-14 text-[#fff] py-[20rpx] rounded-[12rpx_12rpx_0_0]">
      <view class="w-[33%] text-center">{{ $t('期号') }}</view>
      <view class="w-[33%] text-center">{{ $t('开奖号码') }}</view>
      <view class="w-[33%] text-center">{{ $t('结果') }}</view>
    </view>
    <div class="f-g over">
      <scroll-view scroll-y class="w-[100%] h-[100%]" @scrolltolower="() => $emit('nextPage')">
        <view class="f-row f-a-c h-[84rpx] j-s-e fz-14 text-[#000] py-[20rpx] even:bg-[#eee8]" v-for="li in periods" :key="li.Id">
          <view class="w-[33%] text-center">{{ li.PeriodNo }}</view>
          <view class="w-[33%] f-row f-cc">
            {{ li.Result[0] }}
          </view>
          <view class="w-[33%] f-row f-cc">
            <RGBALL :result="li.Result" />
          </view>
        </view>
      </scroll-view>
    </div>
  </view>
</template>
<script lang="ts">
import { defineComponent, ref, type PropType } from 'vue';
import { RGBALL } from '../../components/result/doms';

export default defineComponent({
  components: { RGBALL },
  props: {
    periods: {
      type: Array as PropType<OLotteryPeriod[]>,
      required: true
    }
  },
  setup(props, ctx) {
    const tigRef = ref();
    return {};
  }
});
</script>

<style lang="sass" scoped></style>
