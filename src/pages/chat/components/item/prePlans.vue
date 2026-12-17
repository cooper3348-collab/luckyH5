<template>
  <nut-popup v-model:visible="popupIndex" round position="bottom" teleport="body" closeable pop-class="bsall !max-h-[60%]">
    <div class="f-col w_100 h_100 bg-[var(--theme-n-color-3,#ffffff)]">
      <div class="f-row m-[30rpx] f-a-c f-j-c">{{ (mData.Name || '').slice(0, 50) + (mData.Name.length > 50 ? '...' : '') + $t('列表') }}</div>
      <scroll-view style="height: 72vh" scroll-y>
        <div v-for="item in mData?.Records" class="f-col f-a-s p-[30rpx] item" :key="item.PeriodNo">
          <div>{{ mData?.LotteryName + $t('第') + item.PeriodNo + $t('期') }}</div>
          <div class="mt-[16rpx]">
            <span>{{ $t('玩法：') }} {{ mPlan.treeName(mData.TypCode, mData.PlayTyp) }}-{{ mPlan.treeName(mData.TypCode, mData.PlaySubTyp) }}</span>
          </div>
          <div class="f-row f-a-c py-[12rpx] f-w mt-[16rpx]">
            <!-- <van-tag type="primary" class="h-[26px] ml-[1px] rounded-[3px_!important]" v-for="m in item.Nums.split(',')" :key="m">
            {{ mPlan.treeName(mData.TypCode, m) }}
          </van-tag> -->
            <template v-for="m in item.Nums.split(',') || []" :key="m">
              <item-result
                :typ="mData.TypCode.includes('PK6') ? 'animal' : undefined"
                :resultTyp="mData.TypCode"
                :result="[mPlan.treeName(mData.TypCode, m)]"
                v-if="!isNaN(+mPlan.treeName(mData.TypCode, m))"
                class="ml-[1px]"
              ></item-result>
              <nut-tag type="primary" v-else class="h-[52rpx] ml-[2rpx] rounded-[6rpx_!important]">
                {{ mPlan.treeName(mData.TypCode, m) }}
              </nut-tag>
            </template>
            <umy-img src="@/static/chat/plan_hit.png" class="hit" v-if="item.HitState==1" />
            <umy-img src="@/static/chat/plan_not_hit.png" class="hit" v-if="item.HitState!=1" />
          </div>
        </div>
        <nut-empty :des="$t('暂无往期数据')" v-if="mData?.Records.length == 0" />
      </scroll-view>
    </div>
  </nut-popup>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue';
import { usePlan } from '@/store';
import ItemResult from '@/pages/lottery/components/item/result.vue';

const mPlan = usePlan();
// 使用 reactive 创建响应式对象
const mData = reactive<ILotteryPlain>({
  Name: '',
  PlaySubTyp: '',
  TypCode: '',
  PlayTyp: '',
  LotteryName: '',
  LotteryCode: '',
  Records: []
});
const popupIndex = ref(false);
defineExpose({
  async open(data: ILotteryPlain) {
    Object.assign(mData, data);
    console.log(data.Records);
    popupIndex.value = true;
  }
});
</script>

<style scoped lang="scss">
.dark {
  ._theme-txt {
    color: #b9a37a;
  }
  .bodertext {
    color: #000;
  }
}
.dark_green {
  ._theme-txt {
    color: #c9fc01;
  }
  .bodertext {
    color: #000;
  }
}
.bsall {
  max-height: 72vh;
}

.bodertext {
  border: 2rpx solid #ddd;

  &.isSel {
    border-color: #101f91;
    box-shadow: 0 0 3px 0 #1367ff;
  }
}

.Dialog_Borr10.van-dialog {
  border-radius: 24rpx !important;
}
.item {
  border-bottom-color: #eaebf4;
  border-top-color: #eaebf4;
  border-width: 4rpx;
  position: relative;
}
.hit {
  width: 88rpx;
  height: 88rpx;
  position: absolute;
  right: 40rpx;
  top: 50%; /* 将元素顶部定位到父容器的垂直中心 */
  transform: translateY(-50%);
}
</style>
