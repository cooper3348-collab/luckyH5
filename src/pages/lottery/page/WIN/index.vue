<template>
  <div class="f-col j-s-e win_main p-r over h-[100%]">
    <div class="h-[280rpx] f-s">
      <div class="f-row f-w" v-for="(arr, name) in stateLoop.palyData" :key="name">
        <template v-if="arr.PlayType == 'RGBALL_BC'">
          <nut-button
            v-for="data in arr.PalySubType"
            :class="[{ isSel: !isBasket(data.PlayCodeOdd[0].PlayCode, arr.PlayType) }, data.SubType]"
            style="width: calc(100% / 3 - 0.125rem); margin: 0.0625rem"
            :key="data.SubType"
            @tap="updateBaskets(data.PlayCodeOdd[0].PlayCode, arr.PlayType, undefined, true)"
          >
            <div class="f-col f-a-c">
              <span class="text-[24rpx] leading-[32rpx] my-[2rpx]"> {{ data.PlayCodeOdd[0].Name }}</span>
              <span class="text-[24rpx] leading-[32rpx] my-[2rpx]"> {{ data.PlayCodeOdd[0].Odd }} </span>
            </div>
          </nut-button>
        </template>
        <template v-else>
          <div class="w-[100%]">
            <nut-button
              class="mt-[20rpx] but_box"
              v-for="data in arr.PalySubType[0].PlayCodeOdd"
              style="width: calc(100% / 5 - 0.125rem); margin: 0.0625rem"
              :key="data.PlayCode"
              @tap="updateBaskets(data.PlayCode, arr.PlayType, undefined, true)"
              :class="[{ isSel: !isBasket(data.PlayCode, arr.PlayType) }, data.PlayCode]"
            >
              <div class="f-col f-a-c">
                <span class="fz-15 leading-[32rpx]">
                  {{ (data.Name + '' || '').match(/[0-9]+/g)?.[0] }}
                </span>
                <span class="fz-12 leading-[32rpx]" style="opacity: 0.8">{{ data.Odd }}</span>
              </div>
            </nut-button>
          </div>
        </template>
      </div>
    </div>
    <div class="over f-g">
      <History @nextPage="$emit('nextPage')" :periods="stateLoop?.PeriodData?.Periods || []"></History>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { getBasket } from '../basket';
import type { StateLoopData } from '@/utils/anime';
import History from './history.vue';
import { rpxToPx } from '@/utils/rpxtopx';
//nextPage
export default defineComponent({
  components: { History },
  name: 'Batch',
  props: {
    stateLoop: {
      type: Object as PropType<StateLoopData>,
      required: true
    }
  },
  setup() {
    const { baskets, updateBaskets, isBasket } = getBasket();

    return {
      baskets,
      updateBaskets,
      isBasket,
      rpxToPx
    };
  }
});
</script>

<style lang="scss" scoped>
@import '@/sass/hoodle02.scss';

.win_main {
  margin-top: 0rpx;
  padding: 12rpx 14rpx 0rpx;

  // &.green {
  //   background-color: transparent;
  //   color: rgb(149 201 63);
  //   border: 2rpx solid rgb(149 201 63);
  // }
  // &.violet {
  //   background-color: transparent;
  //   color: rgb(100 55 191);
  //   border: 2rpx solid rgb(100 55 191);
  // }
  // &.red {
  //   background-color: transparent;
  //   color: rgb(236 99 86);
  //   border: 2rpx solid rgb(236 99 86);
  // }
  :deep(.nut-button--default) {
    color: #fff;
    &.RGBALL_BC_GREEN {
      background-color: transparent !important;
      color: rgb(149 201 63);
      border: 2rpx solid rgb(149 201 63) !important;
      &.isSel {
        background-color: rgb(149 201 63) !important;
        color: #fff;
      }
    }
    &.RGBALL_BC_PURPLE {
      background-color: transparent !important;
      color: rgb(100 55 191);
      border: 2rpx solid rgb(100 55 191) !important;
      &.isSel {
        background-color: rgb(100 55 191) !important;
        color: #fff;
      }
    }
    &.RGBALL_BC_RED {
      background-color: transparent !important;
      color: rgb(236 99 86);
      border: 2rpx solid rgb(236 99 86) !important;
      &.isSel {
        background-color: rgb(236 99 86) !important;
        color: #fff;
      }
    }
  }

  .but_box {
    &.isSel {
      &:nth-of-type(odd) {
        // background: transparent !important;
        color: #fff;
        background-color: rgb(236 99 86) !important;
        border: 2rpx solid rgb(236 99 86);
      }
      &:nth-of-type(even) {
        background: rgb(149 201 63) !important;
        color: #fff;
        border: 2rpx solid rgb(149 201 63);
      }
      &:nth-of-type(6) {
        background: rgb(149 201 63) !important;
        color: #fff;
        background-image: linear-gradient(148deg, rgb(100 55 191) 50%, transparent 50%, transparent 100%) !important;
        border-color: rgb(149 201 63) rgb(100 55 191) rgb(100 55 191) rgb(149 201 63);
      }
      &:nth-of-type(1) {
        background: rgb(236 99 86) !important;
        background-image: linear-gradient(148deg, rgb(100 55 191) 50%, transparent 50%, transparent 100%) !important;
        color: #fff;
        border-color: rgb(236 99 86) rgb(100 55 191) rgb(100 55 191) rgb(236 99 86);
      }
    }
    &:nth-of-type(odd) {
      background: transparent !important;
      color: rgb(236 99 86);
      border: 2rpx solid !important;
      // background-color: rgb(236 99 86) !important;
    }
    &:nth-of-type(even) {
      background: transparent !important;
      color: rgb(149 201 63);
      border: 2rpx solid rgb(149 201 63) !important;
      // background-color: rgb(149 201 63) !important;
    }
    &:nth-of-type(1) {
      background: transparent !important;
      color: rgb(100 55 191);
      border-color: rgb(236 99 86) rgb(100 55 191) rgb(100 55 191) rgb(236 99 86) !important;
    }
    &:nth-of-type(6) {
      background: transparent !important;
      color: rgb(100 55 191);
      border-color: rgb(149 201 63) rgb(100 55 191) rgb(100 55 191) rgb(149 201 63) !important;
      // background-image: linear-gradient(167deg, rgb(100 55 191) 50%, transparent 50%, transparent 100%) !important;
    }
  }
}
</style>
