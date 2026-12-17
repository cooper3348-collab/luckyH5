<template>
  <div class="totalView py-[11rpx] f-row f-a-c j-auto">
    <p style="width: 33%" class="text-center f-col f-a-c fz-12">
      <span>
        {{ $t('投注总额') }}
      </span>
      <span>
        {{ TotalOrder.BetAmount || 0 }}
      </span>
    </p>
    <p style="width: 33%" class="text-center f-col f-a-c fz-12">
      <span>
        {{ $t('派奖总额') }}
      </span>
      <span>
        {{ TotalOrder.SettleAmount || 0 }}
      </span>
    </p>
    <p style="width: 33%" class="text-center f-col f-a-c fz-12">
      <span>
        {{ $t('盈利总额') }}
      </span>
      <span>
        {{ TotalOrder.ProfitAmount || 0 }}
      </span>
    </p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  props: {
    TotalOrder: {
      type: Object,
      default: () => ({
        BetAmount: '0',
        SettleAmount: '0',
        ProfitAmount: '0'
      })
    }
  }
});
</script>
