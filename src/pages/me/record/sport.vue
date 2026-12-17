<template>
  <div>
    <div class="record !pb-[100rpx]" v-if="list.length > 0">
      <div class="record-item" v-for="(item, index) in list" :key="index" @tap="goToDetail(item)">
        <div class="record-item-title">
          <!-- {{ item.OrderId }} -->
          <div v-if="item.IsSeries">
            <umy-img src="src/static/lottery/game/chuan.jpg" width="22" />
            <span>{{ $t('串场') }}</span>
            <span>{{ item.SeriesValue }}{{ $t('注') }}</span>
            <span>{{ item.SeriesValue }}{{ $t('串') }}</span
            >1
          </div>
          <div v-else>
            <umy-img :src="getGameIconUrl(item.SportId)" width="22" alt="" srcset="" v-if="getGameIconUrl(item.SportId)" />
            <umy-img src="src/static/lottery/icons/game/basketball.png" width="22" v-else />
            {{ item.ModifyTime || '--' }}
          </div>
          <van-button size="small" class="statusBtn" v-if="orderTypeName[item.OrderStatus]">
            {{ $t(orderTypeName[item.OrderStatus] || '') || '--' }}
          </van-button>
        </div>

        <div class="record-item-body" v-for="child in item.BetDetail" :key="child.matchName">
          <!-- {{ item.SeriesValue }} -->
          <div class="winLine">
            <div>{{ child.marketName }}</div>
            <div class="text1">{{ getOdtname(child.oddsFormat) }}</div>
          </div>
          <div>{{ child.matchName }}</div>
          <div>{{ child.optionName }} @{{ child.odds }}</div>
        </div>

        <div class="line">
          <span class="text1">{{ $t('投注') }}</span>
          <img :src="imgSrc(item.CurrencyImg)" class="coinImg" alt="" />
          {{ item.LiabilityStake || item.SettleAmount }}
        </div>
        <div class="text1 line">
          {{ $t('本金') }}
          {{ item.StakeAmount || '--' }}
        </div>
        <div class="winLine">
          <div class="line text1">
            <span>{{ $t('可赢') }}</span>
            <img :src="imgSrc(item.CurrencyImg)" class="coinImg" alt="" />
            <div>{{ item.MaxWinAmount || '--' }}</div>
          </div>
          <div class="text1">
            {{ item.SettleTime || '--' }}
          </div>
        </div>

        <div v-if="State === 1" class="settleArea">
          <van-button type="primary" block v-if="confirmIndex !== index" @tap="(e) => handleConfirm(e, index, item)">
            {{ $t('提前结算') }}
            <div>{{ item.Currency }} {{ item.StakeAmount }}</div>
          </van-button>
          <div class="f-col" v-else>
            <div class="flex confirmBox">
              <van-button type="success" block @tap="(e) => handleSettle(e, index, item)">
                {{ $t('是否提前结算') }}
                <div>{{ item.Currency }} {{ item.StakeAmount }}</div>
              </van-button>
              <van-icon name="cross" size="20" @tap="handleCancel" />
            </div>
            <van-checkbox v-model="item.Check" name="acceptOddsChange" class="mt-[10rpx]" @tap.stop="">{{ $t('是否接受赔率变更') }}</van-checkbox>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="empty">
      <nut-empty :description="$t('暂无数据')" />
    </div>
    <view class="f-row f-cc p-f bottom-[0] pb-[var(--umy-nav-bottom)] bg-[#fff] w-[100%]">
      <nut-pagination
          v-model="mTotal.Idx"
          @change="getData"
          :page-count="Math.ceil(mTotal.Total / mTotal.Size)"
          v-if="!(mTotal.Idx == 1 && mTotal.Total < mTotal.Size)"
      />
    </view>

  </div>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import { LanguageTypeJSON } from '@/api/enum';
import { cashOutBet, type IOrderData, price } from '@/api/fb';
import { getLangApi, t } from '@/i18n';
import { useUser } from '@/store';
import dayjs from 'dayjs';
import { onMounted, type PropType, reactive, toRefs, watch } from 'vue';
import { computed, ref } from 'vue';
import { defineComponent } from 'vue';
import { orderTypeName } from './sportTypeName';
import { getOrderList } from '@/api/user';

export default defineComponent({
  props: {
    State: {
      type: String,
      default: 0
    },
    date: {
      type: Array as PropType<(string | Date)[]>,
      default: () => []
    }
  },
  setup(props, ctx) {
    const emits = defineEmits(['update:total']);
    const goToDetail = (item: any) => {
      uni.setStorageSync('recordDetail', item);
      //   uni.navigateTo({url: '/pages/me/recordDetail/index'});
    };
    const { date, State } = toRefs(props);
    const list = ref([] as IOrderData[]);

    const mTotal = reactive({ Idx: 1, Total: 0,Size:20 });
    const TotalOrder = ref({ BetAmount: '0', SettleAmount: '0', ProfitAmount: '0' });
    const userStore = useUser();

    const getData = () => {
      const payload = {
        Page: {
          Idx: mTotal.Idx,
          Size: mTotal.Size
        },
        State: State.value,
        StartTime: dayjs(date.value[0]).format('YYYY-MM-DD 00:00:00'),
        EndTime: dayjs(date.value[1]).format('YYYY-MM-DD 23:59:59'),
        Currency: userStore.user.Currency
      };
      getOrderList(payload).then((res) => {
        if (res.data) {
          list.value = res.data?.Rows?.filter((item: any) => !!item.BetDetail) || [];
          TotalOrder.value = res.data?.TotalOrder || {};
          mTotal.Total = res.data?.Total || 0;
          TotalOrder.value.Total= mTotal.Total
          emits('update:total',TotalOrder.value);
        }
      });
    };

    const gamesType = [
      { icon: 'football', value: 1 },
      { icon: 'basketball', value: 3 },
      { icon: 'tennis', value: 5 },
      { icon: 'baseball', value: 7 }
    ];

    const getGameIconUrl = (sid: number) => {
      const game = gamesType.find((item) => item.value === sid);
      if (!game) return;
      return `src/static/lottery/game/${game.icon}.png`;
    };

    const odtList = computed(() => [
      { name: t('欧洲盘'), value: 1 },
      { name: t('香港盘'), value: 2 },
      { name: t('马来盘'), value: 3 },
      { name: t('印尼盘'), value: 4 },
      { name: t('美盘'), value: 5 }
    ]);

    function getOdtname(odt: number) {
      return odtList.value.find((x) => x.value == odt)?.name || t('欧洲盘');
    }

    const confirmIndex = ref(-1);
    const showToast = (message: string) => {
      uni.showToast({
        title: message,
        icon: 'none'
      });
    };

    const handleConfirm = (e: MouseEvent, index: number, item: IOrderData) => {
      e.stopPropagation();
      price({
        orderIds: [item.FbOrderId],
        languageType: LanguageTypeJSON[getLangApi()]
      }).then((res: any) => {
        if (res.data.code === 0) {
          if (res.data.data.pr.length == 0) {
            showToast(t('暂时无法提前结算'));
          } else {
            const amt = Number(res.data.data.pr[0].amt);
            if (amt == 0 || isNaN(amt)) {
              showToast(t('暂时无法提前结算'));
            } else {
              confirmIndex.value = index;
            }
          }
        } else {
          showToast(t('暂时无法提前结算'));
        }
      });
    };

    const handleSettle = (e: MouseEvent, index: number, item: IOrderData) => {
      e.stopPropagation();
      confirmIndex.value = index;
      price({
        orderIds: [item.FbOrderId],
        languageType: LanguageTypeJSON[getLangApi()]
      }).then((res: any) => {
        if (res.data.code === 0) {
          if (res.data.data.pr.length == 0) {
            showToast(t('暂时无法提前结算'));
          } else {
            const amt = Number(res.data.data.pr[0].amt);
            if (amt == 0 || isNaN(amt)) {
              showToast(t('暂时无法提前结算'));
            } else {
              cashOut(item, Number(res.data.data.pr[0].amt));
            }
          }
        } else {
          showToast(t('提前结算失败'));
        }
      });
    };

    const cashOut = (item: IOrderData, price: number) => {
      cashOutBet({
        deviceId: 'xx',
        orderId: item.FbOrderId,
        cashOutStake: Number(item.LiabilityStake),
        unitCashOutPayoutStake: price,
        acceptOddsChange: item.Check || false,
        parlay: item.IsSeries,
        languageType: LanguageTypeJSON[getLangApi()]
      }).then((res: any) => {
        console.log(res);
        if (res.data.code === 0) {
          confirmIndex.value = -1;
          showToast(t('结算成功'));
          getData();
        } else {
          if (res.data.code === 14062) {
            showToast(res.data.message);
          } else {
            uni
              .showModal({
                title: t('提示'),
                content: t('是否接受汇率有变更')
              })
              .then(() => {
                item.Check = true;
              })
              .catch(() => {
                // on cancel
              });
          }
        }
      });
    };

    const handleCancel = () => {
      confirmIndex.value = -1;
    };
    onMounted(getData);

    watch(() => [State.value, date.value], getData);

    return {
      goToDetail,
      getGameIconUrl,
      odtList,
      imgSrc,
      getOdtname,
      handleSettle,
      handleConfirm,
      confirmIndex,
      handleCancel,
      mTotal,
      getData,
      orderTypeName,
      list
    };
  }
});
</script>

<style lang="scss" scoped>
.record {
  padding: 20rpx;

  .record-item {
    background-color: #fff;
    border-radius: 16rpx;
    padding: 24rpx 28rpx;
    margin-bottom: 16rpx;
    color: rgb(51, 51, 51);

    .record-item-title {
      height: 40rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: bold;

      img {
        display: inline;
        margin-right: 16rpx;
      }

      button {
        font-size: 24rpx !important;
        height: 48rpx;
        width: 136rpx;
        background-color: #fff !important;
        border: 2rpx solid rgb(223, 223, 223);
        border-radius: 12rpx;
      }
    }

    .record-item-body {
      margin-top: 24rpx;
      line-height: 40rpx;
      font-size: 24rpx;
    }

    .winLine {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 40rpx;
      font-size: 24rpx;
    }

    .line {
      display: flex;
      align-items: center;
      height: 40rpx;
    }

    .text1 {
      color: rgb(153, 153, 153);
      font-size: 24rpx;
    }

    .coinImg {
      width: 30rpx;
      height: 30rpx;
      margin: 0 12rpx;
      display: inline;
    }
    .settleArea {
      margin-top: 24rpx;
    }
    .confirmBox {
      align-items: center;
      .van-button--success {
        background-color: rgb(139, 175, 53) !important;
        border-color: rgb(139, 175, 53) !important;
        margin-right: 20rpx;
      }
      .van-button--normal {
        border-radius: 16rpx;
      }
    }
  }
}
</style>
