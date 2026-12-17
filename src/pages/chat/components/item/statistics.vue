<template>
  <nut-popup
    v-model:visible="popupIndex"
    @close="popupIndex = false"
    pop-class="!bg-[#ECEDF5] !max-h-[80%] h-full"
    position="bottom"
    :z-index="4001"
    :close-on-click-overlay="false"
  >
    <div class="f-col  h-full">
      <div class="f-row j-s-e f-a-c   px-[20rpx] py-[20rpx] bg-[white]" >
        <div class="f-row f-a-c" @tap="popupIndex = false">
          <nut-icon name="triangle-down" custom-color="#65a4f6"/>
          <div class="text-[#606980] fz-13">
            {{ $t('收起') }}
          </div>
        </div>
        <div class="f-row fz-13">
          <div
            class="px-[60rpx] py-[14rpx] rounded-[6rpx] border"
            :class="[
              !showHot
                ? 'border-[#ebebeb] text-[var(--theme-txt-color-1,#333)]'
                : 'text-[var(--theme-n-color-3,#ffffff)] bg-[#65a4f6]'
            ]"
            @tap.stop="showHot = !showHot"
          >
            {{ $t('冷热') }}
          </div>
          <div
            class="px-[60rpx] py-[14rpx] rounded-[6rpx] border ml-[20rpx]"
            :class="[
              !showOmission
                ? 'border-[#ebebeb]  text-[var(--theme-txt-color-1,#333)]'
                : 'text-[var(--theme-n-color-3,#ffffff)] bg-[#65a4f6]'
            ]"
            @tap.stop="showOmission = !showOmission"
          >
            {{ $t('遗漏') }}
          </div>
        </div>
        <view class="f-row f-a-c">
          <uni-icons type="help-filled" color="#858BA4 !important" size="20"/>
          <view class="text-[#363739] fz-13" @tap="showInfo = true">{{$t('说明')}}</view>
        </view>
      </div>
      <div class="f-col overflow-y-auto flex-1 !mb-[var(--umy-nav-bottom)] mt-[10rpx]">
        <div class="fz-13 text-[#606980] my-[8rpx] ml-[12rpx]">
          {{ $t('热门玩法') }}
        </div>
        <div class="grid grid-cols-4 gap-[8rpx] mx-[12rpx]">
          <div
            v-for="(item, index) in getTopOddList"
            :key="`${showIndex}-${index}`"
            class="bg-[#f5f5f5] rounded-[16rpx] py-[12rpx] px-[10rpx] f-col col-span-1"
          >
            <div class="text-[#333] fz-15 name text-center">
              {{ item.Name }}
            </div>
            <div class="f-row j-s-e bottom">
              <div class="f-row f-a-c rounded-[4rpx] min-w-[36rpx] f-cc px-[6rpx] fz-10 text-[white]" :class="[!showHot ? 'opacity-0' : '',getGradientColor(item.Hot, maxHotTop)]">
                <div class="text-[16rpx] ">{{ item.Hot }}</div>
              </div>
              <div class="f-row f-a-c rounded-[4rpx] min-w-[36rpx] f-cc px-[6rpx] fz-10 text-[white]" :class="[!showOmission ? 'opacity-0' : '',getGradientColor(item.Omission, maxOmissionTop)]">
                <div class="fz-8 ">{{ item.Omission }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="fz-13 text-[#606980] mb-[8rpx] mt-[30rpx] ml-[12rpx]">
          {{ $t('数字玩法') }}
        </div>
        <div class="grid grid-cols-4 gap-[8rpx] mx-[12rpx]">
          <div
            v-for="(item, index) in getBottomOddList"
            :key="`${showIndex}-${index}`"
            class="bg-[#f5f5f5] rounded-[16rpx] py-[12rpx] px-[10rpx] f-col col-span-1"
          >
            <div class="text-[#333] fz-15 name text-center">
              {{ item.Name }}
            </div>
            <div class="f-row j-s-e bottom">
              <div class="f-row f-a-c rounded-[4rpx] min-w-[36rpx] f-cc px-[6rpx] fz-10 text-[white]" :class="[!showHot ? 'opacity-0' : '',getGradientColor(item.Hot, maxHotBottom)]">
                <div class="fz-8">{{ item.Hot }}</div>
              </div>
              <div class="f-row f-a-c rounded-[4rpx] min-w-[36rpx] f-cc  px-[6rpx] fz-10 text-[white]" :class="[!showOmission ? 'opacity-0' : '',getGradientColor(item.Omission, maxOmissionBottom)]">
                <div class="fz-8">{{ item.Omission }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </nut-popup>
  <nut-popup v-model:visible="showInfo" @close="showInfo = false" pop-class="!bg-[white] w-[80%] !p-[0]" :close-on-click-overlay="false" round :z-index="4002">
    <div class="f-col py-[40rpx] px-[22rpx]">
      <b class="fz-14 _theme-txt ml-auto mr-auto">{{ $t('冷热说明') }}</b>
      <div class="fz-14 text-[#606980] mt-[10rpx]">
        {{ $t('近期') + CntNum + $t('期开奖结果中，出现每个选项的次数每个选项左下角数字为冷热统计') }}
      </div>
      <b class="mt-[40rpx] fz-14 _theme-txt ml-auto mr-auto">{{ $t('遗漏说明') }}</b>
      <div class="fz-14 text-[#606980] mt-[10rpx]">{{ $t('距离上次出现后，统计有多少期再没有出现每个选项右下角数字为遗漏统计') }}</div>
      <div class="mt-[40rpx] py-[22rpx] text-center fz-16 text-[#333] rounded-[16rpx] border border-[#dfdfdf]" @tap.show="showInfo = false">
        {{ $t('知道了') }}
      </div>
    </div>
  </nut-popup>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { statPlayCountHit } from '@/api/lottery.ts';
const emits = defineEmits(['update:show']);
const showHot = ref(true);
const showOmission = ref(false);
const showInfo = ref(false);
const CntNum = ref(30);
const showIndex = ref(1);
const props = defineProps<{
  showStatisticsPop: boolean;
  Code: string;
  TypCodeList: OLotteryListOdd[];
}>();
const getTopOddList = computed(() => {
  return props.TypCodeList.filter((item) => item.PlayType.includes('BS'))
    .map((item) => {
      ``;
      return item.PalySubType[0].PlayCodeOdd;
    })
    .flat(1);
});
const getBottomOddList = computed(() => {
  return props.TypCodeList.filter((item) => item.PlayType.includes('SUM'))
    .map((item) => {
      ``;
      return item.PalySubType[0].PlayCodeOdd;
    })
    .flat(1);
});
const popupIndex = computed({
  get() {
    if (props.showStatisticsPop) {
      getOddInfo();
    }
    return props.showStatisticsPop;
  },
  set(str: boolean) {
    emits('update:show', str);
  }
});

function getOddInfo() {
  statPlayCountHit(
    props.Code,
    [...getTopOddList.value.map((x) => x.PlayCode), ...getBottomOddList.value.map((x) => x.PlayCode)],
    2,
    CntNum.value
  ).then((res) => {
    props.TypCodeList.map((item) => {
      item.PalySubType.map((child) => {
        child.PlayCodeOdd.map((value) => {
          const foundItem = res.Data[value.PlayCode];
          if (foundItem) {
            Object.assign(value, {
              Omission: foundItem
            });
          } else {
            Object.assign(value, {
              Omission: 0
            });
          }
        });
      });
    });
  });
  statPlayCountHit(
    props.Code,
    [...getTopOddList.value.map((x) => x.PlayCode), ...getBottomOddList.value.map((x) => x.PlayCode)],
    1,
    CntNum.value
  ).then((res) => {
    props.TypCodeList.map((item) => {
      item.PalySubType.map((child) => {
        child.PlayCodeOdd.map((value) => {
          const foundItem = res.Data[value.PlayCode];
          if (foundItem) {
            Object.assign(value, {
              Hot: foundItem
            });
          } else {
            Object.assign(value, {
              Hot: 0
            });
          }
        });
      });
    });
  });
}
const maxHotTop = computed(() => {
  return Math.max(...(getTopOddList.value.map(i => i.Hot || 0)), 0)
})

const maxHotBottom = computed(() => {
  return Math.max(...(getBottomOddList.value.map(i => i.Hot || 0)), 0)
})

const maxOmissionTop = computed(() => {
  return Math.max(...(getTopOddList.value.map(i => i.Omission || 0)), 0)
})

const maxOmissionBottom = computed(() => {
  return Math.max(...(getBottomOddList.value.map(i => i.Omission || 0)), 0)
})


// 根据比例生成颜色（蓝 -> 红）
const getGradientColor = (value, max) => {
  if(value==max){
    return 'bg-[#dc3c3c]'
  }else if(value == 0){
    return 'bg-[#06c0ff]'
  }else{
    return 'bg-[#999db2]'
  }
}
</script>

<style lang="scss" scoped>
.selBg {
  background-image: linear-gradient(to right, #4b58f0 0%, #101f70 100%);
  .name {
    color: #fff;
  }
  .odd {
    color: #dbdbdb;
  }
  .bottom {
    color: #c9dfff;
  }
}
.bet_bottom {
  box-shadow: 0 -4rpx 16rpx 0 rgba(177, 177, 177, 0.25);
  background-color: #fff;
  margin-top: 112rpx;
  padding: 20rpx;
  border-radius: 40rpx 40rpx 0 0;
}
.betBtn {
  display: flex !important;
  border-radius: 16rpx !important;
  justify-content: center;
  font-weight: 600 !important;
  font-size: 30rpx !important;
}
.betBtn1 {
  margin-left: 20rpx !important;
}
.betBtn2 {
  color: var(--theme-color, #0c186c) !important;
  background-color: white !important;
  border: solid 2rpx var(--theme-color, #0c186c) !important;
}
.statistics {
  max-height: 92umy-vh;
}
</style>
