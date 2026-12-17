<template>
  <nut-popup  v-model:visible="show" teleport="body" round :z-index="4005">
    <div class="w-[556rpx] h-[778rpx] f-col p-[80rpx] bg-[#fff] f-a-c j-s-e pb-[50rpx]">
      <h3 class="fz-22 leading-[60rpx]">
        {{ data.t ? $t('恭喜你 追注成功') : $t('恭喜你 投注成功') }}
      </h3>
      <p class="pt-[40rpx] pb-[40rpx]">
        <span> {{ $t('共') }} {{ dataVal }} </span>
        <span> {{ $t('合计') }} {{ data.value?.BetAmount || data.value?.Amount }} </span>
      </p>
      <umy-img src="@/static/game/svg/suc.svg" class="w-[280rpx] h-[340rpx]" />
      <nut-button type="primary" custom-color="var(--theme-color, #0c186c)" style="height: 80rpx" @tap.stop="show = false" block>
        {{ $t('确认') }}
      </nut-button>
      <!-- @tap.stop="({ name: 'chat-share' })" -->
<!--      <nut-button-->
<!--        type-->
<!--        block-->
<!--        v-if="!data.t"-->
<!--        style="height: 80rpx; margin-top: 12rpx"-->
<!--        @tap.stop="-->
<!--         show = false,-->
<!--          goRoute({-->
<!--            url: '/pages/chat/share'-->
<!--          })-->
<!--        "-->
<!--      >-->
<!--        {{ $t('去晒单') }}-->
<!--      </nut-button>-->
    </div>
  </nut-popup>
</template>

<script setup lang="ts">
import { goRoute } from '@/utils/route';
import { t } from '@/i18n';
import { computed, reactive } from 'vue';
defineProps<{ title?: string }>();
const data = reactive<{ value?: OData; t: boolean }>({ t: false });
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

interface OData extends OLotteryBetAdd {
  SucceessList?: any[];
  Amount?: number;
}
const dataVal = computed(() => {
  if (data.value?.SuccessList) {
    return data.value.SuccessList.reduce((Sun, x) => +x.BetNum + Sun, 0) + ' ' + t('注') + ' ';
  } else if (data.value?.SucceessList) {
    return (data.value.SucceessList[0]?.Data.length || 1) + ' ' + t('期') + ' ';
  } else {
    return ' ';
  }
});
defineExpose({
  setData(d: OData, track = false) {
    data.value = d;
    data.t = track;
  }
});
</script>

<style lang="scss" scoped>
.van-popup:not(.van-toast) {
  border-radius: 10px !important;
}
</style>
