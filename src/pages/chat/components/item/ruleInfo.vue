<script setup lang="ts">
import {ref, computed,watch} from 'vue';
import { t } from '@/i18n';
import {useLotteryData} from "@/store";
const emits = defineEmits(['update:show']);
const mLottery=useLotteryData()
const props = defineProps<{
  showRule: boolean;
  Mul:number;
}>();
const popupIndex = computed({
  get() {
    // show
    return props.showRule;
  },
  set(str: boolean) {
    emits('update:show', str);
  }
});

</script>

<template>
  <nut-popup v-model:visible="popupIndex" @close="popupIndex = false" pop-class="!bg-[white] w-[80%] !p-[0]"  round :z-index="4002">
    <view class="pop_top w-[245rpx] h-[8rpx] ml-[auto] mr-[auto]"/>
    <div class="f-col py-[40rpx] px-[22rpx]">
      <b class=" fz-15 text-[#000] font-[700]">{{ $t('玩法规则:') }}</b>
      <scroll-view scroll-y class="w-[100%] h-[800rpx]" >
        <view class="w-[100%] mt-[8rpx] fz-13 whitespace-pre-wrap "  v-html="mLottery.getRuleIntro"/>
      </scroll-view>

      <div class="mt-[40rpx] text-center fz-14 text-[#2b2b2b] font-[700]" @tap.show="popupIndex = false">
        {{ $t('我知道了') }}
      </div>
    </div>
  </nut-popup>
</template>

<style lang="scss" scoped>
.pop_top{
  background-image: linear-gradient(to top, #01d0ff, #09adff)
}
.pop_btn{
  background: url('@/static/chat/chat_btn.png');
  background-size: 100% 100%;
}
.pop_quick_btn{
  background: url('@/static/chat/chat_quick_btn.png');
  background-size: 100% 100%;
}
.pop_add_bet{
  background-image: linear-gradient(to top, #02cdff, #09acff);
}
.pop_bg{
  background: url('@/static/chat/chat_credit_pop_bg.png');
  background-size: 100% 100%;
  height: 66rpx;
  width: 112rpx;
}
</style>
