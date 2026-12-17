<script setup lang="ts">
import {inject, onMounted, provide, type Ref, ref} from 'vue';
import { lotteryRule, lotteryTypList } from '@/api/lottery';
import UmyImg from "@/components/umy-img.vue";
import {useLotteryData, useUser} from "@/store";
import {electricHead} from "@/pages/view/heads";
const typeList: any = ref([]);
const list = ref([] as IRuleDataItem[]);
const ruleInfo = ref('');
const mLottery=useLotteryData()
const mUser=useUser()
const showDialog = ref(false);
const showRule = ref(false);
const mul = ref(0);
const showList = ref([]);
const title = inject<Ref<string>>('menuTitle')
const getData = (code) => {
  lotteryRule({ TypCode: code })
      .then((res) => {
        console.log(res);
        list.value = res.data.Rules;
      })
      .catch((err) => {
        console.log(err);
      });
};

const getRuleData = (TypCode,LotteryCode,Mul) => {
  mLottery.apiLotteryRule(TypCode,LotteryCode,mUser.user.Currency,Mul).then((res)=>{
    ruleInfo.value=mLottery.getRuleIntro
  })
};

onMounted(() => {
  mLottery.apiLotteryList().then((x)=>{
    lotteryTypList()
        .then((res) => {
          typeList.value = [...x.filter(x=>(x.LiveMul||[]).length>0).map((x)=>{
            console.log(x)
            return {
              TypCode:x.TypCode,
              Name:x.Name,
              LotteryCode:x.Code,
              LiveMul:x.LiveMul,
            }
          }),...res.data.map((x)=>{
            return {
              TypCode:x.TypCode,
              Name:x.Name,
              LiveMul:[]
            }
          })]
        })
  })
});
const clickItem=(item:any)=>{
  showList.value=[]
  if(item.LiveMul.length>0){
    console.log(item)
    item.LiveMul.map((x)=>{
      showList.value.push({
        Name:item.Name+"-"+x,
        TypCode:item.TypCode,
        Lottery:item.LotteryCode,
        Mul:x
      })
    })
  }else{
    showList.value.push({
      Name:item.Name,
      TypCode:item.TypCode,
      Mul:0
    })
  }
  showDialog.value=true
}
const clickPopItem = (item: any) => {
  if(item.Mul==0){
    getData(item.TypCode);
  }else{
    getRuleData(item.TypCode,item.Lottery,item.Mul)
  }
  mul.value=item.Mul
  showDialog.value=false
  showRule.value=true
};
</script>

<template>
  <view class="common-content h-[100%] col">
    <electricHead :title="title" bar-class="!bg-[white]" />
    <scroll-view scroll-y :show-scrollbar="false" class="w-[100%] h-[var(--layout-nonav-view-h)]]">
      <view class="f-col mt-[12rpx]">
        <view
            class="f-row f-a-c j-s-e  p-[26rpx] bg-[white]"
            :class="index!=typeList.length-1?'border-b-1 border-[#dadada78]':''"
            v-for="(item,index) in typeList"
            @tap="clickItem(item)"
            :key="item.TypCode"
        >
         <view class="f-row f-a-c">
           <umy-img src="@/static/electric_purple/help_rule_info.png" class="w-[40rpx]  mr-[31rpx]"/>
           <view> {{ item.Name }}</view>
         </view>
          <umy-item-right/>
        </view>
      </view>
    </scroll-view>
    <nut-popup
        v-model:visible="showDialog"
        safe-area-inset-bottom
        @close="showDialog = false"
        overlay
        pop-class="!bg-[white] w-[80%] !p-[0]"
        round
    >
      <view class="!bg-[white] f-col fz-14">
        <view  class="px-[26rpx] py-[30rpx] border-b-1 border-[#e1e1e1]" v-for="item in showList" :key="item.Name" @tap.stop="clickPopItem(item)">{{item.Name}}</view>
      </view>
    </nut-popup>
    <nut-popup
        v-model:visible="showRule"
        safe-area-inset-bottom
        @close="showRule = false"
        position="top"
        pop-class="!bg-[var(--theme-n-color-2)] h-[100%] !p-[0] !pt-[var(--umy-bar-top)]"
    >
      <view class="!bg-[var(--theme-n-color-2)] f-col fz-14 ">
        <umy-logo  :barClass="`light_green_bar p-[0_26rpx] !bg-[white]`" height="var(--layout-head-h)" >
          <template #logo>
            <nut-icon name="left" custom-color="#000" @tap="showRule=false"></nut-icon>
          </template>
          <span></span>
          <template #close>
            <div class="text-[#121b34] fz-19  font-[600] title">
              <slot>
                {{ $t('帮助中心') }}
              </slot>
            </div>
            <div class="min-w-[40rpx]">

            </div>
          </template>
        </umy-logo>
        <scroll-view scroll-y class="h-[calc(var(--layout-nonav-view-h)-var(--umy-nav-bottom))]">
          <view class="cardBody mt-[20rpx]"  v-if="mul==0">
            <view class="bigTitle">{{ $t('玩法说明') }}</view>
            <view v-for="item in list" class="cardItem" :key="item.PlayTyp">
              <view class="title">{{ item.TypName }}</view>
              <view class="desc">{{ item.Intro }}</view>
            </view>
          </view>
          <view class="w-[100%] mt-[20rpx] fz-13 whitespace-pre-wrap p-[26rpx] bg-[white]"  v-html="ruleInfo" v-else/>
        </scroll-view>

      </view>
    </nut-popup>
  </view>
</template>

<style lang="scss" scoped>
.bigTitle {
  line-height: 40rpx;
  padding-left: 18rpx;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 8rpx;
    height: 24rpx;
    background-color: var(--theme-color, #0c186c);
  }
}

.cardBody {
  background-color: #fff;
  margin: 26rpx 0;
  padding: 40rpx 28rpx;

  .cardItem {
    font-size: 24rpx;

    .title {
      line-height: 40rpx;
      margin-top: 16rpx;
      color: var(--theme-color, #0c186c);
      font-weight: bold;
    }

    .desc {
      line-height: 40rpx;
    }
  }
}
.title{
  font-family: SourceHanSansSC；
}
</style>
