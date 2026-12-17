<template>
  <div class="line3" v-if="visible">
    <umy-img src="@/static/home/show.png" alt="" class="img" />
    <div class="betContent">
      <div class="flex title">
        <umy-img class="w-[40rpx] h-[40rpx] icon" :src="'src/static/lottery/typeicon/' + lotteryIcon" />
        <div>{{ lotteryName }}</div>
      </div>
      <div class="fz-12">{{ periodNo }}</div>

      <template v-if="successList?.length">
        <div v-for="child in successList" :key="JSON.stringify(child)">
          <div class="f-row f-cc pl-[16rpx] pr-[16rpx] fz-14">
            <p class="text-n-e over" :title="playTitle(child)">
              {{ child.PlayTypName }} - {{ child.PlaySubTypName }} - <span v-for="it in child.PlayName" :key="it" class="smallIt">{{ it }}</span> -
            </p>
            <div class="f-s f-row f-a-c">
              <img :src="currencyImg" class="w-[30rpx] h-[30rpx]" />
              <span style="font-weight: bold">{{ child.Amount }} {{ currencyCode }}</span>
            </div>
          </div>
        </div>
        <div v-if="!isMe" class="btn">
          <nut-button style="scale: 0.94" type="primary" @tap.stop="onBetOrder(false)">
            {{ $t('跟投') }}
          </nut-button>
          <nut-button style="scale: 0.94" type="primary" @tap.stop="onBetOrder(true)">
            {{ $t('反投') }}
          </nut-button>
        </div>
      </template>

      <template v-else>
        <div class="f-row f-cc pl-[16rpx] pr-[16rpx] fz-14">
          <p class="text-n-e over">
            {{ orderItem.PlayTypName }} - {{ orderItem.PlaySubTypName }} -
            <span v-for="it in orderItem.BetDetail" :key="it" class="smallIt">{{ it }}</span> -
          </p>
          <div class="f-s f-row f-a-c">
            <img :src="currencyImg" class="w-[30rpx] h-[30rpx]" />
            <span style="font-weight: bold">{{ orderItem.Amount }} {{ orderItem.Currency }}</span>
          </div>
        </div>
        <div v-if="!isMe" class="btn">
          <nut-button style="scale: 0.94" type="primary" @tap.stop="onBetOrder(false)">
            {{ $t('跟投') }}
          </nut-button>
          <nut-button style="scale: 0.94" type="primary" @tap.stop="onBetOrder(true)">
            {{ $t('反投') }}
          </nut-button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useLotteryData as useLottery, useUser } from '@/store';
import { imgSrc } from '@/api/axios'; // 根据你项目实际引入
import { lotteryImgbgs } from '@/pages/view/casino/component';
const mLottery = useLottery();
const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  isMe: {
    type: Boolean,
    default: false
  }
});

const emits = defineEmits(['betOrder']);

const userStore = useUser();

const visible = computed(() => props.item.UserDefType === 1 || props.item.UserDefType === 2);

const orderItem = computed(() => props.item.Content?.orderItem || props.item.Content?.shareItem || {});

const lotteryIcon = computed(() => {
  const code = (props.item.Content?.shareItem?.bet?.List?.[0] || orderItem.value)?.LotteryCode;
  return lotteryImgbgs[code] || '';
});

const lotteryName = computed(() => {
  return (
    orderItem.value.LotteryCodeName ||
    (mLottery.getLotteryItem && mLottery.getLotteryItem((props.item.Content?.shareItem?.bet?.List?.[0] || orderItem.value)?.LotteryCode)?.Name) ||
    ''
  );
});

const periodNo = computed(() => {
  return props.item.Content?.shareItem?.result?.SuccessList?.[0]?.PeriodNo || orderItem.value.PeriodNum || '';
});

const successList = computed(() => {
  return props.item.Content?.shareItem?.result?.SuccessList || [];
});

const currencyCode = computed(() => props.item.Content?.shareItem?.bet?.Currency || orderItem.value.Currency || '');

const currencyImg = computed(() => imgSrc(userStore.getWalletItem(currencyCode.value).Image));

function playTitle(child) {
  return [child.PlayTypName, child.PlaySubTypName, ...(child.PlayName || [])].join('-');
}

function onBetOrder(isReverse = false) {
  emits('betOrder', props.item, isReverse);
}
</script>
<style lang="scss" scoped>
.line3 {
  text-align: center;
  width: 540rpx;
  box-shadow: 0 4rpx 12rpx rgba(106, 106, 106, 0.18);
  background-color: #fff;
  line-height: 44rpx;
  padding-top: 10rpx;
  border-radius: 16rpx;

  .img {
    margin: 10rpx auto 16rpx;
    width: 96rpx;
    height: 33rpx;
  }

  .betContent {
    padding: 20rpx 0;

    > div {
      margin-bottom: 8rpx;
    }

    .title {
      justify-content: center;
      color: var(--theme-color, #0c186c);

      .icon {
        margin-right: 10rpx;
      }
    }

    .amountLine {
      align-items: center;
      justify-content: center;

      img {
        margin: 0 10rpx;
      }
    }

    .textAmount {
      color: rgb(153, 153, 153);
    }

    .btn {
      margin: 16rpx 75rpx 0;

      button {
        height: 56rpx;
        border-radius: 16rpx;
      }
    }
  }
}
</style>
