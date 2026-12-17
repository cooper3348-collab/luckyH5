interface OAgentInfo {
  AgentAccount: string; //代理
  Email: string; // 邮箱
  MonthOrder: number; //订单
  MonthUser: number; //  本月新增
  TodayOrder: number; //订单
  TodayUser: number; //今日新增会员数
}

interface IAgentOrderList {
  Currency?: string; //货币编码
  EndTime?: string; //结束时间
  Idx: number; // 页码
  UserAgentLevel?: number;
  Size: number; //每页条数
  StartTime?: string; //开始时间
  UserAccount?: string; //会员账号(下级会员)
}

interface OAgentOrderList {
  AgentAccount: string; // 代理账号
  AgentId: number; //代理ID
  BetAmount: string; //投注金额
  BetOrder: string; // 投注订单号
  BetTime: string; //投注时间
  Category: number; // 类别 1.体育 2.游戏 3.彩票
  Currency: string; //币种
  DeductAmount: string; //抵扣金额
  OrderState: number; //订单状态
  ReturnAmount: string; //返点金额
  SettleAmount: string; //派奖金额
  UserAccount: string; //会员账号
  UserAgentLevel: number; //代理等级
}

interface OAgentSettledDetail {
  AgentAccount: string; // 代理账号
  BetAmount: string; // 投注总额
  Currency: string; //币种
  DateMonth: string; // 时间月
  DeductAmount: string; // 抵扣总额
  Id: number; // 主键ID
  KickbackAmount: string; // 佣金
  ManualAmount: string; // 手动补单
  ManualRemark: string; // 手动补单备注
  PlatRate: string; // 平台费率
  ReturnAmount: string; // 返点总额
  RewardRate: string; // 佣金费率
  SettleAmount: string; // 派奖总额
  State: number; // 状态 1 .未复核 2.已复核 3.用户结算确认 4.已结算
}

interface IAgentSettleUser {
  // Currency: string; // 币种
  Page: {
    Idx: number; // 页面
    Size: number; // 每页条数
  };
  UserAgentLevel?: number;
  UserAccount?: string; //会员账号
  StartTime?: string; // 开始时间
  EndTime?: string; // 结束时间
}

interface OAgentSettleUser {
  UserAccount: string; //会员账号
  OrderCount: number | string; //订单总数
  DepositCount: string; //充值次数
  WithdrawCount: string; //提现次数
  DepositAmount: string; //充值次数
  WithdrawAmount: string; //提现次数
  RegisterTime: string; //注册时间
  LastBetTime: string; //最后投注时间

  // Currency: string; // 币种
  // DateMonth: string; // 时间月
  // Id: number; // 主键ID
  // KickbackAmount: string; // 佣金
  // State: number; //状态 1.未结算  2.已复核 3.用户已确认 4.已结算
}

interface OAgentUer {
  AgentAccount: string; //代理账号
  BetAmount: string; //投注总额
  Currency: string; //币种
  DateMonth: string; //时间月
  DeductAmount: string; //抵扣总额
  Id: number; //
  LowerKickbackAmount: string; // 下级佣金
  KickbackAmount: string; //佣金
  ManualAmount: string; //手动补单
  ManualRemark: string; //手动补单备注
  PlatRate: string; //平台费率
  ReturnAmount: string; //返点总额
  RewardRate: string; //佣金费率
  SettleAmount: string; //派奖总额
  ProfitAmount: string; //盈利总额
  State: number; //状态 1.未复核 2.已复核 3.已结算
}

interface IAgentSettleList {
  Currency?: string;
  EndTime?: string;
  Idx: number;
  Size: number;
  State?: number;
  UserAgentLevel?: number;
  StartTime?: string;
}

interface OAgentSettleList {
  Currency: string;
  DateMonth: string;
  Id: number;
  KickbackAmount: string;
  State: number;
}
