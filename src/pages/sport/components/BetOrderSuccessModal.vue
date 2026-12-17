<script setup lang="ts">
import { useGlobalModalStore } from '@/store';
import { useBetCart as useBetCartStore, type IBetCartItem } from '@/store';
import { onMounted, computed } from 'vue';
import dayjs from 'dayjs';
import { t } from '@/i18n';
import { useUser as useUserStore } from '@/store';
import footballIcon from '@/static/lottery/icons/game/football.png';
import basketballIcon from '@/static/lottery/icons/game/basketball.png';
import tennisIcon from '@/static/lottery/icons/game/tennis.png';
import baseballIcon from '@/static/lottery/icons/game/baseball.png';
import cricketIcon from '@/static/lottery/icons/game/cricket.png';
import pokerIcon from '@/static/lottery/icons/game/poker.png';
import game7Icon from '@/static/lottery/icons/game/game7.png';
import game8Icon from '@/static/lottery/icons/game/game8.png';
import game9Icon from '@/static/lottery/icons/game/game9.png';
const globalModalStore = useGlobalModalStore();
const betCartStore = useBetCartStore();
const userStore = useUserStore();
const gamesType = [
  // {
  //   icon: "mic",
  //   value: 0,
  // },
  {
    icon: footballIcon,
    value: 1
  },
  {
    icon: basketballIcon,
    value: 3
  },
  {
    icon: tennisIcon,
    value: 5
  },
  {
    icon: baseballIcon,
    value: 7
  },
  {
    icon: cricketIcon,
    value: 14
  },
  {
    icon: pokerIcon,
    value: 93
  },
  {
    icon: game7Icon,
    value: 95
  },
  {
    icon: game8Icon,
    value: 100
  },
  {
    icon: game9Icon,
    value: 101
  }
];

// 賽事類型tab
const typeList = computed(() => [
  {
    name: t('滚球'),
    value: 1
  },
  {
    name: t('即將'),
    value: 6
  },
  {
    name: t('今日'),
    value: 3
  },
  {
    name: t('早盤'),
    value: 4
  },
  {
    name: t('串場'),
    value: 2
  },
  {
    name: t('冠军'),
    value: 7
  }
]);

const odtList = computed(() => [
  {
    name: t('欧洲盘'),
    value: 1
  },
  {
    name: t('香港盘'),
    value: 2
  },
  {
    name: t('马来盘'),
    value: 3
  },
  {
    name: t('印尼盘'),
    value: 4
  },
  {
    name: t('美盘'),
    value: 5
  }
]);
onMounted(() => {
  console.log('success modal mounted', betCartStore.successItems);
});

const onConfirmButtonClick = () => {
  globalModalStore.hide();
};

/**
 * 可赢金额=投注金额*赔率-投注金额
 * 如1070=1000*2.07-1000
 */
const canWin = computed(() => {
  let money = 0;
  betCartStore.successItems.forEach((item: IBetCartItem) => {
    const { unitStake } = item;
    const odds = item.opSon.od;
    money += Number(unitStake) * Number(odds) - Number(unitStake);
  });
  return money.toFixed(2);
});
function sumItem(item: IBetCartItem) {
  const odds = item.opSon.od;
  return (Number(item.unitStake) * Number(odds) - Number(item.unitStake)).toFixed(2);
}
function getGameIconUrl(sid: number) {
  const game = gamesType.find((item) => item.value === sid);
  if (!game) return;
  return game.icon;
}
function getOdtname(odt: number) {
  return t(odtList.value?.find((x) => x.value == odt)?.name || '欧洲盘');
}
const typeListName = computed(() => t(typeList.value?.find((x) => x.value == betCartStore.matchTyp)?.name || '滚球'));
</script>

<template>
  <div id="bet-order-success-modal">
    <div class="header">
      {{ $t('已提交') }}
    </div>
    <div class="content">
      <div class="content-header">
        <div class="left">
          <umy-img src="@/static/lottery/icons/check-circle.svg" />
          {{ $t('投注成功') }}
        </div>
        <div class="right">
          <div class="bet-order-count">
            <span>{{ $t('共') }}</span>
            <span class="number">{{ betCartStore.successItems.length }}</span>
            <span>{{ $t('筆') }}</span>
          </div>
          <div class="bet-order-win-amount">
            <span>{{ $t('可赢') }}</span>
            <span class="number">{{ canWin }}</span>
          </div>
        </div>
      </div>
      <div class="item-list">
        <!--注單資訊-->
        <div class="bet-item" v-for="item in betCartStore.successItems" :key="item.gameItem.id">
          <div class="title">
            <div class="left">
              <umy-img :src="getGameIconUrl(Number(item.gameItem.sid))" width="22" height="22" />
              <span>{{ typeListName }}</span>
              <span>{{ dayjs.unix(item.gameItem.bt / 1000).format('MM-DD HH:mm') }}</span>
            </div>
            <div class="status">
              <umy-img src="@/static/lottery/icons/check-circle-outline.svg" />
              <span>{{ $t('已确认') }}</span>
            </div>
          </div>
          <div class="detail">
            <div class="row">
              <div class="text-primary">{{ item.mgItem.nm }}</div>
              <div>{{ getOdtname(item.opSon.odt) }}</div>
            </div>
            <div class="row">
              <div class="text-primary">{{ item.gameItem.nm }}</div>
              <div></div>
            </div>
            <div class="row">
              <div class="text-primary">{{ item.opSon.na }} {{ item.opSon.nm }} @{{ item.opSon.od }}</div>
              <div></div>
            </div>
            <div class="row">
              <div>
                <span>{{ $t('投注') }}</span>
                {{ userStore.user.Currency }}
                <span class="text-primary text-bold">{{ item.unitStake }}</span>
              </div>
              <div></div>
            </div>
            <div class="row">
              <div>
                <span class="text-secondary">{{ $t('可赢') }}</span>
                {{ userStore.user.Currency }}
                <span class="text-secondary text-bold">{{ sumItem(item) }}</span>
              </div>
              <div class="time text-secondary">
                {{ dayjs(new Date()).format('MM-DD HH:mm') }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="content-footer">
        <div class="button" @tap="onConfirmButtonClick">{{ $t('確定') }}</div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
#bet-order-success-modal {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  height: 100%;

  .header {
    display: flex;
    align-items: center;
    height: 88rpx;
    width: 100%;
    max-width: 710rpx;
    background-color: var(--theme-color, #0c186c);
    border-radius: 40rpx 40rpx 0 0;
    color: white;
    font-weight: bold;
    font-size: 32rpx;
    padding: 0 20rpx;
  }

  .content {
    display: flex;
    flex-direction: column;
    min-height: 554rpx;
    width: 100%;
    max-width: 710rpx;
    position: relative;

    &::before {
      background-color: var(--theme-color, #0c186c);
      height: 40rpx;
      width: 100%;
      position: absolute;
      top: 0;
      z-index: 0;
      content: '';
    }

    .content-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 28rpx;
      background: rgb(245, 245, 245);
      border-radius: 40rpx 40rpx 0 0;
      height: 100rpx;
      z-index: 1;

      .left {
        display: flex;
        align-items: center;
        color: white;
        gap: 4rpx;
        height: 60rpx;
        width: 162rpx;
        border-radius: 200rpx;
        background: rgb(139, 175, 53);
        font-size: 24rpx;
        font-weight: 500;
        padding: 20rpx 12rpx;
      }

      .right {
        display: flex;
        flex-direction: column;
        font-weight: 500;
        font-size: 24rpx;
        color: rgb(153, 153, 153);

        > div {
          display: flex;
          flex-direction: row;
          gap: 10rpx;
          justify-content: flex-end;
        }

        .number {
          color: var(--theme-color, #0c186c);
        }
      }
    }

    .item-list {
      display: flex;
      flex-direction: column;
      padding: 24rpx 28rpx 0 28rpx;
      // min-height: 400rpx;
      max-height: 1000rpx;
      overflow-y: scroll;
      background: white;

      .bet-item {
        display: flex;
        flex-direction: column;

        .title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 26rpx;

          .left {
            display: flex;
            flex-direction: row;
            gap: 18rpx;
            font-weight: bold;
            color: rgb(51, 51, 51);
          }

          .status {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 12rpx;
            height: 48rpx;
            border-radius: 12rpx;
            border: 2rpx solid rgb(223, 223, 223);
            color: rgb(139, 175, 53);
            font-size: 24rpx;
            font-weight: 500;
          }
        }

        .detail {
          display: flex;
          flex-direction: column;
          gap: 2rpx;
          padding-left: 62rpx;

          .row {
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            font-size: 24rpx;
            line-height: 40rpx;
            letter-spacing: -0.48rpx;

            .text-primary {
              color: rgb(51, 51, 51);
            }

            .text-secondary {
              color: rgb(153, 153, 153);
            }

            .text-bold {
              font-weight: bold;
            }
          }
        }
      }
    }

    .content-footer {
      display: flex;
      align-items: center;
      justify-content: center;
      background: white;
      padding: 24rpx;
      border-radius: 0 0 40rpx 40rpx;

      .button {
        flex: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 16rpx;
        background-color: var(--theme-color, #0c186c);
        color: white;
        font-size: 32rpx;
        height: 88rpx;
      }
    }

    .background-overlay {
      background-color: var(--theme-color, #0c186c);
      height: 40rpx;
      width: 100%;
      position: absolute;
      top: 0;
      z-index: 0;
    }
  }
}
</style>
