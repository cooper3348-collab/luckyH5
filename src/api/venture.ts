import { uapi as request } from './axios';

// 获取当前用户的短链申请状态和短链地址
export function getShortLinkApi() {
	return request({
		url: '/v1/get_user_short_link',
		method: 'POST'
	});
}
// 申请短链
export function applyShortLinkApi(data?: any) {
	return request({
		url: '/v1/apply_short_link',
		method: 'POST',
		data
	});
}
export function coopBet(data: any) {
	return request({
		url: '/v2/coop_bet_settle_record_page',
		method: 'POST',
		data
	});
}

// 获取合营申请状态
export function coopApplyStatusApi() {
	return request({
		url: '/v2/coop_apply_status',
		method: 'POST'
	});
}
// 提交申请申请状态
export function coopApplyApi() {
	return request({
		url: '/v2/coop_apply',
		method: 'POST'
	});
}
// 直属开户	新增直属下级
export function coopCCreateDirectSubUser(data: any) {
	return request({
		url: '/v2/coop_create_direct_sub_user',
		method: 'POST',
		data
	});
}

// 返水方案：前台显示配置（新增/编辑方案按钮的功能开关）
export interface ICoopRebatePromoCfg {
	AllowAdd: boolean;
	AllowModify: boolean;
	AllowLook: boolean;
	AllowModifySub: boolean;
	InfiniteMode: number;
}
export function coopRebatePromoCfgApi() {
	return request<ICoopRebatePromoCfg>({
		url: '/v2/coop_rebate_promo_cfg',
		method: 'POST'
	});
}

// 返水方案：单个返水项
export interface IRebateItem {
	Code: string;
	Name: string;
	Value: string;
	Min: string;
	Max: string;
}
// 返水方案：返水分组
export interface IRebateGroup {
	GroupName: string;
	Items: IRebateItem[];
}
// 返水方案：推广方案列表项
export interface ICoopRebatePromoItem {
	Id: number;
	Name: string;
	IsDefault: 0 | 1;
	LongLink: string;
	ShortLink: string;
	/** 0未申请/3可重申→可申请，1审核中，2使用中，4已失效 */
	ShortStatus: number;
	Rebates: IRebateGroup[];
}
export interface ICoopRebatePromoListRsp {
	List: ICoopRebatePromoItem[];
}
// 推广方案列表
export function coopRebatePromoListApi() {
	return request<ICoopRebatePromoListRsp>({
		url: '/v2/coop_rebate_promo_list',
		method: 'POST'
	});
}

// 推广方案简单列表项（供开户等场景选择方案用，字段较少）
export interface ICoopRebatePromoSimpleItem {
	Id: number;
	Name: string;
}
export interface ICoopRebatePromoSimpleListRsp {
	List: ICoopRebatePromoSimpleItem[];
}
// 推广方案简单列表
export function coopRebatePromoSimpleListApi() {
	return request<ICoopRebatePromoSimpleListRsp>({
		url: '/v2/coop_rebate_promo_simple_list',
		method: 'POST'
	});
}

// 新增/编辑推广方案
export interface ICoopRebatePromoSaveReq {
	Id?: number;
	Name: string;
	IsDefault: 0 | 1;
	Rebates: { Code: string; Value: string }[];
}
export function coopRebatePromoSaveApi(data: ICoopRebatePromoSaveReq) {
	return request({
		url: '/v2/coop_rebate_promo_save',
		method: 'POST',
		data
	});
}

// 自身返点：当前用户各游戏类型实际返水比例（Rebate 已是百分比数值字符串，如 "8.000" 表示 8%）
export interface IRebateSimpleItem {
	Name: string;
	Rebate: string;
}
export interface ICoopRebateUserRsp {
	GameList: IRebateSimpleItem[];
	Lottery28List: IRebateSimpleItem[];
}
export function coopRebateUserApi() {
	return request<ICoopRebateUserRsp>({
		url: '/v2/coop_rebate_user',
		method: 'POST'
	});
}

// 下级会员返点点位：单个返点项（Name 为中文名称，如"真人"/"28游戏-1.8倍场"，Rebate 为百分比数值字符串）
// MinRebate/MaxRebate：该项允许配置的下限/上限（百分比数值字符串）；RemainGameList/RemainLottery28List 的
// 后半段（“我的剩余提成”）该字段为空字符串，仅 GameList/Lottery28List 会返回有效的 Min/MaxRebate
export interface IRebateNameItem {
	Name: string;
	Rebate: string;
	MinRebate?: string;
	MaxRebate?: string;
}
// 查询下级会员返点点位响应
// GameList/Lottery28List：给下级的提成（三方游戏8项 / 28游戏倍场6项）
// RemainGameList/RemainLottery28List：前半段与 GameList/Lottery28List 同序同名（当前给下级的值），
// 后半段（下标从 GameList.length / Lottery28List.length 开始）才是"我的剩余提成"，按 Name 匹配取值
export interface ICoopRebateUserSubRsp {
	GameList: IRebateNameItem[];
	Lottery28List: IRebateNameItem[];
	RemainGameList: IRebateNameItem[];
	RemainLottery28List: IRebateNameItem[];
}
// 查询下级会员返点点位
export function coopRebateUserSubApi(data: { Uid: number }) {
	return request<ICoopRebateUserSubRsp>({
		url: '/v2/coop_rebate_user_sub',
		method: 'POST',
		data
	});
}
// 保存下级会员返点点位请求：Live/Fish/.../SelfLottery 为三方游戏返点组（IsLottery=false 时提交），
// Lottery18/.../Lottery32 为28游戏倍场返点组（IsLottery=true 时提交），均为 decimal.Decimal→string
export interface ICoopRebateUserSubSaveReq {
	Uid: number;
	/** 是否彩票（true=提交28游戏倍场返点组，false=提交三方游戏返点组） */
	IsLottery: boolean;
	Live?: string;
	Fish?: string;
	Sport?: string;
	Slot?: string;
	Esport?: string;
	Chess?: string;
	Race?: string;
	Lottery?: string;
	SelfLottery?: string;
	Lottery18?: string;
	Lottery188?: string;
	Lottery20?: string;
	Lottery27?: string;
	Lottery28?: string;
	Lottery32?: string;
}
// 保存下级会员返点点位（IsLottery=true 提交28游戏倍场返点组字段，false 提交三方游戏返点组字段）
export function coopRebateUserSubSaveApi(data: ICoopRebateUserSubSaveReq) {
	return request({
		url: '/v2/coop_rebate_user_sub_save',
		method: 'POST',
		data
	});
}

export interface IEndorsementEntry {
	IsShow: boolean;
	Title: string;
}

// 代言费活动入口
export function endorsementEntryApi() {
	return request<IEndorsementEntry>({
		url: '/v2/endorsement_entry',
		method: 'POST'
	});
}

export interface IEndorsementInfo {
	CanClaimAmount: string;
	ClaimedAmount: string;
	LockedAmount: string;
	IsEnded: boolean;
	/** 0=报名页 1=进度页 */
	PageTyp: number;
	RuleContent: string;
	/** 0无 1不可报名 2可报名 3审核中 4进行中 */
	Status: number;
	TotalAmount: string;
}

// 代言费活动页信息（用于判断跳转路由）
export function endorsementInfoApi() {
	return request<IEndorsementInfo>({
		url: '/v2/endorsement_info',
		method: 'POST'
	});
}

// H5 提交报名
export function endorsementApplyApi() {
	return request({ url: '/v2/endorsement_apply', method: 'POST' });
}

// 再次报名
export function endorsementReapplyApi(data?: { CfgId?: number }) {
	return request({ url: '/v2/endorsement_reapply', method: 'POST', data });
}

// 代言费进度
export interface IEndorsementProgress {
	CanClaimAmount: string;
	CanReapply: boolean;
	ClaimableAmount: string;
	ClaimedAmount: string;
	FinishedAmount: string;
	LockedAmount: string;
	NewValidCnt: number;
	OrderId: number;
	OrderStatus: number;
	ProgressPct: string;
	StatAt: string;
	TotalAmount: string;
}
export function endorsementProgressApi(data: { CfgId?: number; OrderId: number }) {
	return request<IEndorsementProgress>({ url: '/v2/endorsement_progress', method: 'POST', data });
}

// 领取奖励
export interface IEndorsementRewardClaimRsp {
	Amount: string;
	Count: number;
	Tip?: string;
}
export function endorsementRewardClaimApi() {
	return request<IEndorsementRewardClaimRsp>({ url: '/v2/endorsement_reward_claim', method: 'POST' });
}

// 奖励记录
export interface IEndorsementRewardRecordItem {
	Amount: string;
	ClaimType: 'init' | 'head';
	Time: string;
}
export interface IEndorsementRewardRecord {
	Records: IEndorsementRewardRecordItem[];
}
export function endorsementRewardRecordApi() {
	return request<IEndorsementRewardRecord>({ url: '/v2/endorsement_reward_record', method: 'POST' });
}

// 代理推荐（绑定推荐）活动配置
export interface IActivityAgentRecCfg {
	Status: boolean;
	AdImage: string;
	Hour: number;
	Desc: string;
}
export function activityAgentRecCfgApi() {
	return request<IActivityAgentRecCfg>({ url: '/v2/activity_agent_rec_cfg', method: 'POST' });
}

// 绑定直属下级账号
export function activityAgentRecUidAddApi(data: { UserAccount: string }) {
	return request({ url: '/v2/activity_agent_rec_uid_add', method: 'POST', data });
}

// 虚拟实名：入口是否显示
export interface IVirtualOrderShow {
	IsShow: boolean;
}
export function virtualOrderIsShowApi() {
	return request<IVirtualOrderShow>({ url: '/v2/user_virtual_order/is_show', method: 'POST' });
}

// 虚拟实名：审核状态
export const VIRTUAL_STATUS_NO = 1; // 待审核
export const VIRTUAL_STATUS_YES = 2; // 已通过
export const VIRTUAL_STATUS_REFUSE = 4; // 已拒绝

// 虚拟实名：已绑定信息（无数据时各字段为空）
export interface IVirtualOrderInfo {
	VirName: string;
	VirPhone: string;
	/** 虚拟手机号区号 */
	Area?: string;
	PayCode: string;
	WdAddress: string;
	AccountSignal: string;
	ReviewStatus: number;
}
export function virtualOrderInfoApi() {
	return request<IVirtualOrderInfo>({ url: '/v2/user_virtual_order/info', method: 'POST' });
}

// 虚拟实名：提交绑定
export interface IVirtualOrderAddReq {
	VirName: string;
	VirPhone: string;
	/** 虚拟手机号区号 */
	Area: string;
	PayCode: string;
	WdAddress: string;
	AccountSignal: string;
	/** 未设置过提现密码时才需要传 */
	WdPassword?: string;
	LoginPassword: string;
}
export function virtualOrderAddApi(data: IVirtualOrderAddReq) {
	return request({ url: '/v2/user_virtual_order/add', method: 'POST', data });
}

// 虚拟实名：账号类型(PayCode)下拉数据源——三方支付平台渠道列表
export interface IPayPlatChannelItem {
	PlatPayCode: string;
	PlatPayName: string;
}
export function payPlatChannelListApi() {
	return request<IPayPlatChannelItem[]>({ url: '/v2/pay_plat_channel_list', method: 'POST' });
}

// 合营中心入口配置（CoopType: 1文本 / 2图片）
export interface ICoopPlanEntryCfg {
	Id: number;
	MctId: number;
	/** 1文本 2图片 */
	CoopType: number;
	CoopContent: string;
	IsShowHome: boolean;
	HomeImage: string;
}
// 获取合营中心入口配置
export function coopPlanEntryApi() {
	return request<ICoopPlanEntryCfg>({
		url: '/v2/coop_plan_entry_cfg',
		method: 'POST'
	});
}
