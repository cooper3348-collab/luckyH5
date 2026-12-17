interface OLotteryTyp {
    TypCode: string;
    Name: string;
    Image: string;
}

interface OLotteryMaintain {
    TypCode: string;
    LotteryCode: string;
    Text: string;
}

interface OLotteryList {
    Code: string;
    ImGroupCode: string[];
    LiveMul: string[];
    Image: string;
    Name: string;
    IsPopular: boolean;
    TypCode: string;
    MaxBonus: number;
    CountDown: number;
    PeriodNo: string;
    endTime?: number;
}

interface OLotteryBetListData {
    Total: number;
    Rows: OLotteryBetList[];
    TotalOrder: { BetAmount: string; SettleAmount: string; ProfitAmount: string; Total: number; };
}

interface OLotteryBetList {
    OrderId: string;
    PeriodNum: string;
    TypCode: string;
    LotteryCode: string;
    LotteryCodeName: string;
    PlayTyp: string;
    PlayTypName: string;
    PlaySubTyp: string;
    PlaySubTypName: string;
    BetsTr?: string[];
    PlayCode: string;
    PlayCodeName: string;
    BetContent: string;
    Odd?: string;
    Amount: string;
    Currency: string;
    OpenAt?: string;
    State: number;
    SettleAmount?: string;
    WinFail?: string;
    SettleAt?: any;
    CreatedAt: string;
    BetDetail: string[];
    BetInfo: string[][];
    Bets?: string[];
    Comb?: string[][];
    BetAmount?: string;
    OrderNum?: number;
    Id: number;
    Ids: number[];
}

interface OLotteryTypData extends OLotteryTyp {
    childs?: Array<OLotteryList>;
    noChild?: true;
    historys?: Array<OLotteryPeriod>;
}

interface ILotteryBetAdd {
    Currency: string;
    LiveMul: number;
    LotteryCode: string;
    List: {
        PlayCode: string;
        Amount: string;
        LotteryCode: string;
        Odd: string;
        Bets: string[];
    }[];
}

interface ILotteryBetCancelAdd {
    LotteryCode: string;
    PeriodNo: string;
    LiveMul: number;
}

interface ILotteryPlain {
    LotteryCode: string;
    LotteryName: string;
    PlayTyp: string;
    TypCode: string;
    PlaySubTyp: string;
    Name: string;
    Records: {
        IsHit: boolean;
        HitState: number;
        Nums: string;
        PeriodNo: string;
        Tr: { string: string };
    }[];
}

interface ILotteryVerify {
    LotteryCode: string;
    PlayCodes: string[];
}

interface OLotteryVerify {
    CanBet: boolean;
}

interface OLotteryBetAdd {
    SuccessList: OLotteryBetAddSuccessList[];
    FailList?: any;
    FailReason?: any;
    Currency: string;
    BetAmount: string;
    TotalAmount: string;
    Balance: string;
}

interface OLotteryBetAddSuccessList {
    PeriodNo: string;
    PlayTypName: string;
    PlaySubTypName: string;
    PlayName: string[];
    BetNum: number;
    Amount: string;
}

interface ILotteryBetList<T = 1 | 2 | 3> {
    EndAt?: string; // 结束时间
    LotteryCode: string; // 彩种编码
    Page: {
        Idx: number; // 页面
        Size: number; // 页面数量
    };
    StartAt?: string; // 开始时间
    State: T; // 1-未结算，2-已结算，3-已取消
}

interface ILotteryBetAddTrace {
    List: {
        PlayCode: string;
        Amount: string;
        Bets: string[];
    }[];
    LotteryCode: string;
    Currency: string;
    StartPeriod: string;
    TracePeriodNum: number;
    FirstMul: number;
    Interval: number;
    Mul: number;
    LiveMul: number;
    TraceStopMethod: number;
}

interface OLotteryBetAddTrace {
}

interface LotteryPage {
    Idx: number; // 页面
    Size: number; // 页面数量
}

interface ILotterBetState {
    LotteryCode: string;
    PlayCode: string;
    LiveMul?: string;
}

interface OLotteryListOdd {
    PlayType: string;
    Image: string;
    Name: string;
    Odd: string;
    MaxOdd: string;
    OOdd: string;
    PalySubType: OLotteryPalySubType[];
}

interface OLotteryPalySubType {
    SubType: string;
    Image: string;
    MaxOdd: string;
    OOdd: string;
    Odd: string;
    Odds: string[];
    Name: string | number; //number 是本地需要
    PlayCodeOdd: OLotteryPlayCodeOdd[];
}

interface ILotteryPeriod {
    LotteryCode?: string; //彩总
    Page?: LotteryPage;
    TypeCode: string;
}

interface OLotteryPeriod {
    EndAt: string;
    Id: number;
    LotteryCode: string;
    LotteryDay: string;
    LotteryName: string;
    OpenAt: string;
    PeriodNo: string;
    TranAddr: string;
    Result: any[];
    BS: (1 | 2)[];
    StartAt: string;
    TypCode: string;
    Name?: string;
    Hot?: boolean;
    showPopover?: boolean;
    Child?: OLotteryList;
}

interface OLotteryPlayCodeOdd {
    PlayCode: string;
    Name: string | number; //number 是本地需要
    Remark: string;
    Odd: number;
    OOdd: number;
    MaxOdd: number;
    BetNum: number;
    Image: string;
}

interface OLotteryBetState {
    LotteryName: string;
    LastPeriod: string;
    LastOpenAt: string;
    LastNum: string[];
    Period: string;
    CountDown: number;
    OpenTime: number;
    CloseDuration: number;
    Stage: number;
    Extra?: string;
    ServerTime?: number; // 当前服务端时间戳（秒）
    RestStart?: string; // 休盘开始时间（HH:mm:ss）
    RestEnd?: string; // 休盘结束时间（HH:mm:ss）
}

interface ILotteryTrace {
    LotteryCode: string;
    Num: number;
}

type LotteryTabHistoryStr = 'number' | 'size' | 'oddeven' | 'zodiac' | 'pk' | 'animal';

interface IRuleData {
    PlayTyp?: string;
    TypCode: string;
    LotteryCode?: string;
    Currency?: string;
}

interface ORuleData {
    PlayTyp: string;
    PlayCode: string;
    Code: string;
    TypName: string;
    Lowest: string;
    Highest: string;
    CanTrace: boolean;
    QuickAmounts: string;
    BetPlan: string;
    Intro: string;
}

interface OPlayLimitData {
    MaxBetNum: number;
    PlayCodes: string[];
}

interface IRuleDataItem {
    BetPlan: string; // "";
    CanTrace: boolean;
    Highest: string; // "2000";
    Intro: string; // "至少选1个号码";
    Lowest: string; // "50";
    PlayTyp: string; // "SSC_BS";
    QuickAmounts: string; // "50,100,500,1000,2000";
    TypName: string; // "两面";
}

interface ILotteryFollowList {
}

interface OLotteryTraceList {
    Total: number;
    Rows: [];
    TotalOrder: { BetAmount: string; SettleAmount: string; ProfitAmount: string };
}

interface OLotteryTraceCalc {
    TypCode: string;
    LotteryName: string;
    PeriodNo: string;
    StartPeriod: string;
    EndPeriod: string;
    TotalAmount: string;
    Currency: string;
    Details: {
        PlayTypName: string;
        PlaySubTypName: string;
        PlayName: string[];
        Data: { PeriodNo: string; TimeNum: string; Amount: string }[];
        Amount: string;
        FailReason: string;
    }[];
}

interface UserRptInfo {
    ActiveNum: number;
    TeamNum: number;
    NewUserNum: number;
    BetAmount: string;
    WinAmount: string;
    RechargeAmount: string;
    WithdrawAmount: string;
    RebateAmount: string;
    ProfitAmount: string;
    TeamBalance: string;
}
