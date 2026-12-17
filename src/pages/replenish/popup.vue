<script lang="ts">
import { defineComponent } from 'vue';
import BankPay from './BankPay.vue';
import PayChannel from './PayChannel.vue';
import VirtualCoinPay from './VirtualCoinPay.vue';

export default defineComponent({
  components: { PayChannel, BankPay, VirtualCoinPay },
  name: 'rechargeList'
});
</script>

<script setup lang="ts">
import { ref } from 'vue';

const showTyp = ref<'PayChannel' | 'BankPay' | 'VirtualCoinPay'>('PayChannel');
const props = defineProps<{ selItem: any }>();
const emits = defineEmits(['close']);
const sucData = ref({});
function sucFun(item: any) {
  showTyp.value = item.type;
  sucData.value = item;
}
</script>

<template>
  <view class="p-r">
    <uni-icons type="closeempty" class="p-a right-[16rpx] top-[16rpx]" size="50rpx" @tap="$emit('close')" />
    <pay-channel v-bind="{ selItem }" v-if="showTyp == 'PayChannel'" @close="emits('close')" @suc="sucFun" />
    <bank-pay :query="sucData" v-else-if="showTyp == 'BankPay'" />
    <VirtualCoinPay :query="sucData" v-else-if="showTyp == 'VirtualCoinPay'" />
  </view>
</template>

<style lang="scss" scoped></style>
