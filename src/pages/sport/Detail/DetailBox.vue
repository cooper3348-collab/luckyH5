<script setup lang="ts">
import { ref } from 'vue';
// import type { CollapseInstance } from 'vant';
import { watch, computed } from 'vue';
import { onMounted } from 'vue';
import { useBetCart as useBetCartStore } from '@/store';
// import { t } from '@/lang/index'
import type { IMatchDetail, OddsList } from '@/api/fb';
import { useUser as useUserStore } from '@/store';
// import router from '@/router';

const userStore = useUserStore();
const betCartStore = useBetCartStore();
const { checkHasItem } = betCartStore;

const props = defineProps({
  collapseAll: {
    type: Boolean,
    default: true // 默認全展開 true
  },
  oddType: {
    type: Number,
    default: 0 // 0 全部
  },
  matchDetail: {
    type: Object as () => IMatchDetail,
    default: () => ({})
  },
  oneItem: {
    type: Object as () => OddsList,
    default: () => ({})
  }
});
const collapse = ref<any>(null);
const activeNames = ref<string[]>([]);

watch(
  () => props.collapseAll,
  (newValue) => {
    // collapse.value?.toggleAll(newValue);
  }
);

const onOddsButtonClick = (child: any, son: any, mgItem: any) => {
  console.log('matchDetail', props.matchDetail, child, son);
  if (son?.od < 0) {
    return;
  }
  // odds--active
  if (!!userStore.user.Id) {
    betCartStore.addItems([
      {
        unitStake: '',
        showKeyboard: false,
        gameItem: props.matchDetail,
        mksChild: child,
        opSon: son,
        mgItem
      }
    ]);
  } else {
    // router.push({ name: 'login' });
    userStore.popupSign('in');
  }
};

onMounted(() => {
  // collapse.value?.toggleAll(props.collapseAll);
});

const list = computed(() => {
  if (props.oddType === 0) {
    return props.matchDetail.mg;
  }
  return [props.oneItem];
});
function haveActive(item){
  return activeNames.value.some((x)=>x==item)
}
</script>

<template>
  <div class="detail-box " style="--nut-collapse-item-padding: 13rpx 36rpx 13rpx 26rpx; --nut-collapse-wrapper-content-padding: 2rpx 6rpx">
    <nut-collapse v-model="activeNames" ref="collapse" class="detail-collapse " :border="false" >
      <nut-collapse-item :name="item.mty" :is-link="false" v-for="item in list" :key="item.mty">
        <template #title>
          <div class="collapse-title">
            <span>{{ item.nm }}</span>
          </div>
        </template>
        <view v-if="haveActive(item.mty)">
          <!--独赢盘口-->
          <div v-if="item.mty === 1005">
            <div class="win-odds-container" v-for="child in item.mks" :key="child.id">
              <div
                  class="odds"
                  @tap="onOddsButtonClick(child, son, item)"
                  :class="checkHasItem(child.id, son) && 'odds--active'"
                  v-for="son in child.op"
                  :key="son.nm"
              >
                <div class="left">{{ son.nm }}</div>
                <div class="right" v-if="son.od > 0">{{ son.od }}</div>
                <umy-img src="@/static/lottery/game/lock.png" v-else alt="" class="lockImg" />
              </div>
            </div>
          </div>
          <!--讓球盘口-->
          <div v-else-if="item.mty === 1000">
            <div class="rangTitle">
              <div>{{ matchDetail.ts?.[0].na }}</div>
              <div>{{ $t('VS') }}</div>
              <div>{{ matchDetail.ts?.[1].na }}</div>
            </div>
            <div v-for="child in item.mks as any" :key="child.id" class="h-odds-container">
              <!-- <div class="odds" @tap.stop="onOddsButtonClick">
                <div class="left">{{ $t('和') }}</div>
                <div class="right">2.05</div>
              </div> -->
              <div class="odds" @tap="onOddsButtonClick(child, child.op[0], item)" :class="checkHasItem(child.id, child.op?.[0]) && 'odds--active'">
                <div class="left">{{ child.op?.[0].nm }}</div>
                <div class="right">{{ child.op?.[0].bod }}</div>
              </div>
              <div class="odds" @tap="onOddsButtonClick(child, child.op[1], item)" :class="checkHasItem(child.id, child.op?.[1]) && 'odds--active'">
                <div class="left">{{ child.op?.[1].nm }}</div>
                <div class="right">{{ child.op?.[1].bod }}</div>
              </div>
            </div>
          </div>
          <!--进球盘口-->
          <div class="s-odds-container" v-else-if="item.mty === 1019" >
            <div class="home">
              <div class="name">{{ matchDetail.ts?.[0].na }}</div>
              <div
                  class="odds"
                  @tap="onOddsButtonClick(item.mks[0], item.mks[0].op[0], item)"
                  :class="checkHasItem(item.mks[0].id, item.mks[0].op[0]) && 'odds--active'"
              >
                {{ item.mks[0].op[0].od }}
              </div>
            </div>
            <div class="away">
              <div class="name">{{ matchDetail.ts?.[1].na }}</div>
              <div
                  class="odds"
                  @tap="onOddsButtonClick(item.mks[0], item.mks[0].op[1], item)"
                  :class="checkHasItem(item.mks[0].id, item.mks[0].op[1]) && 'odds--active'"
              >
                {{ item.mks[0].op[1].od }}
              </div>
            </div>
          </div>
          <div v-else>
            <div v-for="child in item.mks" :key="child.id" class="h-odds-container" >
              <div
                  class="odds"
                  v-for="son in child.op"
                  :key="son.nm"
                  @tap="onOddsButtonClick(child, son, item)"
                  :class="checkHasItem(child.id, son) && 'odds--active'"
              >
                <div class="left">{{ son.nm }}</div>
                <div class="right" v-if="son.od > 0">{{ son.od }}</div>
                <umy-img src="@/static/lottery/game/lock.png" v-else alt="" class="lockImg" />
              </div>
            </div>
          </div>
        </view>

      </nut-collapse-item>
    </nut-collapse>
  </div>
</template>

<style lang="scss" scoped>
// .dark {
//   .detail-box {
//     :deep() {
//       .van-collapse-item__content,
//       .van-cell {
//         background-color: #31343b;
//         color: #fff;
//       }
//     }
//     .odds {
//       .left {
//         color: #d3d4d7;
//       }
//       .right {
//         color: #fff;
//       }
//     }
//   }
// }

// .dark_green {
//   .detail-box {
//     :deep() {
//       .van-collapse-item__content,
//       .van-cell {
//         background-color: #31343b;
//         color: #fff;
//       }
//     }
//     .odds {
//       .left {
//         color: rgb(211, 212, 215);
//       }
//       .right {
//         color: #fff;
//       }
//     }
//   }
// }

.detail-box {
  background: #f1f2f3;

  .detail-collapse {
    display: flex;
    flex-direction: column;
    gap: 20rpx;

    :deep(.van-collapse-item__content) {
      padding: 0;
    }
  }

  .collapse-title {
    display: flex;
    align-items: center;
    i {
      margin-right: 20rpx;
    }
    img {
      transition: transform 0.3s ease-out;
    }

    img.rotated {
      transform: rotate(180deg);
    }
  }
}

// 獨贏盤口的css
.win-odds-container {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  padding: 25rpx 20rpx;
  gap: 16rpx;

  .odds {
    // flex: 1;
    // width: 50%;
    // flex-basis: 226rpx;
    width: calc(50% - 8rpx);
    margin-bottom: 16rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background-color 0.5s ease-out;
    // width: 226rpx;
    height: 88rpx;
    border-radius: 8rpx;
    padding: 0 10rpx;
    box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(106, 106, 106, 0.18);
    font-weight: bold;
    // letter-spacing: -0.48rpx;

    .left {
      font-size: 24rpx;
      color: var(--theme-color, #0c186c);
      transition: color 0.5s ease-out;
    }

    .right {
      font-size: 30rpx;
      color: black;
      transition: color 0.5s ease-out;
    }

    &--active {
      background-color: var(--theme-color, #0c186c);

      .left {
        color: white;
      }

      .right {
        color: white;
      }
    }
  }
}

.rangTitle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 26rpx;
  font-weight: bold;
  color: rgb(51, 51, 51);
  flex: 1 100%;
  padding: 16rpx 29rpx 0;
}

// 讓球盤口
.h-odds-container {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  padding: 11rpx 29rpx 22rpx 29rpx;

  .odds {
    // flex: 1;
    // flex-basis: 337rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background-color 0.5s ease-out;
    width: calc(50% - 8rpx);
    height: 88rpx;
    border-radius: 8rpx;
    padding: 0 10rpx;
    box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(106, 106, 106, 0.18);
    font-weight: bold;
    // letter-spacing: -0.48rpx;
    margin-bottom: 16rpx;

    .left {
      font-size: 24rpx;
      color: var(--theme-color, #0c186c);
      transition: color 0.5s ease-out;
    }

    .right {
      font-size: 30rpx;
      color: black;
      transition: color 0.5s ease-out;
    }

    &--active {
      background-color: var(--theme-color, #0c186c);

      .left {
        color: white;
      }

      .right {
        color: white;
      }
    }
  }
}

// 進球盤口
.s-odds-container {
  display: flex;
  flex-direction: column;

  > div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 90rpx;
    letter-spacing: -0.48rpx;
    padding: 0 32rpx;

    &:not(:last-child) {
      border-bottom: 2rpx solid rgb(238, 238, 238);
    }

    .name {
      font-size: 28rpx;
      color: rgb(102, 102, 102);
    }

    .odds {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 120rpx;
      height: 60rpx;
      box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(106, 106, 106, 0.18);
      border-radius: 8rpx;
      font-size: 30rpx;
      font-weight: bold;
      color: black;
      transition: color 0.5s ease-out, background-color 0.5s ease-out;

      &--active {
        background-color: var(--theme-color, #0c186c);
        color: white;
      }
    }
  }
}
.lockImg {
  width: 80rpx;
}
:deep(.nut-collapse__item-wrapper){
  overflow: unset !important;
}
:deep(.nut-collapse-item__title){
  overflow: unset !important;
}
</style>
