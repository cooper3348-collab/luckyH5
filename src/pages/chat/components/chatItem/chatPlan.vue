<template>
  <div>
    <div class="f-col">
      <template v-if="!plan.ShowHis">
        <div class="f-col f-cc mb-[0] relative">
          <umy-img class="absolute top-[0] max-w-[100%]" src="@/static/chat/chat_plan_top.png" />
          <div class="chat_name">
            {{ `${mLottery.getLotteryItem(plan.LotteryCode)?.Name || $t('名称被吃了')}\n${plan.PeriodNo || $t('期号被吃了')}` }}
          </div>
        </div>
        <div class="pb-[20rpx] bg-[#fff] line3 rounded-[8rpx] over px-[24rpx]">
          <div class="f-row j-s-e pt-[16rpx] fz-14 leading-[44rpx]">
            <span class="title">{{ mPlan.treeInfo(plan.PlanId, 'Name') }}</span>
            <span class="f-s">{{ $t('命中率：') }}{{ +(parseFloat(plan.HitRate) * 100).toFixed(2) + '%' }}</span>
          </div>
          <div class="f-row j-s-e mt-[10rpx] fz-14 leading-[44rpx] h-[44rpx]">
            <span>{{ $t('玩法：') }} {{ mPlan.treeName(plan.TypCode, plan.PlayTyp) }}-{{ mPlan.treeName(plan.TypCode, plan.PlaySubTyp) }}</span>
          </div>
          <div class="f-row f-a-c f-w py-[12rpx] h-[80rpx]" v-if="plan.TypCode">
            <template v-for="m in plan.PlayCodes" :key="m">
              <component size="44rpx" :is="plan.TypCode"  :result="[mPlan.treeName(plan.TypCode, m)]" v-if="!isNaN(+mPlan.treeName(plan.TypCode, m))"
                         class="ml-[2rpx]"/>
              <nut-tag type="primary" v-else class="h-[52rpx] ml-[2rpx] rounded-[6rpx_!important]">
                {{ mPlan.treeName(plan.TypCode, m) }}
              </nut-tag>
            </template>
          </div>
          <div class="f-row f-j-e pb-[20rpx]">
            <div class="plan" @tap="orderPlanQtr">{{ $t('往期计划') }}</div>
            <div class="plan_order" @tap="orderBet">{{ $t('跟投') }}</div>
            <div class="plan_order" @tap="orderBetReverse" v-if="plan.CanReverse">{{ $t('反投') }}</div>
          </div>
          <div
              v-show="!!(mPlan.treeInfo(plan.PlanId, 'Intro') || '').trim()"
              class="f-row f-a-c f-a-c p-[rpx] text-[#666666] bg-[#f4f4f4] fz-12 rounded-[8rpx]"
          >
            <span class="f-s leading-[40rpx]">{{ $t('说明：') }}</span>
            <div :class="['text-left ml-[8rpx] leading-[30rpx]', { 'line-clamp-3': !isExpanded }]" @tap="toggleExpand" v-html="mPlan.treeInfo(plan.PlanId, 'Intro')"/>
          </div>
          <div v-if="lastPeriodResult != ''" class="f-row j-s fz-15">{{ lastPeriodNo }}{{ $t('期') }}{{ $t('开奖结果') }} {{ lastPeriodResult }}</div>
        </div>

      </template>
      <template v-else>
        <view class="bg-[white] rounded-[20rpx] f-col px-[20rpx] py-[20rpx] new_plan">
          <view class="text-center mb-[10rpx] fz-12">
            {{ `${mLottery.getLotteryItem(plan.LotteryCode)?.Name || $t('名称被吃了')}` }}
          </view>
          <view class="f-row fz-12">
            {{ plan.PeriodNo }}{{ $t('期') }}
            {{ displayTypeName(plan) }}{{ $t(' 预测 ') }}
            <template v-for="(m, idx) in plan.PlayCodes" :key="m">
              {{ mPlan.treeName(plan.TypCode, m) }}<span v-if="idx < plan.PlayCodes.length - 1">,</span>
            </template>
          </view>
          <view class="dash-line"/>
          <view  v-for="item in plan.His" class="f-row fz-12 whitespace-pre-wrap">
            {{ item.PeriodNo }}{{ $t('期 开奖') }}
            {{item.Result}}{{ $t(' 预测 ') }}
            <template v-for="(m, idx) in item.PlanCont.split(',')" :key="m">
              {{ mPlan.treeName(plan.TypCode, m) }}<span v-if="idx < plan.PlayCodes.length - 1">,</span>
            </template>
            {{(item.HitState == 1 ? $t(' 命中') : $t(' 未命中'))}}
          </view>
          <view class="dash-line"/>
          <view class="whitespace-pre-wrap fz-12">{{info}}</view>
        </view>
      </template>
    </div>

    <basket ref="basketRef" :Mul="mul" @update:send="updateSend"/>
    <pre-plains ref="plainRef" />
  </div>
</template>

<script lang="ts">
import { lotteryPlanQtr } from '@/api/lottery';
import { useLotteryData as useLottery, usePlan, useUser } from '@/store';
import { lotteryImgbgs } from '@/pages/view/casino/component';
import ItemResult from '@/pages/lottery/components/item/result.vue';
import { type PropType, ref, watch } from 'vue';
import { defineComponent, onMounted } from 'vue';
import { Basket, PrePlains } from '@/pages/chat/components';
import * as resultDom from '@/pages/lottery/components/result/doms';
import {getLangApi, t} from '@/i18n';

export interface PlanBet {
  PlanId: number; // 计划id
  PlanCode: string; //
  RecordId: number; // 记录id
  PlayTyp: string; // 玩法类型  两面
  PlaySubTyp: string; // 玩法子类型  总和
  PlayCodes: string[]; // 玩法编码 总和大
  HitRate: string; // 命中概率
  LastPeriodNo: string; // 命中概率
  LastPeriodResult: string; // 命中概率
  CanReverse: boolean; // 是否支持反投
  CanTrace: boolean;
  ShowHis: boolean; // 是否支持反投
  PlayIntro: string; // 计划说明
  LotteryCode: string; //游戏种类
  TypCode: string; //彩种
  PeriodNo: string; //期号
  Intro: string,
  His:Hit[]
}

export interface Hit {
  HitState: number;
  PlanCont: string;
  PeriodNo: string;
  Result: string; // PlanBet.PlayTyp ,PlanBet.PlaySubTyp
}

export interface PlanBetOut {
  Bets: string[];
  Amount: number;
  LotteryCode: string;
  PlayCode: string; // PlanBet.PlayTyp ,PlanBet.PlaySubTyp
}


export default defineComponent({
  components: { PrePlains, ItemResult, Basket,...resultDom},
  props: {
    plan: {
      type: Object as PropType<PlanBet>,
      required: true
    },
    mul: {
      type: Number,
      default: 0
    }
  },
  emits: ['update:send'], // 声明事件
  setup(props, { emit }) {
    const basketRef = ref<{ open: (data: any) => void }>();
    const plainRef = ref<{ open: (data: any) => void }>();
    const mPlan = usePlan();
    const lastPeriodNo = ref('');
    const lastPeriodResult = ref('');
    const mLottery = useLottery();
    const mUser = useUser();
    const isExpanded = ref(false); // 是否展开
    const updateSend=(data)=>{
      emit('update:send',data)
    }
    const info=ref('')
    const toggleExpand = () => {
      isExpanded.value = !isExpanded.value; // 切换展开状态
    };
    function orderBet() {

      const mapData = {
        SuccessList: props.plan.PlayCodes.map((x) =>{
          return  {
            PeriodNo: props.plan.PeriodNo, //期号
            PlayTypName: mPlan.treeName(props.plan.TypCode, props.plan.PlayTyp),
            PlaySubTypName: mPlan.treeName(props.plan.TypCode, props.plan.PlaySubTyp),
            PlayName:  [mPlan.treeName(props.plan.TypCode, x)],
            BetNum: 1, //注数
            Amount: '0'
          }
        }),
        Currency: '',
        BetAmount: '0',
        TotalAmount: '',
        Balance: ''
      };
      const data: ILotteryBetAdd = {
        Currency: mUser.user.Currency,
        List:(props.plan.PlayCodes || []).map(x=>{
          return {
            PlayCode: [props.plan.PlayTyp, props.plan.PlaySubTyp].join(','),
            Amount: '0',
            LotteryCode: props.plan.LotteryCode,
            Bets: [x]
          }
        })
      };
      console.log(mapData,data)

      if (basketRef.value?.open) {
        basketRef.value?.open({
          typCode: props.plan.TypCode,
          lotteryCode: props.plan.LotteryCode,
          data,
          mapData
        });
      }
    }
    watch(
      () => mPlan.Period,
      (old, newx) => {
        lastPeriodNo.value = mPlan.periodInfo(props.plan.RecordId, 'PeriodNo') || lastPeriodNo.value;
        lastPeriodResult.value = mPlan.periodInfo(props.plan.RecordId, 'Result') || lastPeriodResult.value;
      }
    );
    async function init() {
      lastPeriodNo.value = props.plan.LastPeriodNo;
      lastPeriodResult.value = props.plan.LastPeriodResult;
      await mPlan.apiTr(props.plan.TypCode || 'SSC');
      await mPlan.apiPlanGet(props.plan.PlanId, props.plan.RecordId);
      const temp=JSON.parse(props.plan.Intro||'{}')
      const l=getLangApi()
      info.value=temp[l]||temp['comm']
    }

    function orderBetReverse() {
      uni.showLoading({ mask: true, duration: 0, title: t('正在反选对象') });
      mPlan.apiReverse(props.plan.LotteryCode, props.plan.PlayCodes).then((data) => {
        const result = data.data;
        if (data?.status?.Code == 'ES_1000' && result.length > 0 && result[0].PlayCodes != null) {
          uni.hideLoading();
          const mapData = {
            SuccessList: [] as OLotteryBetAddSuccessList[],
            Currency: '',
            BetAmount: '0',
            TotalAmount: '',
            Balance: ''
          };
          const data: ILotteryBetAdd = {
            Currency: mUser.user.Currency,
            List: []
          };
          result.map((item: { PlayCodes: any[] }) => {
            mapData.SuccessList.push({
              PeriodNo: props.plan.PeriodNo, //期号
              PlayTypName: mPlan.treeName(props.plan.TypCode, props.plan.PlayTyp),
              PlaySubTypName: mPlan.treeName(props.plan.TypCode, props.plan.PlaySubTyp),
              PlayName: item.PlayCodes.map((x: string) => mPlan.treeName(props.plan.TypCode, x)),
              BetNum: 1, //注数
              Amount: '0'
            });
            data.List.push({
              PlayCode: [props.plan.PlayTyp, props.plan.PlaySubTyp].join(','),
              Amount: '0',
              LotteryCode: props.plan.LotteryCode,
              Bets: item.PlayCodes || []
            });
          });
          if (basketRef.value?.open) {
            basketRef.value?.open({
              typCode: props.plan.TypCode,
              lotteryCode: props.plan.LotteryCode,
              data,
              mapData
            });
          }
        } else {
          // showLoadingToast({ mask: true, duration: 0, message: t('正在反选对象') });
          uni.showToast({ mask: true, duration: 1000, title: t('反选出错啦，请联系客服！'), type: 'text' });
        }
      });
    }
    function orderPlanQtr() {
      uni.showLoading({ mask: true, duration: 0, title: t('正在获取往期计划') });
      lotteryPlanQtr(props.plan.PlanCode).then((data) => {
        if (data?.status?.Code == 'ES_1000') {
          uni.hideLoading();
          if (plainRef.value?.open) {
            data.data.TypCode = props.plan.TypCode;
            const records = data.data.Records || [];
            plainRef.value?.open({
              ...data.data,
              Records: records.slice(0, 50) // 最多 50 条
            });
          }
        } else {
          // showLoadingToast({ mask: true, duration: 0, message: t('正在反选对象') });
          uni.showToast({ mask: true, duration: 1000, title: t('获取往期计划出错啦，请联系客服！'), type: 'text' });
        }
      });
    }
    const displayTypeName = (plan) => {
      const playType = mPlan.treeName(plan.TypCode, plan.PlayTyp)
      const playSubType = mPlan.treeName(plan.TypCode, plan.PlaySubTyp)
      return playType === playSubType ? playType : `${playType}-${playSubType}`
    }
    onMounted(init);
    return {
      mPlan,
      mLottery,
      lotteryImgbgs,
      basketRef,
      plainRef,
      mul:props.mul,
      lastPeriodNo,
      lastPeriodResult,
      toggleExpand,
      isExpanded,
      orderBet,
      orderBetReverse,
      orderPlanQtr,
      updateSend,
      displayTypeName,
      info
    };
  }
});
</script>

<style lang="scss" scoped>
.line3 {
  text-align: center;
  width: 540rpx;
  box-shadow: 0rpx 4rpx 12rpx rgba(106, 106, 106, 0.18);
  background-color: #fff;
  line-height: 44rpx;
}
.title {
  font-family: PingFangSC;
  font-size: 28rpx;
  font-weight: normal;
  font-stretch: normal;
  font-style: normal;
  line-height: 1.57;
  letter-spacing: -0.48rpx;
  text-align: center;
  color: #333;
  white-space: nowrap; /* 禁止换行 */
  overflow: hidden; /* 隐藏超出部分 */
  text-overflow: ellipsis; /* 超出部分显示省略号 */
}
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3; /* 限制显示 3 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

p {
  cursor: pointer; /* 鼠标悬停时显示手型 */
  margin: 0; /* 移除默认的段落外边距 */
}
.plan {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 20rpx;
  padding: 6rpx 30rpx;
  border-radius: 12rpx;
  border: solid 2rpx var(--theme-color, #0c186c);
  margin-right: 16rpx;
  font-family: PingFangSC;
  font-size: 28rpx;
  font-weight: normal;
  font-stretch: normal;
  font-style: normal;
  line-height: 1.57;
  letter-spacing: normal;
  text-align: center;
  color: var(--theme-color, #0c186c);
}
.plan_order {
  margin-right: 16rpx;
  flex-grow: 0;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 6rpx 30rpx;
  border-radius: 12rpx;
  background-color: var(--theme-color, #0c186c);
  font-family: PingFangSC;
  font-size: 28rpx;
  font-weight: normal;
  font-stretch: normal;
  font-style: normal;
  line-height: 1.57;
  letter-spacing: normal;
  text-align: center;
  color: #fff;
}
.dark_green,
.dark {
  .chat_name {
    color: #fff;
  }
}
.chat_name {
  font-family: PingFangSC;
  font-size: 24rpx;
  font-weight: normal;
  font-stretch: normal;
  font-style: normal;
  line-height: 1.17;
  letter-spacing: normal;
  text-align: center;
  color: #333;
  white-space: pre-line; /* 保留换行符 */
}
.new_plan{
  align-self: stretch;
  flex-grow: 0;
  font-family: PingFangSC;
  font-weight: normal;
  font-stretch: normal;
  font-style: normal;
  letter-spacing: normal;
  text-align: left;
  color: #000;
}
.dash-line {
  width: 100%;
  border-top: 4rpx dashed #999; /* 虚线 */
  margin: 16rpx 0;
}
</style>
