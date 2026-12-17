import { uapi } from './axios';

/*
 SubUidCnt           int             // 下级成员人数
  MonthAddCnt         int64           // 本月新增数量
  MonthActiveCnt      int64           // 本月活跃数量
  MonthValidActiveCnt int             // 本月有效活跃数量
  TodayAddCnt         int64           // 今日新增数量
  TodayActiveCnt      int64           // 今日活跃数量
  MonthRcghAmount     decimal.Decimal // 本月充值金额
  TodayRcghAmount     decimal.Decimal // 今日充值金额

  // 本月有效活跃人数
  MonthActiveCnt1 int // 本月活跃数量(1-10)
  MonthActiveCnt2 int // 本月活跃数量(11-20)
  MonthActiveCnt3 int // 本月活跃数量(21-月底)
 */

export function coopHome(data: { Currency: string; Typ: number }) {
    return uapi({ method: 'POST', url: '/v2/coop_home', data });
}

export function coopIntro() {
    return uapi({ method: 'POST', url: '/v2/coop_intro' });
}

export function coopStatistics(data: { Typ: number; Currency: string }) {
    return uapi({ method: 'POST', url: '/v2/coop_user_statistics', data });
}

export function coopSubPage(data: {
    Currency: string;
    Typ: number; // 0=全部；1=直属；2=团队
    SortField: number;
    SortOrder: number;
    UserAccount?: string; // 会员账号
    Uid?: number; // 会员Uid
    StartTime?: string; // 注册开始时间
    EndTime?: string; // 注册结束时间
    Page: {
        Idx: number;
        Size: number;
    };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_sub_user_page', data });
}

// {Method: "POST", Path: "/v2/coop_rpt_agent_game_class_page", Func: user.RptAgentGameClassPage, NeedToken: true},              // 财务-平台报表
// {Method: "POST", Path: "/v2/coop_agent_commission_order_info", Func: user.CoopAgentCommissionOrderInfo, NeedToken: true},     // 财务-佣金报表

///平台报表

export function coopRptAgentGame(data: {
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Currency: string; // 币种
    GameCode?: string; // 三方平台
    GameClass?: string;
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_rpt_agent_game_class_page', data });
}

///佣金报表
export function coopAgentCommissionOrder(data: {
    Currency: string; // 币种
    DateStr?: string;
}) {
    return uapi({ method: 'POST', url: '/v2/coop_agent_commission_order_info', data });
}

///代充
export function userTransferBalance(data: {
    Currency: string; // 币种
}) {
    return uapi({ method: 'POST', url: '/v2/user_transfer_balance_info', data });
}

export function getUserCoopInfo(data: {
    SubUid: number;
}) {
    return uapi({ method: 'POST', url: '/v2/get_user_coop_info', data });
}

///充值记录
export function transferBalancePage(data: {
    Currency: string; // 币种
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Typ?: number;
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/user_transfer_balance_page', data });
}


export function coopSelectUser(data: {
    Uid: number;
    Name: string; // 名称
    Typ: number; // 0=全部；1=直属；2=团队
    // CreatedAt: string; // 注册时间
    StartTime?: string;
    EndTime?: string;
}) {
    return uapi({ method: 'POST', url: '/v2/coop_select_user_page', data });
}

// 1、财务-扶持记录[/v2/coop_help_order_page],请求参数：
// coopHelpOrderPageReq struct {
//   Currency  string binding:"required" // 币种
//   StartTime string // 开始时间
//   EndTime   string // 结束时间
//   Typ       int    binding:"required" // 类型 1=人头奖励、2=代理扶持、3=直属奖励、4=彩票奖励、5=茶水奖励、6=代理工资
//   util.Page
//  }
export function coopHelpOrderPage(data: {
    Currency: string; // 币种
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Typ?: number;
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_help_order_page', data });
}

export function coopHelpOrderPageData(data: {
    Currency: string; // 币种
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Typ?: string;
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_help_record_page', data });
}

export function coopHelpTyp() {
    return uapi({ method: 'POST', url: '/v2/coop_help_typ_get' });
}

// 2、财务-下级流水提成[会员邀请奖励记录]【/v2/coop_activity_user_invitation_rcd_page】，请求参数：
//  coopActivityUserInvitationRcdPageReq struct {
//   Currency  string binding:"required" // 币种
//   StartTime string // 开始时间
//   EndTime   string // 结束时间
//   GameCode  string
//   Typ       int
//   util.Page
//  }

export function coopActivityUserInvitationRcdPage(data: {
    Currency: string; // 币种
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    GameCode?: string;
    Typ?: number;
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_activity_user_invitation_rcd_page', data });
}

export function coopBetRebateList(data: {
    PlatformCode: string;
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    ClassCode?: string;
    SubUid?: number;
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_bet_rebate_list', data });
}
export function coopRebateUserOrderPage(data: {
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    SubUid?: number;
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_rebate_user_order_page', data });
}

export function platClass() {
    return uapi({ method: 'POST', url: '/v2/plat_class' });
}

// 3、财务-代理提成记录【/v2/coop_brokerage_order_page】，请求参数；
// CoopBrokerageOrderPageReq struct {
//   Currency string binding:"required" // 币种
//   util.Page
//  }
export function coopBrokerageOrderPage(data: {
    Currency: string; // 币种
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_brokerage_order_page', data });
}

export function transferRechargeBalance(data: {
    Currency: string; // 币种
    Amount?: number;
}) {
    return uapi({ method: 'POST', url: '/v2/transfer_recharge_balance', data });
}

// 4、财务-活动优惠记录【/v2/coop_user_deposit_page】，请求参数：
// coopUserDepositPageReq struct {
//   Currency          string binding:"required" // 币种
//   RewardActivityTyp int
//   Uid               int64  // 用户id
//   UserAccount       string // 用户账号
//   StartTime         string // 开始时间
//   EndTime           string // 结束时间
//   util.Page
//  }

export function coopUserDepositPage(data: {
    Currency: string; // 币种
    Typ?: number; //int
    Uid?: number; // 用户id
    UserAccount?: string; // 用户账号
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    OrderNo?: string;
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_user_activity_order_page', data });
}

// 5、财务-会员报表记录【/v2/coop_rpt_user_page】，请求参数：
// CoopRptUserPageReq struct {
//   Currency  string binding:"required" // 币种
//   Typ       int    // 0=全部；1=直属；2=团队
//   StartTime string // 注册开始时间
//   EndTime   string // 注册结束时间
//   util.Page
//  }
export function coopRptUserPage(data: {
    Currency: string; // 币种
    Typ?: number; //int  0=全部；1=直属；2=团队
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_rpt_user_page', data });
}

export function coopSubRptUserPage(data: {
    Currency: string; // 币种
    Typ?: number; //int  0=全部；1=直属；2=团队
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/coop_sub_user_rpt_page', data });
}

export function userTransferSubBalancePage(data: {
    Currency: string; // 币种
    Typ?: number; //int  0=全部；1=直属；2=团队
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Uid?: number; //
    Page: { Idx: number; Size: number };
}) {
    return uapi({ method: 'POST', url: '/v2/user_transfer_sub_balance_page', data });
}

export function transferSubBalance(data: {
    Currency: string; // 币种
    Amount?: number;
    UserAccount?: string;
}) {
    return uapi({ method: 'POST', url: '/v2/transfer_sub_balance_new', data });
}

export function coopSupportInfo() {
    return uapi({ method: 'POST', url: '/v2/coop_support_info' }).then((res) => res.data as ReqData<{}>);
}
/** 邀请好友/活动入口配置 */
export interface IActivityEntryCfg {
    InviteType?: number;
    InviteContent?: string;
    /** 前台首页浮标是否显示 */
    IsShowHome?: boolean;
    /** 前台首页浮标图片 */
    HomeImage?: string;
}
export function activityEntryCfg() {
    return uapi({ method: 'POST', url: '/v2/activity_entry_cfg' }).then((res) => res.data as IActivityEntryCfg);
}

export function coopSupportUserList(data) {
    return uapi({ method: 'POST', url: '/v2/coop_support_sub_user_list', data }).then((res) => res.data as ReqData<{}>);
}

export function coopSupportSendUserList(data) {
    return uapi({ method: 'POST', url: '/v2/coop_support_send_record', data }).then((res) => res.data as ReqData<{}>);
}

export function coopSupportSend(data) {
    return uapi({ method: 'POST', url: '/v2/coop_support_send', data });
}

