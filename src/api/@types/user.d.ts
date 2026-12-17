interface OWithdrawAccountCfg {
    Id: number;
    MctId: number;
    CreatedAt: string;
    UpdatedAt?: any;
    Name: string;
    Typ: number;
    LangJson: string;
    Status: boolean;
}

interface OLogin {
    UID: number; // 用户ID
    Account: string; // 账号
    Token: string; // token
    RefreshToken: string; // 刷新token
}

interface IBannerData {
    Id: number;
    Name: string; //	"娱乐城首页轮播图1"
    Typ: number; //	2
    Position: number; //	1\
    PcImage: string;
    Image: string; //	"/v1/download/109a39ed80354afa88bb962bb1547bdc.png"
    Url: string; //		"http://www.baidu.com"
}

interface OUserInfo {
    Id: number;
    Account: string;
    Area: string;
    Phone: string;
    Email: string;
    Name: string;
    Head: string;
    Gender: number;
    NickName: string;
    Birthday: string;
    LastLoginTime: string;
    LastLoginIp: string;
    Level: Level;
    TopAccount: string;
    HigherAccount: string;
    LevelId: number;
    TotalTopUp: number;
    TotalWithdraw: number;
    RechargeCnt: number;
    Currency: string;
    Unit: string;
    RegisterDoamin: string;
    CreatedAt: string;
    LastLoginIp: string;
    SpreadCode: string;
    Lang: string;
    HigherUser: string;
    FirstRchgAmount: string;
    CodeType: number;
    DevOs: number;
    LastRechargeAt: string;
    LastActivityTime: string;
    LastRechargeDayAmount?: any;
    Typ: number;
    MctId: number;
    FbId: string;
    Score: string;
    OddsLevel: number;
    TimeZone: string;
    IsAgent: boolean;
    IsDeviceLock: boolean;
    IsCoopAgent: boolean;
    AgentSpreadCode: string;
    TotalBet: number;
    Rebate: string;
    ConsoleSwitch: boolean;
}

interface Level {
    Id: number;
    Name: string;
    Level: number;
    DepositAmount: number;
    BetAmount: number;
    DailyWithdrawTimes: number;
    UnlockTimes: number;
    ChatLock: boolean;
    UplevelReward: number;
    BirthdayReward: number;
    ShareReward: number;
    Remark: string;
    MctId: number;
    CreatedAt: string;
    UpdatedAt: string;
    CashRchgCnt: number;
}

interface OWalletList {
    Id: number;
    DepositAmount: string;
    DepositTimes: number;
    WithdrawAmount: string;
    WithdrawTimes: number;
    OfferAmount: string;
    ExchangeAmount: string;
    RewardAmount: string;
    Dmc: string;
    Kickback1: string;
    Kickback2: string;
    Name: string;
    Code: string;
    Image: string;
    Balance: string;
    IsDefault: boolean;
    ChainTyp: number;
}

interface OotherGames {
    Id: number;
    Icon: string;
    GameCode: string;
    GameName: string;
    PlatformCode: string;
    GameClass: number;
    ParentCode: string;
    Fav?: boolean;
}

interface IActivityListParams {
    Currency: string; // "钱包货币类型";
    Lang: string;
    Idx: number; // 0,
    Size: number; // 0
    ActivityClass: number; // 0
}

interface IActivityListType {
    ShowName: string;
    Id: number;
}

interface IActivityListData {
    Coupons?: IActivityCouponData[];
    Description: string;
    ActivityDesc: string;
    ApplyButton: boolean;
    AppliedButton: boolean;
    IsHideButton: boolean;
    EndAt: string;
    Id: number;
    RefId: number;
    Image: string;
    ShowName: string;
    StartAt: string;
    Typ: number;
    ActivityDescIsImg: Boolean;
    aTyp: number;
    IsShowTime: boolean;
    IsShowName: boolean;
}
