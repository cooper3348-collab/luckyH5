<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { useUser as useUserStore } from '@/store';
import type { IBetMultipleData } from '@/api/fb';
import { useBetCart as useBetCartStore, type IBetCartItem } from '@/store';
import type { IBmsData } from '@/api/fb';

const props = defineProps({
  showReminder: {
    type: Boolean,
    default: true
  },
  isParlayMode: {
    type: Boolean,
    default: false
  },
  betItem: {
    type: Object as () => IBetCartItem,
    default: null
  },
  betMultipleItem: {
    type: Object as () => IBetMultipleData,
    default: null
  },
  bms: {
    type: Object as () => IBmsData,
    default: null
  }
});

const activeItem = computed(() => (props.isParlayMode ? props.betMultipleItem : props.betItem));

const keyList = [
  { value: '1', class: 'calc-btn' },
  { value: '2', class: 'calc-btn' },
  { value: '3', class: 'calc-btn' },
  { value: '1000', class: 'calc-btn calc-btn--blue' },
  { value: '4', class: 'calc-btn' },
  { value: '5', class: 'calc-btn' },
  { value: '6', class: 'calc-btn' },
  { value: '5000', class: 'calc-btn calc-btn--blue' },
  { value: '7', class: 'calc-btn' },
  { value: '8', class: 'calc-btn' },
  { value: '9', class: 'calc-btn' },
  { value: '10000', class: 'calc-btn calc-btn--blue' },
  { value: '.', class: 'calc-btn calc-btn--md-text' },
  { value: '0', class: 'calc-btn' },
  { value: 'cross', class: 'calc-btn' },
  { value: 'MAX', class: 'calc-btn calc-btn--gradient calc-btn--sm-text' }
];

const userStore = useUserStore();
const betCartStore = useBetCartStore();

const onInputFocus = () => {
  betCartStore.showItemKeyboard(activeItem.value, props.isParlayMode);
};
onMounted(() => {
  if (betCartStore.items.length === 1) {
    betCartStore.showItemKeyboard(betCartStore.items[0], props.isParlayMode);
  }
});

const handleKeyboardClick = (value: string) => {
  // console.log(value)
  betCartStore.setItemBetMoney(activeItem.value, value, props.isParlayMode);
};
</script>

<template>
  <div class="bet-cart-calc">
    <div class="reminder" v-if="props.showReminder">
      <div>{{ $t('单注限额') }} : {{ bms?.smin?.toLocaleString() }}~{{ bms?.smax?.toLocaleString() }}</div>
    </div>
    <div class="input" @tap="onInputFocus">
      <div class="currency">{{ userStore.user?.Currency }}</div>
      <div class="amount">{{ activeItem?.unitStake || '' }}</div>
    </div>
    <div class="calculator" v-if="activeItem?.showKeyboard">
      <div :class="item.class" v-for="item in keyList" :key="item.value" @touchend="handleKeyboardClick(item.value)">
        <nut-icon name="close" v-if="item.value === 'cross'" />
        <span v-else>{{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.bet-cart-calc {
  display: flex;
  flex-direction: column;

  .reminder {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    gap: 20rpx;
    font-size: 24rpx;
    line-height: 40rpx;
    font-weight: bold;
    color: rgb(153, 153, 153);
    margin-bottom: 6rpx;
  }

  .input {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-radius: 32rpx;
    border: 2rpx solid rgb(229, 229, 229);
    width: 100%;
    height: 112rpx;
    padding: 20rpx 30rpx;
    font-size: 36rpx;
    line-height: 40rpx;

    .currency {
      color: rgb(51, 51, 51);
      font-weight: bold;
      letter-spacing: -0.48rpx;
    }

    .amount {
      color: rgb(51, 51, 51);
    }
  }

  .calculator {
    margin-top: 30rpx;
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 26rpx;

    .calc-btn {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 148rpx;
      height: 80rpx;
      font-size: 40rpx;
      font-weight: bold;
      letter-spacing: -0.48rpx;
      background: white;
      box-shadow: 0rpx 4rpx 12rpx 0rpx rgb(106, 106, 106, 0.18);
      border-radius: 200rpx;

      &--blue {
        color: var(--theme-color, #0c186c);
      }

      &--gradient {
        box-shadow: 0rpx 4rpx 12rpx 0rpx rgb(106, 106, 106, 0.18);
        background: linear-gradient(90deg, rgb(75, 88, 240), rgb(16, 31, 112));
        color: white;
      }

      &--sm-text {
        font-size: 32rpx;
      }

      &--md-text {
        font-size: 44rpx;
      }
    }
  }
}
</style>
