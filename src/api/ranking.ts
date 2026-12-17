import { uapi as request } from './axios';

interface ItypeRequestBody {
	Typ: number;
}
interface IListRequestBody {
	Idx: number;
	Size: number;
	IsLottery?: boolean;
}

// 获取周排行榜的浮标开关
export function getRankingSwitchApi() {
	return request({
		url: '/v1/ranking_week_image_switch/info',
		method: 'POST'
	});
}
export function homeImage() {
	return request({
		url: '/v1/home_image/list',
		method: 'POST'
	});
}


// 获取方案名称
export function getRankingNameApi(data: ItypeRequestBody) {
	return request({
		url: '/v2/ranking_week/show_name',
		method: 'POST',
		data
	});
}
// 获取排行榜倒计时(流水排行、充值排行、大舞台排行)
export function getRankingWeekTime(data: ItypeRequestBody) {
	return request({
		url: '/v2/ranking_week/time',
		method: 'POST',
		data
	});
}
// 获取活动规则(流水排行、充值排行)
export function getRankingWeekRule(data: ItypeRequestBody) {
	return request({
		url: '/v2/ranking_week/rule',
		method: 'POST',
		data
	});
}
// 获取活动规则(大舞台排行)
export function getBigStageRule() {
	return request({
		url: '/v2/ranking_week/grade/rule',
		method: 'POST'
	});
}
// 获取排行榜的banner图
export function getBanner(data: ItypeRequestBody) {
	return request({
		url: '/v1/ranking_week_image/info',
		method: 'POST',
		data
	});
}
// 获取本周流水排行(游戏、彩票)
export function getThisWeekLiushui(data: IListRequestBody) {
	return request({
		url: '/v2/ranking_week/this_week/bet_page',
		method: 'POST',
		data
	});
}
// 获取上周流水排行(游戏、彩票)
export function getLastWeekLiushui(data: IListRequestBody) {
	return request({
		url: '/v2/ranking_week/last_week/bet_page',
		method: 'POST',
		data
	});
}
// 获取本周充值排行
export function getThisWeekChongzhi(data: IListRequestBody) {
	return request({
		url: '/v2/ranking_week/this_week/rchg_page',
		method: 'POST',
		data
	});
}
// 获取上周充值排行
export function getLastWeekChongzhi(data: IListRequestBody) {
	return request({
		url: '/v2/ranking_week/last_week/rchg_page',
		method: 'POST',
		data
	});
}
// 获取本周大舞台排行
export function getThisWeekDawutai(data: IListRequestBody) {
	return request({
		url: '/v2/ranking_week/this_week/grade_page',
		method: 'POST',
		data
	});
}
// 获取上周大舞台排行
export function getLastWeekDawutai(data: IListRequestBody) {
	return request({
		url: '/v2/ranking_week/last_week/grade_page',
		method: 'POST',
		data
	});
}

// === 拉新排行榜相关 API ===

export interface IActivityRankEntry {
	IsShow: boolean;
	Title: string;
}

// 获取拉新排行榜活动入口名称
export function getActivityRankEntryApi() {
	return request<IActivityRankEntry>({
		url: '/v2/activity_rank_entry/show_name',
		method: 'POST'
	});
}

export interface IActivityRankRule {
	Content: string;
}

// 获取拉新排行榜活动规则
export function getActivityRankRuleApi() {
	return request<IActivityRankRule>({
		url: '/v2/activity_rank_cfg/rule',
		method: 'POST'
	});
}

export interface IActivityRankOrderItem {
	Rank: number;
	NickName: string;
	UserAccount: string;
	NewUserCnt: number;
	RewardAmount: string;
}

export interface IActivityRankOrderPage {
	List: IActivityRankOrderItem[];
	Total: number;
}

// 获取拉新排行榜排行列表
export function getActivityRankPageApi(data: { Idx: number; Size: number }) {
	return request<IActivityRankOrderPage>({
		url: '/v2/activity_rank_order/page',
		method: 'POST',
		data
	});
}

// === 拉新充值返利相关 API（字段命名沿用上面拉新排行榜的风格，待真实数据核对） ===

export interface IActivityRchgEntry {
	IsShow: boolean;
	Title: string;
}

// 获取拉新充值返利活动入口名称
export function getActivityRchgEntryApi() {
	return request<IActivityRchgEntry>({
		url: '/v2/activity_rchg_entry/show_name',
		method: 'POST'
	});
}


export interface IActivityRchgRule {
	Content: string;
}

// 获取拉新充值返利活动规则
export function getActivityRchgRuleApi() {
	return request<IActivityRchgRule>({
		url: '/v2/activity_rchg_cfg/rule',
		method: 'POST'
	});
}

export interface IActivityRchgOrderItem {
	Uid: number;
	UserAccount: string;
	NickName: string;
	CreatedAt: string;
	RchgAmount: string;
}

export interface IActivityRchgOrderPage {
	Rows: IActivityRchgOrderItem[];
	Total: number;
	// 累计充值金额
	RchgAmount: string;
	// 预计返利金额
	RebateAmount: string;
}

// 获取拉新充值返利列表
export function getActivityRchgPageApi(data: { Idx: number; Size: number }) {
	return request<IActivityRchgOrderPage>({
		url: '/v2/activity_rchg_order/page',
		method: 'POST',
		data
	});
}

export interface IActivityRchgRebateCnt {
	// 可领取的返利订单数，大于 0 才可申领
	Cnt: number;
}

// 获取可领取的充值返利订单数
export function getActivityRchgRebateCntApi() {
	return request<IActivityRchgRebateCnt>({
		url: '/v2/activity_rchg_rebate_order_cnt',
		method: 'POST'
	});
}

// 申领充值返利（无请求参数）
export function applyActivityRchgRebateApi() {
	return request({
		url: '/v2/activity_rchg_rebate_order_apply',
		method: 'POST'
	});
}

export interface ISpreadMaterialEntry {
	Name: string;
	Status: boolean;
	CoopStatus: boolean;
}

// 获取热门素材库入口信息
export function getSpreadMaterialEntryApi() {
	return request<ISpreadMaterialEntry>({
		url: '/v2/spread_material_entry/info',
		method: 'POST'
	});
}

export interface ISpreadMaterial {
	Id: number;
	CreatedAt: string;
	Status: boolean;
	ShowName: string;
	Typ: number;
	Image: string;
	Video: string;
	Content: string;
	Desc: string;
}

export interface ISpreadMaterialPageRes {
	Self: ISpreadMaterial | null;
	Total: number;
	Rows: ISpreadMaterial[];
}

export interface ISpreadMaterialPageBody {
	Idx: number;
	Size: number;
}
export interface ISpreadMaterialPageReq {
	Typ: number;
	Key?: string;
	Page: ISpreadMaterialPageBody;
}

// 获取热门素材库
export function getSpreadMaterialPage(data: ISpreadMaterialPageReq) {
	return request<ISpreadMaterialPageRes>({
		url: '/v2/spread_material/page',
		method: 'POST',
		data
	});
}
