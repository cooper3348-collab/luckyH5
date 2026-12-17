import { t } from '@/i18n';
import { uapi as request, imfile as imfileapi, tgame } from './axios';

let lastGetWalletListAt = 0;
let lastGetWalletListPromise: Promise<ReqData<OWalletList[]>> | null = null;

// 登录

export async function login(data: LoginRequestBody) {
    return (await request({
        url: '/v1/login',
        method: 'POST',
        data
    })) as ReqData<OLogin>;
}

export function forgotPasswordStart(data: ForgotPasswordStartRequestBody) {
    return request({
        url: '/v1/forgot_password/start',
        method: 'POST',
        data
    }).then((res) => res as ReqData<IForgotPasswordStartData>);
}

export function forgotPasswordVerifySms(data: ForgotPasswordVerifySmsRequestBody) {
    return request({
        url: '/v1/forgot_password/verify_sms',
        method: 'POST',
        data
    }).then((res) => res as ReqData<IForgotPasswordVerifySmsData>);
}

export function forgotPasswordReset(data: ForgotPasswordResetRequestBody) {
    return request({
        url: '/v1/forgot_password/reset',
        method: 'POST',
        data
    }).then((res) => res as ReqData<Record<string, never>>);
}

export async function loginValid(data) {
    return await request({
        url: '/v1/login_valid',
        method: 'POST',
        data
    })
}

// 获取手机号前缀
export async function countryPhoneCode() {
    return await request({
        url: '/v1/country_phone_code/list',
        method: 'GET'
    });
}

export function captcha() {
    return request({
        url: '/v1/captcha',
        method: 'POST'
    });
}

export function dict(Code: string) {
    return request({
        url: '/v1/dict_list',
        method: 'POST',
        data: { Code }
    });
}

export function userInfoReview(data) {
    return request({
        url: '/v1/user_info_review/info',
        method: 'POST',
        data
    });
}

export function marqueeList(data) {
    return request({
        url: '/v2/marquee_list',
        method: 'POST',
        data
    });
}

// 获取FB平台Token
export function getFbCfb(data: FbRequestBody) {
    return request({
        url: '/v1/get_fb_cfg',
        method: 'POST',
        data
    });
}

// 获取用户信息
export async function getUserInfo() {
    const x = await request({
        url: '/v1/get_user_info',
        method: 'POST'
    });
    return x as ReqData<OUserInfo>;
}

export function refreshToken(data: { RefreshToken: string; Token: string }) {
    return request({
        url: '/v1/refresh',
        method: 'POST',
        header: { token: data.Token },
        data
    }).then((x) => {
        return x as ReqData<{
            RefreshToken: string;
            Token: string;
        }>;
    });
}

// 设置会员信息
export function setUserInfo(data: any) {
    return request({
        url: '/v1/set_user_info',
        method: 'POST',
        data
    });
}

// 获取用户等级配置列表
export function getUserLevelList() {
    return request({
        url: '/v1/user_level_config_list',
        method: 'POST'
    });
}

// 注册
export function register(data: RegisterRequestBody) {
    return request({
        url: '/v1/register',
        method: 'POST',
        data
    });
}

// 获取钱包列表
export function getWalletList() {
    const now = Date.now();
    if (lastGetWalletListPromise && now - lastGetWalletListAt < 1000) {
        return lastGetWalletListPromise;
    }
    lastGetWalletListAt = now;
    lastGetWalletListPromise = request({
        url: '/v1/wallet_list',
        method: 'POST'
    }) as Promise<ReqData<OWalletList[]>>;
    return lastGetWalletListPromise;
}

// 修改主币
export function changeDefaultCurrency(data: { CurrencyCode: string }) {
    return request({
        url: '/v1/change_default_currency',
        method: 'POST',
        data
    });
}

// 收藏赛事列表
export function getFavorList(data: IFavorListParams) {
    return request({
        url: '/v1/match_favor_list',
        method: 'POST',
        data
    });
}

// 收藏赛事;
export function favorMatch(data: IFavorMatchParams) {
    return request({
        url: '/v1/favor_match',
        method: 'POST',
        data
    });
}

// // 取消收藏赛事
export function delFavorMatch(data: object) {
    return request({
        url: '/v1/match_favor_del',
        method: 'POST',
        data
    });
}

// 轮播图
export function getAdConfig(data: {
    Position: number; // 位置 1.娱乐城首页 2.体育首页 3.彩票首页 4.赞助首页
    Typ: number; // 类型 1=单图 2=轮播
}) {
    return request({
        url: '/v1/ads_config_list',
        method: 'POST',
        data
    }) as Promise<ReqData<IBannerData[]>>;
}

export interface IBannerData {
    Id: number;
    Name: string; //	"娱乐城首页轮播图1"
    Typ: number; //	2
    Position: number; //	1
    LinkTyp: number;
    Image: string; //	"/v1/download/109a39ed80354afa88bb962bb1547bdc.png"
    Url: string; //		"http://www.baidu.com"
    DetailImage: string; //		"http://www.baidu.com"

}

// 是否有支付密码
export function hasWithdrawPassword() {
    return request({
        url: '/v1/has_withdraw_password',
        method: 'POST'
    });
}

// 设置支付密码
export function setWithdrawPassword(data: any) {
    return request({
        url: '/v2/set_withdraw_password',
        method: 'POST',
        data
    });
}
export function canRecharge() {
    return request({
        url: '/v2/user_deposit_cfg_info',
        method: 'POST',
    }).then((res) => res as ReqData<any>);
}
export function wdList() {
    return request({
        url: '/v2/find_user_wd_list',
        method: 'POST',
    }).then((res) => res as ReqData<any>);
}

export function checkWithdrawPassword(data) {
    return request({
        url: '/v1/check_withdraw_password',
        method: 'POST',
        data
    });
}

export function userDeviceLock(data) {
    return request({
        url: '/v1/user_device_lock',
        method: 'POST',
        data
    });
}
// 修改登录密码
export function changePassword(data: IChangePasswordParams) {
    return request({
        url: '/v1/change_password',
        method: 'POST',
        data
    });
}

// 修改登录账号
export function changeLoginAccount(data: IChangeLoginAccountParams) {
    return request({
        url: '/v2/change_login_account',
        method: 'POST',
        data
    });
}

// 设置支付密码
export function changeWithdrawPassword(data: ISetWithdrawPasswordParams) {
    return request({
        url: '/v1/change_withdraw_password',
        method: 'POST',
        data
    });
}

// 获取用户优惠券列表
export function getCouponList(data: ICouponParams) {
    return request({
        url: '/v1/coupon_list',
        method: 'POST',
        data
    });
}

// 获取公告信息列表
export function getNoticeList(data: INoticeParams) {
    return request({
        url: '/v1/notice_list',
        method: 'POST',
        data
    });
}

// 获取站内信列表
export function getMessageList(data?: { IsAll?: boolean }) {
    return request({
        url: '/v1/message_list',
        method: 'POST',
        data
    });
}

// 读站内信
export function readMessage(data: { MessId: number }) {
    return request({
        url: '/v1/message_read',
        method: 'POST',
        data
    });
}

// 读站内信
export function puzzle() {
    return request({
        url: '/v1/puzzle_captcha',
        method: 'POST',
    });
}

// 登录图文点选验证码
export function clickCaptcha() {
    return request({
        url: '/v1/click_captcha',
        method: 'POST',
    }) as Promise<ReqData<IClickCaptcha>>;
}

export interface IClickCaptcha {
    CaptchaKey: string;
    Image: string; // Base64 Data URL
    PromptImage: string; // Base64 Data URL，按从左到右顺序点选
    Width: number; // 主图原始像素宽
    Height: number;
    ClickCount: number;
}

export interface IClickPoint {
    X: number;
    Y: number;
}

// 获取平台活动列表
export function getActivityList(data: IActivityListParams) {
    return request({
        url: '/v1/activity_platform_list',
        method: 'POST',
        data
    }).then((x) => x as ReqPageData1<IActivityListData>);
}
export function getActivityListV2(data: IActivityListParams) {
    return request({
        url: '/v1/promotion_activity_cfg/page',
        method: 'POST',
        data
    }).then((x) => x as ReqPageData1<IActivityListData>);
}

// 获取平台活动列表类型
export function getActivityTypeList() {
    return request({
        url: '/v2/promotion_activity_class/list',
        method: 'POST',
    }).then((x) => x as ReqData<IActivityListType[]>);
}

// 获取平台活动详情
export function getActivityDetail(data: { Id: number }) {
    return request({
        url: '/v1/activity_platform_detail',
        method: 'POST',
        data
    });
}

// 领取平台活动优惠券
export function receiveActivityCoupons(data: { Id: number }) {
    return request({
        url: '/v1/receive_activity_platform_coupons',
        method: 'POST',
        data
    });
}

export function ApplyAvfAward(data) {
    return request({
        url: '/v1/apply_award',
        method: 'POST',
        data
    });
}
export function ApplyAvfAwardV2(data) {
    return request({
        url: '/v2/apply_award_new',
        method: 'POST',
        data
    });
}



// 获取系统配置
export function getSystemConfig(data: { Code: string }) {
    return request({
        url: '/v1/get_sys_config_string',
        method: 'POST',
        data
    });
}

export function sysConfigList(data: { CodeAs: string[] }) {
    return request({
        url: '/v1/sys_config_list',
        method: 'POST',
        data
    });
}

export function contact() {
    return request({
        url: '/v1/contact',
        method: 'POST',
    });
}

export async function coopgentHome() {
    return (await request({
        url: '/v2/coop_agent_home',
        method: 'POST',
    })) as ReqData<any>;
}

// 绑定手机号
export function changePhone(data: { Phone: string; Area: string }) {
    return request({
        url: '/v1/change_phone',
        method: 'POST',
        data
    });
}

export function getOrderList(data: object) {
    return request({
        url: '/v1/bet_order_list',
        method: 'POST',
        data
    });
}

// 获取聊天室公告
export function getChatNoticeList(data: IChatParams) {
    return request({
        url: '/v1/chat_notice_list',
        method: 'POST',
        data
    });
}

export const ShowPropListCode = [
    { Code: 1, RName: t('账号名') }, //账号名
    { Code: 2, RName: t('密码') }, //密码
    { Code: 3, RName: t('验证码') }, //验证码
    { Code: 4, RName: t('用户的姓名') }, //姓名
    { Code: 5, RName: t('性别') }, //性别
    { Code: 6, RName: t('生日') }, //生日
    { Code: 7, RName: t('聊天昵称') }, //昵称
    { Code: 8, RName: t('邮箱') }, // 邮箱
    { Code: 9, RName: t('推广码') }, //推广码
    { Code: 10, RName: t('币种') } //币种
];

export function getShowPropList() {
    return request({
        url: '/v1/user_property_list',
        method: 'POST'
    }).then((x) => {
        return x as ReqData<OPropList[]>;
    });
}

//
export function getInviteConfigList() {
    return request({
        url: '/v1/invite_config_list',
        method: 'POST'
    });
}

// 获取邀请会员信息
export function getUserInviteInfo(data: { Currency?: string }) {
    return request({
        url: '/v1/get_user_invite_info',
        method: 'POST',
        data
    });
}

// 获取邀请会员列表
export function inviteUserList(data: { Idx: number; Level: number; Size: number }) {
    return request({
        url: '/v1/invite_user_list',
        method: 'POST',
        data
    });
}

// 获取团队会员列表
export function getUserTeam(data: { Currency: string; AgentFlag: number; Page: { Idx: number; Size: number } }) {
    return request({
        url: '/v1/get_user_team',
        method: 'POST',
        data
    });
}

// 获取邀请码列表
export function inviteCodeList() {
    return request({
        url: '/v2/lottery_user_spread_list',
        method: 'POST'
    });
}

// 添加邀请码
export function inviteCodeAdd(data: { DisplayName: string; Typ: number; SubRebate: number }) {
    return request({
        url: '/v2/lottery_user_spread_add',
        method: 'POST',
        data
    });
}

//
// 修改邀请码
export function inviteCodeEdit(data: { DisplayName: string; Id: number; SubRebate: number }) {
    return request({
        url: '/v2/lottery_user_spread_edit',
        method: 'POST',
        data
    });
}

//
export function meAbout() {
    return request({
        url: '/v1/about',
        method: 'POST'
    });
}

// 申请代理
export function applyAgent(data: { Email: string; RealName: string }) {
    return request({
        url: '/v1/apply_agent',
        method: 'POST',
        data
    });
}

// 获取余额宝余额
export function getYbBalance(data: { Currency: string }) {
    return request({
        url: '/v1/yb_balance',
        method: 'POST',
        data
    });
}

// 余额宝流水
export function getYbFlow(data: any) {
    return request({
        url: '/v1/yb_flow',
        method: 'POST',
        data
    });
}

// 转入余额宝
export function tranInYb(data: { Amount: string; Currency: string }) {
    return request({
        url: '/v1/tran_in_yb',
        method: 'POST',
        data
    });
}

// 转出余额宝
export function tranOutYb(data: { Amount: string; Currency: string }) {
    return request({
        url: '/v1/tran_out_yb',
        method: 'POST',
        data
    });
}

export function withdrawAccountCfg() {
    return request({
        url: '/v2/user_withdraw_account_cfg_list',
        method: 'POST'
    }).then((x) => x as ReqData<OWithdrawAccountCfg[]>);
}


//系统配置语言表
export function MctLang() {
    return request({
        url: '/v1/mct_lang',
        method: 'POST'
    }).then((res) => res as ReqData<{ Code: string; Name: string }[]>);
}

// 余额宝利息转出
export function interestTranOut(data: any) {
    return request({
        url: '/v1/interest_tran_out_yb',
        method: 'POST',
        data
    });
}

// 收藏图片列表
export function getExpressionList() {
    return imfileapi({
        url: '/v2/expression_list',
        method: 'POST'
    });
}

// 删除图片
export function expressionDel(url: string) {
    return imfileapi({
        url: `/v2/expression_del${url}`,
        method: 'POST'
    });
}

export async function invitationRcdTotal() {
    const res = await request({
        url: `/v2/activity_user_invitation_rcd_total`,
        method: 'POST'
    });
    return res.data as ReqData<{ Commission1: string; Commission2: string }>;
}

export async function invitationRcdPage(data: {
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Currency: string; // `binding:"required"` // 币种
    LowerUserAccount?: string; // 下级会员
    LowerLevel?: number; //  一二级；1或2
    Page: { Idx: number; Size: number };
}) {
    return (await request({
        url: `/v2/activity_user_invitation_rcd_page`,
        method: 'POST',
        data
    })) as ReqPageData<OInvitationRcdPage>;
}

export async function getUserRptInfo(data: {
    StartTime?: string; // 开始时间
    EndTime?: string; // 结束时间
    Currency: string; // `binding:"required"` // 币种
}) {
    return (await request({
        url: `/v1/get_user_rpt_info`,
        method: 'POST',
        data
    })) as {
        data: ReqPageData<UserRptInfo>;
    };
}

export async function currencyPage(Page: { Idx: number; Size: number }) {
    return (await request({
        url: `/v2/currency/page`,
        method: 'POST',
        data: { Page }
    })) as {
        data: ReqPageData<OCurrencPage>;
    };
}

export function addSubUser(data: AddSubUserRequest) {
    return request({
        url: '/v1/add_sub_user',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}[]>);
}

export function VisitAdd(data: any) {
    return request({
        url: '/v1/visit_add',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}>);
}

// FB维护状态
export function fbState() {
    return request({
        url: '/v1/game_maintain_cfg_fb',
        method: 'POST'
    }).then((res) => res.data as string);
}

// 获取客服列表
export function customerList(data) {
    return request({
        url: '/v1/customer_list',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}[]>);
}

/**
 * 获取密码规则
 */
export function pwdCfg(data) {
    return request({
        url: '/v1/user_pwd_cfg_info',
        method: 'POST',
        data: data ? data : { Typ: 1 }
    }).then((res) => res.data as IPwdCfgInfo);
}

// 修改头像
export function changeUserHead(data: { Head: string }) {
    return request({
        url: '/v1/change_user_head',
        method: 'POST',
        data
    });
}

export function systemUserHead() {
    return request({
        url: '/v2/user_head/page',
        method: 'POST',
    });
}

export function imGetLiveGroup(data) {
    return request({
        url: '/v2/im_get_live_group_user_cnt',
        method: 'POST',
        data
    }).then((res) => res as ReqData<{}>);
}

/**
 * 退出登录
 */
export function userQuit() {
    return request({
        url: '/v2/user_quit',
        method: 'GET'
    });
}

export function help(data) {
    return request({
        url: '/v2/faq_help/list',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}>);
    ;
}
export function markRead(data) {
    return request({
        url: '/v1/customer_mark_read',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}>);
}


export function helpInfo(data) {
    return request({
        url: '/v2/faq_help/info',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}>);
    ;
}

export function getHomeTheme(data: any) {
    return request({
        url: '/v1/theme_home_column',
        method: 'POST',
        data
    });
}

export function userLevelConfig(data) {
    return request({
        url: '/v2/user_level_config_statistics',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}>);
}

export function invitePlanCfg() {
    return request({
        url: '/v1/invite_plan_cfg_spread',
        method: 'POST'
    }).then((res) => res.data as ReqData<{}>);
}

export function invitePlanCfgInfo() {
    return request({
        url: '/v1/invite_plan_cfg',
        method: 'POST'
    }).then((res) => res.data as ReqData<{}>);
}

export function invitePlanInfo() {
    return request({
        url: '/v1/invite_plan_info',
        method: 'POST'
    }).then((res) => res.data as ReqData<{}>);
}

export function inviteSubUser(data) {
    return request({
        url: '/v1/invite_plan_sub_user_amount_page',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}>);
}

export function inviteUserReward(data) {
    return request({
        url: '/v2/invite_plan_user_reward_page',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}>);
}

export function inviteSubUserPage(data) {
    return request({
        url: '/v1/invite_plan_sub_user_page',
        method: 'POST',
        data
    }).then((res) => res.data as ReqData<{}>);
}
export function userGiftMoneyOrderList() {
    return request({
        url: '/v2/user_gift_money_order_list',
        method: 'POST'
    }).then((res) => res as ReqData<[]>);
}



export function drawUserGiftMoneyOrderAutomatic(EveryTimeType: number) {
    return request({
        url: '/v2/user_gift_money_show_button',
        method: 'POST',
        data: {
            EveryTimeType
        }
    }).then((res) => res as ReqData<{}>);
}
export function userGiftMneyCfgList() {
    return request({
        url: '/v2/user_gift_money_cfg_list',
        method: 'POST',
    }).then((res) => res as ReqData<{}>);
}
export function pushMess(data) {
    return request({
        url: '/v2/push_mess',
        method: 'POST',
        data
    }).then((res) => res as ReqData<{}>);
}


export function GameQuit() {
    return request({
        url: '/v1/game_quit_cfg',
        method: 'POST',
    }).then((x) => x as ReqData<any>);
}
export function drawUserGiftMoneyOrder(EveryTimeType: number) {
    return request({
        url: '/v2/draw_user_gift_money_order',
        method: 'POST',
        data: {
            EveryTimeType
        }
    }).then((res) => res as ReqData<{}>);
}
export interface IPwdCfgInfo {
    CharNum: number;
    LetterFlag: boolean;
    LcFlag: boolean;
    NumFlag: boolean;
    SpecialLetterFlag: boolean;
    Limit: 2;
}

export interface IActivityDetailData {
    Coupons: IActivityCouponData[];
    Description: string;
    End: string;
    Id: number;
    Image: string;
    LimitTimes: number;
    Name: string;
    Start: string;
    ReceivedTimes: number;
    Typ: number;
}

export interface IActivityCouponData {
    Amount: string;
    BetMinAmount: string;
    Count: number;
    EndTime: string;
    Id: number;
    Issued: number;
    Name: string;
    StartTime: string;
    Total: string;
    Typ: number; // 活动类型 （ 1.投注 2.充值 3.提现）
}

export interface ICouponParams {
    CouponTyp: number; // 类型 1.优惠金 2.抵扣券
    Idx: number; // 0,
    Size: number; // 0
    State: number; // 状态 1.可用 2.已使用 3.过期
}

export interface ICouponData {
    Amount: string;
    CouponName: string;
    CouponTyp: number; // 类型 1.优惠金 2.抵扣券
    EndTime: string;
    Id: number;
    StartTime: string;
    State: number; // 状态 1.可用 2.已使用 3.过期
    UseScene: number;
}

export interface INoticeParams {
    Typ?: number; // 类型 1.VIP介绍 2.优惠 3.平台公告
    Idx: number; // 0,
    Size: number; // 0
    Lang: string; // 语言
    IsPop?: number; // 0 所有 1非弹窗 2弹窗
}

export interface INoticeData {
    Id: number;
    Content: string;
    IsRead: boolean;
    Title: string;
    Typ: number;
    Lang: string; // 语言
    MctId: number;
    Opt: string;
}

export interface IChangePasswordParams {
    NewPass: string;
    OldPass: string;
}

export interface ISetWithdrawPasswordParams {
    OldWithdrawPass: string;
    WithdrawPass: string;
}

export interface IChangeLoginAccountParams {
    LoginAccount: string;
    Password: string;
    ID?: string;
    Answer?: string;
    PuzzleCaptchaKey?: string;
    X?: number;
    Y?: number;
    ClickCaptchaKey?: string;
    ClickPoints?: IClickPoint[];
}

export interface IFavorListParams {
    Idx: number; // 0,
    Size: number; // 0
}

export interface IFavorMatchParams {
    MatchId: number;
    MatchName: string;
}

export interface IFavorListData {
    Id: number; // 4;
    MatchId: number; // 899740;
    MatchName: string; // "万隆 vs. 阿雷马";
}

export interface FbRequestBody {
    /**
     * 客户端平台: PC,H5,mobile
     */
    PlatForm: string;
}

export interface LoginRequestBody {
    Account: string;
    Answer: string;
    DevOs: number;
    ID: string;
    Password: string;
    PuzzleCaptchaKey: string;
    X: number;
    Y: number;
    ClickCaptchaKey?: string;
    ClickPoints?: IClickPoint[];
}

export interface ForgotPasswordStartRequestBody {
    Account: string;
    ID?: string;
    Answer?: string;
    PuzzleCaptchaKey?: string;
    X?: number;
    Y?: number;
    ClickCaptchaKey?: string;
    ClickPoints?: IClickPoint[];
}

export interface ForgotPasswordVerifySmsRequestBody {
    GateToken: string;
    SmsCode: string;
}

export interface ForgotPasswordResetRequestBody {
    CommitToken: string;
    NewPass: string;
    ConfirmPassword: string;
}

export interface IForgotPasswordStartData {
    GateToken: string;
    PhoneMasked: string;
}

export interface IForgotPasswordVerifySmsData {
    CommitToken: string;
}

export interface RegisterRequestBody {
    Account: string;
    Answer: string;
    Code: string;
    ConfirmPassword: string;
    Currency: string;
    DevOs: number;
    DeviceId: string;
    ID: string;
    Lang: string;
    Password: string;
    SpreadCode: string;
    Name?: string;
    PromoId?: number;
}

export interface GetUserInfoRequestBody {
}

export interface IWalletItem {
    Balance: string; // "10000000";
    ChainTyp: number; // number;
    Code: string; // "CNY";
    Id: number; // 818;
    Image: string; // "";
    IsDefault: boolean; // true;
    Name: string; // "8";
    OfferAmount: string; // 优惠金额
    Dmc: string; // 打码量
}

export interface IUserInfo {
    Account: string;
    CodeType: number; // 验证码类型
    Currency: string; // "CNY"; 主币
    DevOs: number; // 1;设备操作系统 1.Android 2.IOS 3.PC
    FbId: string; // "1uq";FB体育ID
    FirstRchgAmount: string; // "0";首次充值金额
    Id: number; //26;
    Lang: string; // "zh_CN";
    LastLoginTime: string; // "2024-04-08 21:38:42";上次登陆时间
    MctId: number; //2;商户ID
    Name: string; // "131288"; 姓名
    RegisterDoamin: string; // "http://localhost:4000"; 注册域名
    SpreadCode: string; // "1036042"; 推广码
    TotalTopUp: string; // "0"; 总充值
    TotalBet: string; // "0"; 总投注
    Rebate: string; // "0"; 会员返水
    TotalWithdraw: string; // "0";总提现
    Typ: number; //1;类型 1.正式 2.测试
    Head: string;
    Gender: number;
    NickName: string;
    Birthday: string;
    Score: number; // 积分
    IsAgent: boolean;
    AgentSpreadCode: string;
    Level: {
        BetAmount: number; // 1200000;
        BirthdayReward: number; // 400;
        ChatLock: boolean; //是否聊天禁言
        CreatedAt: string; // "2024-05-21 15:48:15";
        DailyWithdrawTimes: number; // 0;
        DepositAmount: number; // 200000;
        Id: number; // 208;
        Level: number; // 6;
        MctId: number; // 2;
        Name: string; // "VIP5";
        Remark: string; // "";
        ShareReward: number; // 5;
        UnlockTimes: number; // 0;
        UpdatedAt: string; // "2024-05-21 15:58:15";
        UplevelReward: number; // 388;
    };
}

export interface IUserLevelData {
    BetAmount: string; // 下注流水
    RelegationDepositAmount: string; // 保级充值金额
    RelegationDays: string; // 保级天数
    BetTimes: number; // 投注次数
    BirthdayReward: number; // 生日奖励积分
    ChatLock: boolean; //是否聊天禁言
    DailyWithdrawTimes: number; // 提现次数
    DailyWithdrawAmount: string; // 每日提款额度
    CashRchgCnt: number; // 提现次数
    DepositAmount: string; //充值金额
    Id: number;
    Level: number; // 等级
    Name: string; // 等级名称
    Remark: string; // 备注
    ShareReward: number; // 分享积分
    UplevelReward: number; //升级奖励积分
}

export interface AddSubUserRequest {
    IsAgent: boolean; //是否为代理 是=true;不是=false
    Account: string; // 账号min=4,max=20
    Password: string; // 密码min=4
    Rebate: number; //返水
}
