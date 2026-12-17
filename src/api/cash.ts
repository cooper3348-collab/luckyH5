import { uapi as request, upay } from './axios';

// 充值通道配置列表
export function getPayChannelList(CurrencyCode: string, Device?: '1' | '2' | '3') {
    return request({
        url: '/v1/pay_channel_list',
        method: 'POST',
        data: {
            CurrencyCode,
            Device: Device ? +Device : undefined
        }
    });
}

// 获取提现通道配置列表
export function getWithdrawChannelList(data: IWithdrawChanelParams) {
    return request({
        url: '/v1/withdraw_channel_list',
        method: 'POST',
        data
    });
}

/**
 * 支付管理-收款账户
 * @param "ChannelClass": 2，2是线下的
 * @returns
 */
export function getPayAccountList(data: IPayChanelParams) {
    return request({
        url: '/v1/pay_account_list',
        method: 'POST',
        data
    });
}

// 用户充值 /v1/deposit
export function deposit(data: IDepositParams) {
    return request({
        url: '/v1/deposit',
        method: 'POST',
        data
    });
}

// 上传充值凭证 /v1/update_deposit_proof
export function updateDepositProof(data: IUploadProofParams) {
    return request({
        url: '/v1/update_deposit_proof',
        method: 'POST',
        data
    });
}

// 获取第三方充值通道列表
export function getRechargeChannelList(data: IThirdChanelParams) {
    return request({
        url: '/v1/third_deposit_channel_list',
        method: 'POST',
        data
    });
}

// 第三方充值代收
export function thirdPlatformDeposit(data: {
    Amount: string;
    PlatChannelCode: string;
    PlatCode: string; // 平台编码
    ChannelCode: string; // 平台编码
}) {
    return upay({
        url: '/v1/third_platform_deposit',
        method: 'POST',
        data
    });
}

// 提现
export function withdraw(data: IWithdrawParams) {
    return request({
        url: '/v1/withdraw',
        method: 'POST',
        data
    });
}

export function tgAccountPage(data: {
    StartTime: string; // 开始时间
    EndTime: string; // 结束时间
    Page: { Idx: number; Size: number };
    Currency: string; // 币种
    PlatCode?: string; // 三方平台编码
    IncomeFlag?: 1 | 0 | -1; // -1=全部；0=转出；1=转入
}) {
    return request({
        url: '/v2/game_account_change/page',
        method: 'POST',
        data
    });
}

// 获取第三方提现通道列表
export function getCashOutChannelList(data: { ChannelTyp?: number; ChannelCode?: string; CurrencyCode: string; Device: string }) {
    return request({
        url: '/v1/third_withdraw_channel_list',
        method: 'POST',
        data
    });
}

export function checkWithdraw(data: any) {
    return request({
        url: '/v2/check_withdraw_adress',
        method: 'POST',
        data
    });
}

// 获取提现银行卡列表
export function getBankCardList(CardTyp?: number, Currency?: string) {
    return request({
        url: '/v1/withdraw_bank_card_list',
        method: 'POST',
        data: { CardTyp, Currency }
    });
}

// 添加银行卡
export function addBankCard(data: IAddBankCardParams) {
    return request({
        url: '/v1/add_withdraw_bank_card',
        method: 'POST',
        data
    });
}

// 编辑银行卡
export function editBankCard(data: IEditBankCardParams) {
    return request({
        url: '/v1/withdraw_bank_card_edit',
        method: 'POST',
        data
    });
}

// 删除银行卡
export function delBankCard(data: IDelBankCardParams) {
    return request({
        url: '/v1/withdraw_bank_card_del',
        method: 'POST',
        data
    });
}

// 获取提现地址列表
export function getWithdrawAddressList() {
    return request({
        url: '/v1/withdraw_address_list',
        method: 'POST'
    });
}

// 添加提现地址
export function addWithdrawAddress(data: IWithdrawAddressParams) {
    return request({
        url: '/v1/withdraw_address_add',
        method: 'POST',
        data
    });
}

// 数字钱包地址
export function getWithdrawDigitList(PlatformCode?: string) {
    return request({
        url: '/v1/withdraw_digit_list',
        method: 'POST',
        data: { PlatformCode }
    });
}

// 添加数字钱包地址
export function addWithdrawDigit(data: IWithdrawDigitParams) {
    return request({
        url: '/v1/withdraw_digit_add',
        method: 'POST',
        data
    });
}

// 编辑提现地址
export function editWithdrawAddress(data: IWithdrawAddressEditParams) {
    return request({
        url: '/v1/withdraw_address_edit',
        method: 'POST',
        data
    });
}

// 删除提现地址
export function delWithdrawAddress(data: IDelParams) {
    return request({
        url: '/v1/withdraw_address_del',
        method: 'POST',
        data
    });
}

// 删除数字货币地址
export function delWithdrawDigit(data: IDelParams) {
    return request({
        url: '/v1/withdraw_digit_del',
        method: 'POST',
        data
    });
}

// 获取银行列表
export function getBankList() {
    return request({
        url: '/v1/sys_bank_list',
        method: 'POST'
    }).then((x) => x as ReqPageData1<any>);
}

// 获取货币类型列表
export function getCurrencyList(data: ICurrencyParams) {
    return request({
        url: '/v1/currency_list',
        method: 'POST',
        data
    }).then((x) => x as ReqPageData1<OCurrencyParams>);
}

// 验证提现密码
export function checkWithdrawPassword(data: { WithdrawPass: string }) {
    return request({
        url: '/v1/check_withdraw_password',
        method: 'POST',
        data
    });
}

// 账变明细- 交易明细
export function getAccountChangeList(data: IAccountChangeParams) {
    return request({
        url: '/v1/account_change_list',
        method: 'POST',
        data
    });
}

// 充值记录列表
export function getDepositList(data: IWithdrawListParams) {
    return request({
        url: '/v1/deposit_list',
        method: 'POST',
        data
    });
}

// 
export function getRepairPage(data: IWithdrawListParams) {
    return request({
        url: '/v2/user_deposit_repair_page',
        method: 'POST',
        data: { Page: data }
    });
}

export function getRepairOrderPage(data: IWithdrawListParams) {
    return request({
        url: '/v2/user_deposit_repair_order_page',
        method: 'POST',
        data: { Page: data }
    });
}
export function user_deposit_cfg() {
    return request({
        url: '/v2/user_deposit_cfg',
        method: 'POST',

    });
}
export function addRepairOrder(data: {
    UserDepositId: number;
    Image: string;
}) {
    return request({
        url: '/v2/user_deposit_repair_order_add',
        method: 'POST',
        data
    });
}



// 获取提现记录列表
export function getWithdrawList(data: IWithdrawListParams) {
    return request({
        url: '/v1/withdraw_list',
        method: 'POST',
        data
    });
}

// /v1/user_account_change_page
export function getAccountChangePage(data: IWithdrawListParams) {
    return request({
        url: '/v1/user_account_change_page',
        method: 'POST',
        data
    });
}

// 获取单个货币类型的配置
export function getCurrencyDetail(data: {
    Code: string;
    Lang: string; // 币种名称语言
}) {
    return request({
        url: '/v1/currency_detail',
        method: 'POST',
        data
    });
}

// 积分兑换
export function exchangeScore(data: { ExchangeAmount: number }) {
    return request({
        url: '/v1/exchange_score',
        method: 'POST',
        data
    });
}

// 汇率
export function currencyRate() {
    return request({
        url: '/v2/currency_rate/list',
        method: 'POST',
    }).then((res) => res.data as ReqData<{}>);;
}

export interface ICurrencyData {
    ChainName: string; // 公链名称
    Code: string; // 币种编码
    Id: number; // 0;
    Image: string;
    Name: string;
    Precision: number; // 0; // 精度
    QuickAmount: string; // 快捷金额
    ScoreRatio: string; // 兑换比例
}

export interface IWithdrawListParams {
    EndTime?: string;
    Idx: number; // 0;
    Size: number; // 0;
    StartTime?: string;
    /**
     *  充值状态 1.处理中 2.待三方付款 3.三方付款失败 4.拒绝 5.成功
     * 提现状态 1.待出款 2.待三方付款 3.三方付款失败 4.拒绝 5.成功
     */
    State: number;
    Typ?: number; // 0;提现类型（1.三方 2.线下转账 3.后台提现 4.违规扣除 5.不计算报表 6. 内部提现
}

export interface IAccountChangeParams {
    Category?: number; // 0;
    ChangeType?: number; //  0;
    ChangeTypes?: number[]; //  0;
    EndTime?: string;
    Idx: number; // 0;
    Size: number; // 0;
    StartTime?: string;
}

export interface IWithdrawParams {
    Address?: string; // 0; 提现地址
    AddressId?: number; // 0; 提现地址ID（类型为卡片是卡片ID，虚拟币为虚拟币ID）
    Amount: string; // 0; 提现金额
    ChannelId: number; //  0; 提现通道ID
    Currency: string; // 币种编码
    WithdrawPassword: string; // "123456"; 提现密码
}

export interface IPayChannelData {
    CurrencyCode: string; // 货币类型
    CurrencyName: string;
    ChannelClass: number; // 1;
    ChannelCode: string; //"lieke";/v1/pay_channel_list接口返回的ChannelCode
    DmFactor: string; // null;
    SubtitleText: string; // null;
    Id: number; // 8;
    IsRecommend: boolean; // 8;
    Image: string; //"/v1/download/12fb56eaaea54ced79896f80e245c3b6.png";
    MaxLimit: string; //"1000";
    MinLimit: string; //"1";
    Name: string; //"人民币";
    QuickAmount: string; //"10,20,30";
    Remark: string; //"";
    ShowName: string; //"";
    Reward: {
        Max: string;
        Min: string;
        Name: string;
        Typ: number;
    }[];
}

export interface IWithdrawChannelData {
    CurrencyCode: string; // 货币类型
    ChannelTyp: number;
    ChannelClass: number; // 1;
    ChannelCode: string; //"lieke";/v1/pay_channel_list接口返回的ChannelCode
    DmFactor: string; // null;
    SubtitleText: string; // null;
    Fee: string;
    FeePrompt: string;
    Id: number; // 8;
    Image: string; //"/v1/download/12fb56eaaea54ced79896f80e245c3b6.png";
    MaxLimit: string; //"1000";
    MinLimit: string; //"1";
    Name: string; //"人民币";
    QuickAmount: string; //"10,20,30";
    Remark: string; //"";
    ShowName: string; //"";
}

export interface IThirdChanelParams {
    ChannelCode: string; // 0;
    CurrencyCode: string; // "货币类型",
    // Device: string; //
    Device: string; //操作系统 支持终端 pc or mobi
}

export interface IWithdrawChanelParams {
    // 货币类型
    CurrencyCode: string;
    // 通道类型(1.银行卡 2.支付宝 3.微信 4.网银 5.巴西PIX 6.数字货币 100.BTC 101.ETH 102.以太坊USDT 103.波场USDT 104.币安USDT)
    ChannelTyp: number;
    Device: number; //操作系统 1.Android 2.IOS 3.PC
}

export interface IPayChanelParams {
    PayChannelCode: string;
    PayChannelId: number;
    Idx: number;
    Size: number;
}

export interface IPayAccountData {
    Account: string;
    AccountTyp: string | number; // 1银行卡 2 虚拟币
    CurrencyCode: string;
    CurrencyName: string;
    QuickAmount: string;
    Name: string;
    SubtitleText: string;
    DailyLimit: string;
    Id: number; // 0;
    AmountType: number; // 0;
    MaxLimit: string;
    MinLimit: string;
    OrgName: string;
    PayChannelClass: number; // 0;
    PayChannelCode: string;
    PayChannelId: number; // 0;
    ReceiverName: string;
    ShowName: string;
    ChainName: string;
    TodayUsedLimit: string;
    PlatChannelCode?: string;
    PlatCode: string;
    ChannelCode: string;
    Qrcode?: string;
    Remark?: string;
}

export interface IDepositParams {
    Amount: string;
    ChannelClass: number; // 0;
    PayAccountId: number; // 0;
    ThirdPayChannelId: number; // 0;
}

export interface IUploadProofParams {
    OrderNo?: string;
    Proof: string;
}

export interface IAddBankCardParams {
    BankName: string; // 银行名称
    CardNumber: string; // 银行卡号
    CardTyp: number; //  0;卡类型(预留 目前使用类型:1.银行卡)
    City: string; // 城市
    Currency: string; // 货币编码
    Outlets: string; // 分支机构
    RealName: string; // 姓名
}

export interface IEditBankCardParams {
    BankName: string; // 银行名称
    CardNumber: string; // 银行卡号
    City: string; // 城市
    Currency: string; // 货币编码
    Id: number;
    Outlets: string; // 分支机构
    RealName: string; // 姓名
}

export interface IDelBankCardParams {
    Id: number;
    WithdrawPass: string; // 提现密码
}

export interface IBankListData {
    BankName: string;
    CardNumber: string;
    Remark: string;
    CardTyp: number; // 0;卡类型(预留 目前使用类型:1.银行卡)
    City: string;
    Currency: string;
    Id: number; // 0;
    Address?: string;
    Outlets: string;
    RealName: string;
    text: string;
}

export interface ICurrencyData {
    ChainName: string; // 公链名称
    Code: string; // 币种编码
    Id: number; // 0;
    Image: string; // 图标
    Name: string; // 名称
    Precision: number; // 0;精度
    QuickAmount: string; // 快捷金额 投注界面金额输入快捷按键值，多值数组以,分隔
    ScoreRatio: string; // 积分兑换比例
}

export interface IWithdrawAddressParams {
    Address: string; // 地址
    Currency: string; // 货币编码
    Network: string; // 网路
    RealName: string;
}

export interface IWithdrawDigitParams {
    Address: string; // 地址
    Alias?: string;
    Currency: string;
    PlatformCode: string;
}

export interface IWithdrawAddressEditParams {
    Address: string; // 地址
    Currency: string; // 货币编码
    Network: string; // 网路
    Alias: string; // 别名
    Id: number; // 0;
    CurrencyName?: string;
    PlatformName?: string;
    PlatformCode?: string;
}

export interface IDelParams {
    Id: number;
    WithdrawPass?: string; // 不知道要不要
}
