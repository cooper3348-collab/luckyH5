import { lottery } from './axios';

//   下注
export const lotterybetAdd = async (data: ILotteryBetAdd) => {
  return (await lottery({ method: 'POST', url: 'v1/bet_add', data })) as ReqData<OLotteryBetAdd>;
};

//   直播间倍投下注
export const lotterybetLiveAdd = async (data: ILotteryBetAdd) => {
  return (await lottery({ method: 'POST', url: 'v1/bet_add_live', data })) as ReqData<OLotteryBetAdd>;
};

export const betCancelLive = async (data: ILotteryBetCancelAdd) => {
  return (await lottery({ method: 'POST', url: 'v1/bet_cancel_live', data })) as ReqData<any>;
};


//  下注验证
export const lotteryVerify = async (data: ILotteryVerify) => {
  return (await lottery(
    { method: 'POST', url: 'v1/bet_play_limit', data },
    // #ifdef H5 ||WEB
    true
    // #endif
  )) as ReqData<OLotteryVerify>;
};

// 追加下注
export const lotteryBetTraceAdd = async (data: ILotteryBetAddTrace) => {
  return (await lottery({ method: 'POST', url: 'v1/bet_trace_add', data })) as ReqData<OLotteryBetAddTrace[]>;
};

// 直播间追加下注
export const lotteryBetTraceLiveAdd = async (data: ILotteryBetAddTrace) => {
  return (await lottery({ method: 'POST', url: 'v1/bet_trace_add_live', data })) as ReqData<OLotteryBetAddTrace[]>;
};

// 追注期号
export const lotteryPeriodNum = async (data: ILotteryTrace) => {
  return (await lottery({ method: 'POST', url: 'v1/genPeriodNum', data })) as ReqData<Array<string>>;
};

// 追号详情
export const lotteryTraceCalc = async (data: ILotteryBetAddTrace) => {
  return (await lottery({ method: 'POST', url: '/v1/bet_trace_calc', data })) as ReqData<OLotteryTraceCalc>;
};

export enum LotteryBetListState {
  未结算 = 1,
  已结算 = 2,
  已取消 = 3
}
// 下注列表
export const lotteryBetList = async (data: ILotteryBetList<LotteryBetListState>) => {
  return (await lottery({ method: 'POST', url: 'v1/bet_list', data })) as ReqData<OLotteryBetListData>;
};

export const lotteryByLotteryBetList = async (data: ILotteryBetList<LotteryBetListState>) => {
    return (await lottery({ method: 'POST', url: 'v1/bet_list_by_lottery_period', data })) as ReqData<OLotteryBetListData>;
};

// 下注状态
export const lotteryBetState = async (data: ILotterBetState) => {
  return (await lottery({ method: 'POST', url: 'v1/bet_state', data })) as ReqData<OLotteryBetState>;
};

// 彩种列表
export const lotteryList = async (TypCode?: string) => {
  return (await lottery({ method: 'POST', url: 'v1/lottery_list', data: { TypCode } }))?.data as OLotteryList[];
};

// 彩种类型列表
export const lotteryTypList = async () => {
  return lottery({ method: 'POST', url: 'v1/lottery_typ_list' }).then((x) => {
    return x as ReqData<OLotteryTyp[]>;
  });
};

// 彩种维护状态
export const lotteryState = async () => {
  return (await lottery({ method: 'POST', url: 'v1/game_maintain_cfg_lottery' })) as ReqData<OLotteryMaintain[]>;
};

// 彩种列表 赔率列表
export const lotteryListOdd = async (TypCode: string, lotteryCode?: string,live?:number=0) => {
  return (await lottery({
    method: 'POST',
    url: 'v1/odd_list',
    data: { TypCode, lotteryCode,LiveMul:live, }
  })) as ReqData<OLotteryListOdd[]>;
};

// 彩种列表 赔率历史
export const lotteryPeriod = async (data: ILotteryPeriod | { OnlyLatest: true } = { OnlyLatest: true }) => {
  return (await lottery({ method: 'POST', url: 'v1/period_list', data })) as ReqData<{
    Total: number;
    Periods: OLotteryPeriod[];
    BsBorder: number;
    SumBsBorder: number;
  }>;
};


// 追号列表
export const lotteryTraceList = async (data: ILotteryFollowList) => {
  return (await lottery({ method: 'POST', url: '/v1/bet_trace_list', data })) as ReqData<OLotteryTraceList>;
};

// /v1/lottery_intro
export const lotteryRule = async (data: IRuleData) => {
  return (await lottery({ method: 'POST', url: '/v1/lottery_rule_list', data })) as ReqData<{
    Rules: ORuleData[];
    PlayRule: ORuleData[];
    Intros: ORuleData[];
    Intro: string;
  }>;
};

// /v1/play_limit_cfg_get
export const lotteryPlayLimit = async (data: IRuleData) => {
  return (await lottery({ method: 'POST', url: '/v1/play_limit_cfg_get', data })) as ReqData<{
    Cfgs: OPlayLimitData[];
  }>;
};

// 走势
export const lotteryPeriodTrend = async (data: { EndAt?: string; Limit: number; LotteryCode: string; Num: number; StartAt?: string }) => {
  return (await lottery({ method: 'POST', url: '/v1/period_trend', data })) as ReqData<{
    BetSample: string[];
    PeriodNums: string[];
    Data: string[][];
  }>;
};

export const lotteryBetTraceDetail = async (Id: number) => {
  return (await lottery({ method: 'POST', url: '/v1/bet_trace_get', data: { Id } })) as ReqData<any>;
};
export const lotteryBetTrace = async (Id: number) => {
  return (await lottery({ method: 'POST', url: '/v1/bet_get', data: { Id } })) as ReqData<any>;
};

export const lotteryBetCancel = async (Id: number) => {
  return (await lottery({ method: 'POST', url: '/v1/bet_cancel', data: { Id } })) as ReqData<any>;
};
export const lotteryBetCancelBatch = async (Ids: number[]) => {
    return (await lottery({ method: 'POST', url: '/v1/bet_cancel_batch', data: { Ids } })) as ReqData<any>;
};

export const lotteryBetTraceCancel = async (Id: number) => {
  return (await lottery({ method: 'POST', url: '/v1/bet_trace_cancel', data: { Id } })) as ReqData<any>;
};
/**
 *
 * @param data 字段翻译
 * @returns
 */
export const lotteryPlayTr = async ({ TypCode, PlayCodes }: { TypCode: string; PlayCodes?: string[] }) => {
  return (await lottery({
    method: 'POST',
    url: '/v1/play_tr',
    data: { TypCode, PlayCodes }
  })) as ReqData<any>;
};

export const lotteryPlanPeriod = async (Ids: number[]) => {
  return (await lottery({
    method: 'POST',
    url: '/v1/lottery_plan_rcd_last_period',
    data: { Ids }
  })) as ReqData<any>;
};
/**
 *
 * @param Para 反选
 * @returns
 */
export const lotteryPlayReverse = async (Paras: Array<{ LotteryCode: string; PlayCodes: string[] }>) => {
  return (await lottery({
    method: 'POST',
    url: '/v1/play_reverse',
    data: { Paras, WithTr: true }
  })) as ReqData<any>;
};

/**
 *
 * @param PlanCode 彩票往期计划查询
 * @returns
 */
export const lotteryPlanQtr = async (PlanCode: string) => {
  return (await lottery({
    method: 'POST',
    url: '/v1/lottery_plan_rcd_qtr',
    data: { PlanCode }
  })) as ReqData<any>;
};

/**
 *
 * @param Id 彩票往期计划查询
 * @returns
 */
export const lotteryPlanGet = async (Id: number) => {
  return (await lottery({ method: 'POST', url: '/v1/lottery_plan_get', data: { Id } })) as ReqData<any>;
};

/**
 *
 * @returns
 * @param LotteryCode
 * @param PlayCodes
 * @param Currency
 * @param live
 */
export const statPlayCountBet = async (LotteryCode: string, PlayCodes: string[], Currency: string,live:number) => {
  return (await lottery({ method: 'POST', url: 'v1/stat_play_count_bet', data: { LotteryCode, PlayCodes, Currency, LiveMul:live } })).data;
};

export const statPlayCountHit = async (LotteryCode: string, PlayCodes: string[], Typ: number, CntNum: number) => {
  return (await lottery({ method: 'POST', url: 'v1/stat_play_count_hit', data: { LotteryCode, PlayCodes, Typ, CntNum } })).data;
};

// 直播间开奖结果
export const periodTrendPlay = async (data: { LotteryCode: string; PlayCodes: string[],Page: {
    Idx: number;
    Size: number;
  },StartAt:string,EndAt:string }) => {
  return (await lottery({ method: 'POST', url: 'v1/period_trend_play', data: data })).data as ReqData<{}>;
};


export const lotteryLiveWinTipGet = async () => {
    return (await lottery({ method: 'POST', url: 'v1/lottery_live_user_cfg' })).data as ReqData<{}>;
};

export const lotteryLiveWinTipSet = async (data:{WinTip?:boolean,WinTipVoice?:boolean}) => {
    return (await lottery({ method: 'POST', url: 'v1/lottery_live_user_cfg_set',data })).data as ReqData<{}>;
};

