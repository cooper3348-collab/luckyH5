<template>
  <nut-popup v-model:visible="popupIndex" @close="popupIndex = false" pop-class="!bg-[#D7D8DE] !max-h-[80%]"
             position="bottom" :z-index="4001">
    <div class="f-col  mb-safe p-r " :class="disabled?'opacity-50 pointer-events-none':''">
      <view class="bg-[#ECEDF5] pt-[24rpx] pb-[24rpx] p-r">
        <nut-input
            readonly
            ref="fieldRef"
            :modelValue="inputValue"
            :placeholder="$t('请选择下注内容')"
            style="background:#fff;border-radius:37rpx;margin-left:30rpx;margin-right:14rpx;width:unset!important;height:80rpx"
        />

        <umy-img
            v-if="clearIcon === 'clear'"
            src="@/static/light_green/chat_clear.png"
            class="w-[40rpx] h-[40rpx] top-[44rpx] z-[10] p-a right-[45rpx]"
            @tap="clickClear"
        />
      </view>
      <div class="f-row f-a-c mt-[19rpx] px-[10rpx]">
        <uni-icons type="left" @tap="clickPre" class="mr-[14rpx]"/>
        <!--        <umy-img src="@/static/lottery/quick_left.svg" @tap="clickPre" />-->
        <scroll-view
            scroll-x
            :scroll-into-view="goId"
            @scroll="onScroll"
            class="w-[87%] h-[76rpx]"
        >
          <view class="f-row   ">
            <div
                v-for="item in getTopOddList"
                class="topItem flex-shrink-0 text-center content-center mx-[4rpx] w-[83rpx] h-[73rpx] f-col f-j-c"
                :key="item.PlayCode"
                :id="item.PlayCode"
                @tap="clickTopItem(item)"
            >
              <b class="fz-12 text-[#060606]">
                {{ item.Name }}
              </b>
              <div class="fz-10 text-[#adb4be] ">
                {{ item.Odd }}
              </div>
            </div>
          </view>
        </scroll-view>
        <uni-icons type="right" @tap="clickNext" class="ml-[14rpx]"/>
        <!--        <umy-img src="@/static/lottery/quick_right.svg" @tap="clickNext" />-->
      </div>
      <div class="grid grid-cols-5 gap-[6rpx] mt-[30rpx] mx-[12rpx]">
        <div
            v-for="(item, index) in getBottomOddList"
            :key="item.Name"
            @tap="() => clickItem(item)"
            class=" py-[5rpx] f-col col-span-1 text-center f-row f-a-c f-j-c"
            :class="[
            '',
            item.type == 0 || item.type == 4
              ? 'cancelItem'
              : item.type == 1
              ? 'topItem'
              : item.type == 2
              ? 'cancelItem'
              : item.type == 5
              ? 'enterItem'
              : 'topItem'
          ]"
        >
          <b
              class="name"
              v-if="item.type != 2"
              :class="item.type == 3 ? 'fz-20 text-[#6ba7f7]' : item.type != 5 ? 'fz-12' : 'fz-12'"
          >
            {{ item.Name }}
          </b>
          <div class="text-[#adb4be] fz-10 odd" v-if="item.type == 1">
            {{ item.Odd }}
          </div>
          <umy-img src="@/static/lottery/quick_del.svg" v-if="item.type == 2" class="w-[48rpx] h-[48rpx]"/>
        </div>
      </div>
    </div>
  </nut-popup>
  <nut-popup v-model:visible="showBalance" @close="showBalance = false"
             pop-class="!bg-[white] w-[80%] !p-[0] !max-h-[60%]" round :z-index="4004">
    <view class="pop_top w-[245rpx] h-[8rpx] ml-[auto] mr-[auto]"/>
    <div class="f-col   f-a-c">
      <b class=" fz-15 text-[#000] font-[700] mt-[50rpx]">{{ $t('钱包余额不足,请前往充值') }}</b>
      <view class="f-row w-full border-t-1 border-[#cdd1df] mt-[50rpx] f-a-c h-[100rpx]">
        <view class="flex-1 text-center h-full f-row f-cc" @tap.stop="showBalance=false">{{ $t('取消') }}</view>
        <view class="flex-1 text-center border-l-1 border-[#cdd1df] h-full f-row f-cc text-[#68a6f7]"
              @tap.stop="showBalance=false;emits('update:goRecharge')">{{ $t('前往充值') }}
        </view>
      </view>
    </div>
  </nut-popup>
</template>

<script lang="ts" setup>
import {computed, watch, ref, nextTick} from 'vue';
import {getBasket} from '@/pages/lottery/page/basket';
import {betCancelLive, lotterybetLiveAdd} from '@/api/lottery.ts';
import {useLotteryData, useUser} from '@/store';
import {t} from '@/i18n';
import UmyImg from "@/components/umy-img.vue";
import Decimal from "decimal.js";

const emits = defineEmits(['update:show', 'update:send', 'update:cancel', 'update:goRecharge']);
const {updateBaskets,isVerify, basketsArrs, mSelNume, basketsVal, getRebate, delBaskets, baskets} = getBasket();
const mUser = useUser();
const mLottery = useLotteryData();
const pageIndex = ref(1);
const goId = ref('');
const nowGoId = ref('');
const showBalance = ref(false);
const loadingBet = ref(false);
const fieldRef = ref(null);
const scrollToRight = () => {
  nextTick(() => {
    const input = fieldRef.value?.$el.querySelector('input');
    console.log(input)
    if (input) {

      input.scrollLeft = input.scrollWidth;
    }
  });
};
const props = defineProps<{
  showQuickBetPop: boolean;
  Code: string;
  PeriodNo: string;
  disabled: boolean;
  Mul: number;
  TypCodeList: OLotteryListOdd[];
}>();
const clearIcon = computed(() => {
  return inputItems.value.length > 0 ? 'clear' : '';
});
const getTopOddList = computed(() => {
  // 获取过滤后的原始数据
  const filteredList = props.TypCodeList.filter((item) => item.PlayType.includes('SUM'))
      .map((item) => item.PalySubType[0].PlayCodeOdd)
      .flat(1);

  // 根据当前页码返回对应的6条数据

  return filteredList;
});

const getBottomOddList = computed(() => {
  const cancel = {
    Name: t('取消下注'),
    type: 0
  };
  const del = {
    Name: '',
    type: 2
  };
  const space = {
    Name: t('空格'),
    type: 4
  };
  const enter = {
    Name: t('确认下注'),
    type: 5
  };
  const fixedItems = [
    {Name: '1', type: 3, Odd: 1},
    {Name: '2', type: 3, Odd: 2},
    {Name: '3', type: 3, Odd: 3},
    {Name: '4', type: 3, Odd: 4},
    {Name: '5', type: 3, Odd: 5},
    {Name: '6', type: 3, Odd: 6},
    {Name: '7', type: 3, Odd: 7},
    {Name: '8', type: 3, Odd: 8},
    {Name: '9', type: 3, Odd: 9},
    {Name: '0', type: 3, Odd: 0}
  ];
  const filteredList = props.TypCodeList.filter((item) => item.PlayType.includes('BS'))
      .map((item) => item.PalySubType[0].PlayCodeOdd)
      .flat(1)
      .map((x) => {
        return {
          ...x,
          type: 1,
          bs: true
        };
      });
  return [
    cancel,
    ...filteredList.slice(13, 16),
    del,
    ...filteredList.slice(0, 1),
    ...fixedItems.slice(0, 3),
    ...filteredList.slice(4, 5),
    ...filteredList.slice(1, 2),
    ...fixedItems.slice(3, 6),
    ...filteredList.slice(5, 6),
    ...filteredList.slice(2, 3),
    ...fixedItems.slice(6, 9),
    ...filteredList.slice(6, 7),
    ...filteredList.slice(3, 4),
    ...filteredList.slice(8, 9),
    ...fixedItems.slice(9, 10),
    ...filteredList.slice(9, 10),
    ...filteredList.slice(7, 8),
    space,
    ...filteredList.slice(10, 13),
    enter
  ];
});

const popupIndex = computed({
  get() {
    return props.showQuickBetPop;
  },
  set(str: boolean) {
    if (!str) {
      clickClear();
    }
    emits('update:show', str);
  }
});

const itemWidth = 95 / 2 + 4 // 95rpx + 两边 margin: 4rpx + 4rpx（按比例算 px）

function onScroll(e) {
  const scrollLeft = e.detail.scrollLeft
  const index = Math.round(scrollLeft / itemWidth)
  if (getTopOddList.value[index]) {
    nowGoId.value = getTopOddList.value[index].PlayCode
    console.log(index, scrollLeft, nowGoId.value)
  }
}

function clickPre() {
  // 找出当前 goId 在数组中的下标
  const currentIndex = getTopOddList.value.findIndex(
      (item) => item.PlayCode === nowGoId.value
  )
  if (currentIndex === -1) return
  const startIndex = currentIndex - 6
  if (getTopOddList.value[startIndex]) {
    goId.value = getTopOddList.value[startIndex].PlayCode
    console.log('goId:', goId.value, 'pageIndex:', pageIndex.value, startIndex)
  }
}

function clickNext() {
  // 找出当前 goId 在数组中的下标
  const currentIndex = getTopOddList.value.findIndex(
      (item) => item.PlayCode === nowGoId.value
  )
  if (currentIndex === -1) return
  const startIndex = currentIndex + 6
  console.log('goId:', startIndex)
  if (getTopOddList.value[startIndex]) {
    goId.value = getTopOddList.value[startIndex].PlayCode
    console.log('goId:', goId.value, 'pageIndex:', pageIndex.value, startIndex)
  }
}

function clickClear() {
  baskets.value = {};
  inputItems.value = [];
}

const getBsPlayTyp = computed(() => {
  return props.TypCodeList.filter((item) => item.PlayType.includes('BS'))
      .map((item) => {
        ``;
        return item.PlayType;
      })
      .flat(1);
});
const getSumPlayTyp = computed(() => {
  return props.TypCodeList.filter((item) => item.PlayType.includes('SUM'))
      .map((item) => {
        ``;
        return item.PlayType;
      })
      .flat(1);
});
// 使用数组保存输入项
const inputItems = ref<Array<{ type: number; value: string; code: string }>>([]);
const lastItem = ref<any>();

// 计算属性生成最终的inputValue
const inputValue = computed(() => {
  return inputItems.value.map((item) => item.value).join('');
});

function clickTopItem(item: any) {
  clickItem({
    ...item,
    bs: false,
    type: 1
  });
}

function clickItem(item: any) {
  if (item.type === 0) {
    // clickClear();
    betCancelLive({
      LiveMul: parseFloat(props.Mul + ''),
      LotteryCode: props.Code,
      PeriodNo: props.PeriodNo
    }).then((x) => {
      if (x.status.Code == "ES_1000") {
        if ((x.data.Data || []).length > 0) {
          uni.showToast({icon: 'success', title: t('取消成功')})
          popupIndex.value = false
        } else if (x.data.Data == null) {
          uni.showToast({icon: 'error', title: t('当期没有注单')})
        } else {
          uni.showToast({icon: 'error', title: x.status.Msg})
        }
      }
      console.log(x)
    })
  } else if (item.type === 2) {
    // 删除最后一项
    if (inputItems.value.length > 0) {
      const lastItem = inputItems.value[inputItems.value.length - 1];
      if (lastItem?.type === 1) {
        delBaskets(lastItem.code);
        inputItems.value.pop();
      } else if (lastItem?.type === 3) {
        lastItem.value = lastItem.value.slice(0, -1);
        lastItem.code = lastItem.code.slice(0, -1);
        if (lastItem.code == '') {
          inputItems.value.pop();
        }
      }
    }
  } else if (item.type === 1) {
    if (inputItems.value.filter((x) => x.type == 1).some((x) => x.code == item.PlayCode)) {
      delBaskets(item.PlayCode);
      const index = inputItems.value.findIndex((x) => x.code == item.PlayCode);
      if (index !== -1) {
        // 删除当前 item
        inputItems.value.splice(index, 1);
        // 查找并删除下一个 type 为 3 的 item
        const nextType3Index = inputItems.value.findIndex((x, i) => i >= index && x.type === 3);
        if (nextType3Index !== -1) {
          inputItems.value.splice(nextType3Index, 1);
        }
      }
    } else {
      lastItem.value = item;
      updateBaskets(item.PlayCode, item.bs ? getBsPlayTyp[0] : getSumPlayTyp[0]);
      if(isVerify(item.PlayCode)){
        addItem(lastItem.value);
      }
    }
  } else if (item.type === 3) {
    // 处理类型3项
    const lastItem = inputItems.value[inputItems.value.length - 1];
    if (lastItem?.type === 1) {
      // 先添加冒号再添加值
      inputItems.value.push({type: 3, value: ':' + item.Name, code: item.Odd + ''});
    } else if (inputItems.value.length > 0) {
      lastItem.value += item.Name;
      lastItem.code += item.Odd + '';
    }

  } else if (item.type === 4) {
    inputItems.value[inputItems.value.length - 1].value += ' ';
  } else {
    basketsArrs.value.map((x) => {
      const index = inputItems.value.findIndex((item) => x.code == item.code);
      if (index !== -1) {
        const nextType3Index = inputItems.value.findIndex((x, i) => i >= index && x.type === 3);
        if (nextType3Index !== -1) {
          x.value = inputItems.value[nextType3Index].code;
        }
      }
    });
    bet();
  }
  scrollToRight();
}

function addItem(item: any) {
  if (item.type != -1) {
    const lastItem1 = inputItems.value[inputItems.value.length - 1];
    if (lastItem1?.type === 1) {
      // 替换最后一个类型1的项
      inputItems.value[inputItems.value.length - 1] = {
        type: 1,
        code: item.PlayCode,
        value: ' ' + item.Name
      };
      delBaskets(lastItem1?.code);
    } else if (lastItem1?.type === 3) {
      // 添加新项
      inputItems.value.push({
        type: 1,
        code: item.PlayCode,
        value: ' ' + item.Name
      });
    } else {
      // 添加新项
      inputItems.value.push({
        type: 1,
        code: item.PlayCode,
        value: item.Name
      });
    }
    scrollToRight();
    lastItem.value = null;
  }
}

// watch(
//     () => basketsArrs.value,
//     () => {
//       if (lastItem.value != null) {
//         if (basketsArrs.value.some((x) => x.code.includes(lastItem.value.PlayCode))) {
//           addItem(lastItem.value);
//         }
//       }
//     }
// );

function bet() {
  const LotteryCode = props.Code as string;
  if (basketsVal.value.gt(mUser.getWalletItem().Balance)) {
    showBalance.value = true
    return
  }
  if (basketsArrs.value.length == 0) {
    return uni.showToast({icon: 'error', title: t('请选择下注内容')});
  }
  const baskLis = basketsArrs.value
      .map((x) => {
        const {TabCode, PageCode} = mSelNume.value(x.code);
        if (TabCode) {
          let rebate = getRebate(PageCode || '');
          return {
            Bets: x.code.split(','),
            Amount: x.value,
            Mul: 1,
            Rebate: rebate,
            LotteryCode,
            PlayCode: [TabCode, PageCode].join(',')
          };
        }
      })
      .filter((X) => X) as ILotteryBetAdd['List'];
  mLottery.oldBasket = {
    List: baskLis.map((x) => ({...x})),
    Currency: mUser.user.Currency,
    LiveMul: parseFloat(props.Mul),
    LotteryCode
  };
  loadingBet.value = true;
  lotterybetLiveAdd(mLottery.oldBasket)
      .then((x) => {
        if (x.status?.Code == 'ES_1000') {
          //showToast({ type: 'success', message: t('投注成功') });
          let sendStr = basketsArrs.value
              .map((x) => {
                const index = inputItems.value.findIndex((item) => x.code == item.code);
                if (index !== -1) {
                  const nextType3Index = inputItems.value.findIndex((x, i) => i >= index && x.type === 3);
                  return [inputItems.value[index].value.trim(), nextType3Index !== -1 ? inputItems.value[nextType3Index].code : ''].join(':');
                }
                return ''; // or whatever default value you want for non-matching items
              })
              .filter(Boolean)
              .join(' | ');
          baskets.value = {};
          mUser.apiWallet();
          inputItems.value = [];
          emits('update:send', {
            content: sendStr,
            extra: baskLis.map((x) => ({...x}))
          });
          popupIndex.value = false;
        } else {
          uni.showToast({icon: 'none', title: x.status.Msg});
        }
      })
      .finally(() => {
        loadingBet.value = false;
      });
}
</script>

<style lang="scss" scoped>
.topItem {
  border-radius: 6rpx;
  box-shadow: 0 4rpx 0 0 #8c8b8e;
  background-color: #fff;
  color: #3d3f42;
}

.enterItem {
  border-radius: 6rpx;
  box-shadow: 0 4rpx 0 0 #8c8b8e;
  background-image: linear-gradient(to top, #58b7f6, #58b7f6);
  color: white;
}

.cancelItem {
  border-radius: 6rpx;
  background-color: #AEB4BD;
  box-shadow: 0 4rpx 0 0 #8c8b8e;
  color: #3d3f42;
}

.selectBg {
  color: var(--theme-color, #0c186c);
}

.pop_top {
  background-image: linear-gradient(to top, #01d0ff, #09adff)
}
.mb-safe {
  padding-bottom: max(27rpx, var(--umy-nav-bottom));
}
</style>
