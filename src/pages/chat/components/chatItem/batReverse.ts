import { lotteryPlayReverse } from '@/api/lottery';
import {t} from "@/i18n";
import { useUser,usePlan } from '@/store';
export async function orderBetReverse(
  { TypCode, LotteryCode }: { TypCode: string; LotteryCode: string },
  order: ILotteryBetAdd,
  mapData: OLotteryBetAdd,
  call: (order: ILotteryBetAdd, mapData: OLotteryBetAdd) => void
) {
  if (!TypCode) {
    uni.showToast({
      mask: true,
      duration: 2000,
      title: t('该订单不可用！'),
      type: 'text'
    });
    return;
  }
  const mPlan = usePlan();
  const mUser = useUser();
  uni.showLoading({ mask: true, duration: 0, title: t('正在反选对象') });
  const orderMap = order.List.map((x) => ({
    LotteryCode: x.LotteryCode,
    PlayCodes: x.Bets
  }));

  const data = await lotteryPlayReverse(orderMap);
  await mPlan.apiTr(TypCode);

  if (data?.status?.Code == 'ES_1000') {
    uni.hideLoading();
    const cMap = {
      Currency: mUser.user.Currency,
      BetAmount: '0',
      TotalAmount: '',
      Balance: '',
      SuccessList: []
    } as OLotteryBetAdd;
    const reverse = data.data as { PlayCodes?: string[]; Tr?: string[] }[];
    const betMap = {
      Currency: mUser.user.Currency,
      List: [] as ILotteryBetAdd['List']
    };
    mapData.SuccessList.forEach((x, index) => {
      if (reverse[index]?.PlayCodes) {
        cMap.SuccessList.push({
          ...x,
          PlayName: reverse[index].PlayCodes.map((x) => mPlan.treeName(TypCode, x)),
          BetNum: NaN
        });
        betMap.List.push({
          Amount: '0',
          Bets: reverse[index].PlayCodes,
          LotteryCode,
          PlayCode: order.List[index].PlayCode
        });
      }
    });
    if (betMap.List.length) {
      call(betMap, cMap);
    } else {
      uni.showToast({ mask: true, duration: 2000, title: t('该订单不支持反投！')});
    }
  } else {
    uni.showToast({ mask: true, duration: 2000, title: t('反选出错啦，请联系客服！') });
  }
}
