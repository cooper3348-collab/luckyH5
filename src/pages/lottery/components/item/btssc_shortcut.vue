<template>
  <div class="f-row f-a-c mr-[10px] fz14 _theme-txt" v-if="mConfig.isBTSSCShortCutConfig">
    <div class="mr-[10rpx] ml-[10rpx]" :class="selectIndex == 0 ? 'underline' : ''" @tap.stop="clickAll(true)">
      {{ $t('全') }}
    </div>
    <div class="mr-[10rpx] ml-[10rpx]" :class="selectIndex == 1 ? 'underline' : ''" @tap.stop="clickBig(true)">
      {{ $t('大') }}
    </div>
    <div class="mr-[10rpx] ml-[10rpx]" :class="selectIndex == 2 ? 'underline' : ''" @tap.stop="clickBig(false)">
      {{ $t('小') }}
    </div>
    <div class="mr-[10rpx] ml-[10rpx]" :class="selectIndex == 4 ? 'underline' : ''" @tap.stop="clickSingle(false)">
      {{ $t('单') }}
    </div>
    <div class="mr-[10rpx] ml-[10rpx]" :class="selectIndex == 3 ? 'underline' : ''" @tap.stop="clickSingle(true)">
      {{ $t('双') }}
    </div>
    <div class="mr-[10rpx] ml-[10rpx]" :class="selectIndex == 5 ? 'underline' : ''" @tap.stop="clickAll(false)">
      {{ $t('清') }}
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue';
import { getBasket } from '../../page/basket';
import { useConfig } from '@/store';
const mConfig = useConfig();
const { updateBaskets, baskets, basketsArrs } = getBasket();
const selectIndex = ref(-1);
const props = withDefaults(
  defineProps<{
    SubType?: string;
    Odd: OLotteryPlayCodeOdd[];
  }>(),
  {
    SubType: '',
    Odd: []
  }
);
const isBasket = (code: string, playCode: string) => {
  return baskets.value[playCode]?.findIndex((c) => c.code === code) > -1;
};
const updateAction = (code: string, subType: String, isVerify: boolean) => {
  updateBaskets(x.PlayCode, props.SubType, 0, isVerify);
};
const clickAll = (add: boolean) => {
  selectIndex.value = add ? 0 : 5;

  props.Odd.map((x, index) => {
    if (!isBasket(x.PlayCode, props.SubType)) {
      if (add) {
        updateBaskets(x.PlayCode, props.SubType, 0, true);
      }
    } else {
      if (!add) {
        updateBaskets(x.PlayCode, props.SubType, 0, true);
      }
    }
  });
};
const clickBig = (big: boolean) => {
  selectIndex.value = big ? 1 : 2;
  props.Odd.map((x, index) => {
    if (index >= props.Odd.length / 2) {
      if (!isBasket(x.PlayCode, props.SubType)) {
        if (big) {
          updateBaskets(x.PlayCode, props.SubType, 0, true);
        }
      } else {
        if (!big) {
          updateBaskets(x.PlayCode, props.SubType, 0, true);
        }
      }
    } else {
      if (isBasket(x.PlayCode, props.SubType)) {
        if (big) {
          updateBaskets(x.PlayCode, props.SubType, 0, true);
        }
      } else {
        if (!big) {
          updateBaskets(x.PlayCode, props.SubType, 0, true);
        }
      }
    }
  });
};
const clickSingle = (single: boolean) => {
  selectIndex.value = single ? 3 : 4;
  props.Odd.map((x) => {
    const isNumber = !isNaN(parseFloat(x.Name + '')) && isFinite(parseFloat(x.Name + ''));
    if (isNumber) {
      if (parseInt(x.Name + '') % 2 == 0) {
        if (!isBasket(x.PlayCode, props.SubType)) {
          if (single) {
            updateBaskets(x.PlayCode, props.SubType, 0, true);
          }
        } else {
          if (!single) {
            updateBaskets(x.PlayCode, props.SubType, 0, true);
          }
        }
      } else {
        if (isBasket(x.PlayCode, props.SubType)) {
          if (single) {
            updateBaskets(x.PlayCode, props.SubType, 0, true);
          }
        } else {
          if (!single) {
            updateBaskets(x.PlayCode, props.SubType, 0, true);
          }
        }
      }
    }
  });
};
watch(
  () => basketsArrs.value,
  () => {
    let haveNum = 0;
    let haveNoNum = 0;
    let allBig = true;
    let allSmall = true;
    let allSingle = true;
    let allDouble = true;
    props.Odd.map((x, index) => {
      if (isBasket(x.PlayCode, props.SubType)) {
        if (index >= props.Odd.length / 2) {
          allSmall = false;
        } else {
          allBig = false;
        }
        haveNum++;
        const isNumber = !isNaN(parseFloat(x.Name + '')) && isFinite(parseFloat(x.Name + ''));
        if (isNumber) {
          if (parseInt(x.Name + '') % 2 == 0) {
            allSingle = false;
          } else {
            allDouble = false;
          }
        }
      } else {
        haveNoNum++;
        if (index >= props.Odd.length / 2) {
          allBig = false;
        } else {
          allSmall = false;
        }
        const isNumber = !isNaN(parseFloat(x.Name + '')) && isFinite(parseFloat(x.Name + ''));
        if (isNumber) {
          if (parseInt(x.Name + '') % 2 == 0) {
            allDouble = false;
          } else {
            allSingle = false;
          }
        }
      }
    });
    if (allSmall) {
      selectIndex.value = 2;
    } else if (selectIndex.value == 2) {
      selectIndex.value = -1;
    }
    if (allBig) {
      selectIndex.value = 1;
    } else if (selectIndex.value == 1) {
      selectIndex.value = -1;
    }

    if (allSingle) {
      selectIndex.value = 4;
    } else if (selectIndex.value == 4) {
      selectIndex.value = -1;
    }
    if (allDouble) {
      selectIndex.value = 3;
    } else if (selectIndex.value == 3) {
      selectIndex.value = -1;
    }
    if (haveNum > 0 && selectIndex.value == 5) {
      selectIndex.value = -1;
    }
    if (haveNum == props.Odd.length) {
      selectIndex.value = 0;
    } else if (selectIndex.value == 0) {
      selectIndex.value = -1;
    }
  }
);
</script>

<style lang="scss" scoped></style>
