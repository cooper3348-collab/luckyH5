<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { lotteryRule, lotteryTypList } from '@/api/lottery';
import { t } from '@/i18n';
import {useLotteryData} from "@/store";
import {goRoute} from "@/utils/route";

const content=ref('')
</script>

<template>
  <view class="h-[100%]">
    <nut-textarea
        v-model="content"
        :placeholder="t('请详细描述您所碰到的问题')"
        :autosize="true"
        textarea-class="!border-[#dadada] !border-b-1 mx-[43rpx] !py-[40rpx] !fz-14 !text-[#5f6468a1]"
    />
    <view class="mx-[76rpx] py-[30rpx] rounded-[46rpx] text-center fz-16 text-[white] mt-[102rpx]" :class="content==''?'bg-[#d3adfb]  pointer-events-none':'bg-[#9331F5]'">
      {{$t('提交反馈')}}
    </view>
  </view>
</template>

<style lang="scss" scoped>
:deep(.nut-textarea){
  background-color: unset;

}
.orange .bg-\[\#9331F5\] {
  background-color: #fc5800 !important;
}
</style>
