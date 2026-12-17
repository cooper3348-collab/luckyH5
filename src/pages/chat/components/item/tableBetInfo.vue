<script setup lang="ts">
import {ref, computed} from 'vue';
import { t } from '@/i18n';
const emits = defineEmits(['update:show']);
const mButs = computed(() => ( '50,100,200,500').split(/,|，/g).slice(0, 4));
const getOddList=ref([{
  Name: t('大'),
  Odd: '1.96',
  BetNum: 10,
  Amount: 35335
}, {
  Name: t('小'),
  Odd: '1.96',
  BetNum: 10,
  Amount: 35335
}, {
  Name: t('单'),
  Odd: '1.96',
  BetNum: 10,
  Amount: 35335
}, {
  Name: t('双'),
    Odd: '1.96',
  BetNum: 10,
  Amount: 35335
  }])
const props = defineProps<{
  showTableBetInfoPop: boolean;
}>();
const popupIndex = computed({
  get() {
    return props.showTableBetInfoPop;
  },
  set(str: boolean) {
    console.log(1111)
    emits('update:show', str);
  }
});

</script>

<template>
  <nut-popup
      v-model:visible="popupIndex"
      @close="popupIndex = false"
      pop-class="!bg-[#eee] !max-h-[80%] h-full"
      position="bottom"
      :z-index="4001"
      round
  >
    <div class="f-col h-full">
      <div class="f-row f-a-c px-[20rpx] bg-[white]  pt-[30rpx] pb-[10rpx]" @tap="popupIndex = false">
        <nut-icon name="triangle-down" custom-color="#65a4f6"/>
        <div class="text-[#606980] fz-13" >
          {{$t('收起')}}
        </div>
      </div>
      <div class="f-row mt-[60rpx] mx-[30rpx]">
        <b class="bg-[var(--theme-color,#0c186c)] rounded-full flex-shrink-0 w-[50rpx] h-[50rpx] text-center text-[white] fz-15">01</b>
        <div class="ml-[10rpx] fz-14 text-[#333]">
          {{$t('下注时间段，点击筹码可选择相应投注金额，也可以输入合适自己的筹码')}}
        </div>
      </div>
      <div class="bg-[white] rounded-[12rpx] f-col mx-[40rpx] mt-[30rpx] p-[20rpx]">
        <div class="f-row">
          <div class="fz-12 f-row f-cc  p-r" @tap.stop="setMoney(+but, true)" v-for="(but, index) in mButs" :key="but">
            <umy-img class="w-[70rpx]" :src="`/static/lottery/pticon/c0${index + 1}.png`"></umy-img>
            <span class="p-a z-9 text-[#fff] left-1/2 top-1/2 -translate-x-1/2 -translate-y-3/4">
              {{ but }}
            </span>
          </div>
          <div class="ml-[28rpx] rounded-[16rpx] border border-[#eee] flex-1 content-center pl-[20rpx]">0</div>
        </div>
        <div class="f-row mt-[20rpx] fz-15 font-[600]">
          <nut-button
              class="flex-1 betBtn betBtn2 pointer-events-none"
              type="primary"
          >
            {{ $t('清空') }}
          </nut-button>
          <nut-button
              class="flex-1 betBtn betBtn1 pointer-events-none"
              type="primary"
          >
            {{ $t('确认投注') }}
          </nut-button>
        </div>
      </div>
      <div class="f-row mt-[60rpx] mx-[30rpx]">
        <b class="bg-[var(--theme-color,#0c186c)] rounded-full flex-shrink-0 w-[50rpx] h-[50rpx] text-center text-[white] fz-15">02</b>
        <div class="ml-[10rpx] fz-14 text-[#333]">
          {{$t('选择筹码后，点击玩法可进行下注，每点击一次增加一个筹码金额。每个玩法下方都会显示此玩法的下注总额。')}}
        </div>
      </div>
      <div class="bg-[white] borr6 f-col mx-[40rpx]  mt-[30rpx] p-[20rpx]">
        <div  class="grid grid-cols-2 gap-[4px] mt-[30rpx] mx-[12rpx]">
          <div
              v-for="(item, index) in getOddList"
              :key="index"
              :class="index==0?'selBg':''"
              class="bg-[#f5f5f5] rounded-[16rpx] py-[12rpx] px-[10rpx]  f-col col-span-1"
          >
            <b class="text-[#333] fz-15 name text-center">
              {{item.Name}}
            </b>
            <div class="text-[#999] fz-12 odd text-center">
              {{item.Odd}}
            </div>
            <div class="f-row j-s-e text-[#6880a3] bottom">
              <div  class="f-row f-a-c">
                <umy-img  src="@/static/lottery/bet_num.svg"/>
                <div class="fz-8">{{item.BetNum}}</div>
              </div>
              <div class="f-row f-a-c">
                <umy-img  src="@/static/lottery/amout_num.svg"/>
                <div class="fz-8">{{item.Amount}}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="f-row mt-[60rpx] mx-[30rpx]">
        <b class="bg-[var(--theme-color,#0c186c)] rounded-full flex-shrink-0 w-[50rpx] h-[50rpx] text-center text-[white] fz-15">03</b>
        <div class="ml-[10rpx] fz-14 text-[#333]">
          {{$t('点击下注统计，可查看本期的下注详情')}}
        </div>
      </div>
      <div class="bg-[white] rounded-[12rpx] f-col mx-[40rpx] mt-[30rpx] p-[20rpx] !mb-[var(--umy-nav-bottom)] f-a-c">
        <div class="rounded-[16rpx] border-[#eee] border pl-[40rpx] pr-[120rpx] py-[10rpx]">{{$t('共投2单，共120CNY')}}</div>
      </div>
    </div>

  </nut-popup>
</template>

<style lang="scss" scoped>
.betBtn{
  display: flex !important;
  border-radius: 16rpx !important;
  justify-content: center;
  font-weight: 600 !important;
  font-size: 15px !important;
}
.betBtn1{
  margin-left: 20rpx !important;
}
.betBtn2{
  background-color: white !important;
  border: solid 1px var(--theme-color, #0c186c) !important;
}
.selBg{
  background-image: linear-gradient(to right, #4b58f0 0%, #101f70 100%);
  .name{
    color: #fff;
  }
  .odd{
    color: #dbdbdb;
  }
  .bottom{
    color: #c9dfff;
  }
}
</style>
