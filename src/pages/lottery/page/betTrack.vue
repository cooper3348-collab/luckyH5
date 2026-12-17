<template>

  <nut-popup teleport="body" v-model:visible="show" :z-index="4005">
    <div class="bg-[#fff] rounded-[20rpx] ">
      <div class="w-[596rpx] h-[996rpx] f-col f-a-c j-s-e p-[20rpx]">
        <div class="f-col p-r over w-[100%] p-[20rpx] h-[140rpx] f-s">
          <b class="fz-12 leading-[34rpx] z-2">{{ $t('追号确认') }}</b>
          <p class="fz-12 leading-[34rpx] z-2 mt-[16rpx]" style="color: #666">{{ decodeURIComponent(reqData.Title || '--') }}</p>
          <p class="fz-12 leading-[34rpx] z-2" style="color: #666">
            {{ data?.[0]?.Order + '~' + data?.slice(-1)[0]?.Order }}
          </p>
          <i class="w-[156rpx] h-[156rpx] p-a right-[0rpx] top-[20rpx]">
            <umy-img :src="`src/static/lottery/typeicon/${lotteryImgbgs[reqData.LotteryCode]}`" class="w-[100%] h-[100%]" />
          </i>
        </div>
        <div class="f-col w-[100%] f-g overy mt-[20rpx]" style="color: #333">
          <div class="f-row j-s-e mt-[24rpx] fz-14 p-[12rpx] leftColor" v-for="baske in basketsArrs" :key="baske.code">
            <span>{{ mSelNume(baske.code).TabName + ' ' + mSelNume(baske.code).PageName }}</span>
            <span v-if="baske.cName == undefined">{{ mSelNume(baske.code).cName|| '--' }}</span>
            <nut-ellipsis
                v-else
                direction="start"
                :content="baske.cName"
                :expand-text="t('展开')"
                :collapse-text="t('收起')"
                class="w-[100%] fz-12 sel_cname_p"
            />
          </div>
        </div>
        <div class="f-row f-s pb-[12rpx] w-[100%] pt-[16rpx] leftColor">
          {{ $t('共') }}
          <b class="mr-[6rpx] ml-[6rpx]" style="color: var(--theme-color, #0c186c)"> {{ totalLength * (data?.length || 1) }} </b>
          {{ $t('注') }}
          <b class="ml-[6rpx]" style="color: var(--theme-color, #0c186c)"> {{ totalVal }} </b>
        </div>
        <div class="f-row j-s-e w-[100%] f-s pb-[30rpx]">
          <nut-button style="width: 265rpx" class="h-[92rpx] leading-[92rpx]" type="info" @tap.stop="show = false">
            <span class="text-[#fff]">
              {{ $t('取消') }}
            </span>
          </nut-button>
          <nut-button type="primary" style="width: 265rpx" class="h-[92rpx] leading-[92rpx]" :loading="betLoading" @tap.stop="$emit('betConfime')">
            <span class="text-[#fff]">
              {{ $t('确认追号') }}
            </span>
          </nut-button>
        </div>
      </div>
    </div>
  </nut-popup>
</template>

<script setup lang="ts">
import { lotteryImgbgs } from '@/pages/view/casino/component';
import { computed, ref } from 'vue';
import { getBasket } from './basket';
import {t} from "@/i18n";

defineProps<{ totalVal: number | string; betLoading: boolean }>();
const data = ref<{ Mul: string; Sum: number; Order: string; }[]>();
const totalLength=ref(1)
const basketsArrs=ref([] as any)
defineEmits(['betConfime']);

const { mSelNume,  reqData } = getBasket();
const show = computed({
  set(bool: boolean) {
    if (!bool) {
      data.value = undefined;
    }
  },
  get() {
    return !!data.value;
  }
});

defineExpose({
  setData(nowLength:number,list:any,d?: { Mul: string; Sum: number; Order: string, }[]) {
    data.value = d;
    totalLength.value=nowLength
    basketsArrs.value=list
  }
});
</script>

<style lang="scss" scoped>
.dark {
  .leftColor {
    color: #fff;
  }
}

.dark_green {
  .leftColor {
    color: #fff;
  }
}

.van-popup:not(.van-toast) {
  border-radius: 20rpx !important;
}

.overy {
  overflow: hidden auto;
}
</style>
