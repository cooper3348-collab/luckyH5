import { fbRequest as request } from './axios/fb';
import { uapi } from './axios/index';
import type { LanguageType, OddsFormatType } from './enum';

//获取比赛列表
export async function getList(data: object) {
  const res = await request({
    url: '/v1/match/getList',
    method: 'POST',
    data
  });
  return res;
}

// 赛事详情
export function getMatchDetail(data: GetDetailRequestBody) {
  return request({
    url: '/v1/match/getMatchDetail',
    method: 'POST',
    data
  });
}
export function getTeamStatList(data: object) {
  return request({
    url: '/v1/topic/teamStatList',
    method: 'POST',
    data
  });
}
// /v1/match/matchCount 获取未来天赛事数量
export function getMatchCount(data: object) {
  return request({
    url: '/v1/match/matchCount',
    method: 'POST',
    data
  });
}
// 赛事统计
export function statistical(data: object) {
  return request({
    url: '/v1/match/statistical',
    method: 'POST',
    data
  });
}
// 根据球队名称搜索赛事
export function queryMatchByRecommend(data: object) {
  return request({
    url: '/v1/match/queryMatchByRecommend',
    method: 'POST',
    data
  });
}

export interface MatchListWithResult {
  current?: number; //		false
  size?: number; //		false
  orders?: { column: string; asc: boolean }[]; //false
  sportId?: number; //	运动ID，与leagueIds必选其一 , see enum: sports	false
  beginTime?: number; //	开始时间，13位时间戳，按赛事开赛时间范围查询	false
  endTime?: number; //	结束时间，13位时间戳，按赛事开赛时间范围查询	false
  languageType: string; //国际化语言类型 , see enum: language_type	true	不能为空
  leagueIds?: number[]; //联赛id列表，与sportId必选其一	false
}
// 赛事详情
export function getMatchListWithResults(data: MatchListWithResult) {
  return request({
    url: '/v1/match/getMatchListWithResults',
    method: 'POST',
    data
  });
}



// 串关投注
export function multipBet(data: IMultipleBetParam) {
  return request({
    url: '/v1/multip_bet',
    method: 'POST',
    data
  });
}

// 单关投注
export function singleBet(data: ISingleBetParam) {
  return uapi({
    url: '/v1/signle_bet',
    method: 'POST',
    data
  });
}

// 投注前查询指定玩法赔率
export function batchBetMatchMarketOfJumpLine(data: IJumpLineParams) {
  console.log(data);

  return request({
    url: '/v1/order/batchBetMatchMarketOfJumpLine',
    method: 'POST',
    data
  });
}

// 获取提前结算报价
export function price(data: ICashOutPriceParams) {
  return request({
    url: '/v1/order/cashOut/price',
    method: 'POST',
    data
  });
}

// 提前结算
export function cashOutBet(data: ICashOutParams) {
  return request({
    url: '/v1/order/cashOut/bet',
    method: 'POST',
    data
  });
}
//获取比赛规则
export function sportRule(data: object) {
  return request({
    url: '/v1/sportRule/list',
    method: 'POST',
    data
  });
}

// 赛果
export function getMatchResultPage(data: IMatchResultPage) {
  return request({
    url: '/v1/match/matchResultPage',
    method: 'POST',
    data
  });
}

export interface ICashOutParams {
  deviceId: string; // 设备ID
  orderId: string; // 订单ID
  cashOutStake: number; // 提前结算本金
  unitCashOutPayoutStake: number; // 提前结算报价接口返回的"单位提前结算价格"
  acceptOddsChange: boolean; // 是否接受下注时真实价格低于下注价格(false:不接受价格变低 true:接受价格变低下注)
  parlay: boolean; // 是否串关
  languageType: LanguageType; // 语言类型
}

export interface ICashOutPriceParams {
  orderIds: string[]; // 订单ID
  languageType: LanguageType; // 语言类型
}

export interface IBmsData {}

export interface IMatchResultPage {
  sportId?: number;
  beginTime?: number;
  endTime?: number;
  languageType: LanguageType;
  leagueIds?: number[];
  current?: number;
  size?: number;
}

export interface IMultipleBetParam {
  apiUrl: string;
  betMultipleData: IBetMultipleData[]; // 串关投注关次数据，几串几的关次等
  betOptionList: IBetOptionList[]; // 投注的盘口玩法项数据集合
  currency: string; // 内部平台对币种的编码
  // currencyId: number;
  deviceId: string;
  languageType: LanguageType;
  relatedId: string;
  token: string; // fb的token
}

export interface ISingleBetParam {
  apiUrl: string;
  currency: string; // 内部平台对币种的编码
  // currencyId: number;
  deviceId: string;
  languageType: LanguageType;
  singleBetList: ISingleBetList[];
  token: string; // fb的token
}

export interface ISingleBetList {
  betOptionList: IBetOptionList[]; // 投注玩法选项，数组大小为1
  oddsChange: number; // 是否接受赔率变更类型code，0:不接受赔率变动 1:接受最优赔率变动 2:接受任意赔率变动
  relatedId?: string;
  thirdRemark?: string;
  unitStake: number; // 每单的投注金额
}

export interface IBetOptionList {
  marketId: number;
  odds: number;
  oddsFormat: OddsFormatType; // odds_format_type_enum
  optionType: number;
  relatedId?: string;
  thirdRemark?: string;
}

export interface IBetMultipleData {
  oddsChange: number; // 是否接受赔率变更类型code，0:不接受赔率变动 1:接受最优赔率变动 2:接受任意赔率变动
  relatedId?: string;
  thirdRemark?: string;
  unitStake: number | string; // 每单的投注金额
  seriesValue: number; // 串关子单选项个数，如：投注4场比赛的3串1，此字段为3，如果是全串关（4串11*11），则为0；对应
  showKeyboard?: boolean;
}

export interface GetDetailRequestBody {
  matchId: number;
  languageType: LanguageType;
  oddsType?: OddsFormatType;
}

export interface IOrderData {
  BetDetail: IBetDetail[];
  CancelTime: string; // "2024-04-15 11:15:53"; 取消时间
  CreatedAt: string; // "2024-04-15 11:15:53"; 创建时间
  Currency: string; // "CNY"; 币种
  Check: boolean;
  CurrencyImg: string; // 币种图片
  IsSeries: boolean; // 是否串关
  LiabilityStake: string; // 333 名义投注额
  MaxWinAmount: string; // 最大可赢金额
  ModifyTime: string; // 订单确认时间
  OrderId: string; // "202404120314543"; 主单ID
  FbOrderId: string; // "202404120314543"; FB订单ID
  RejectReason: string; // 拒单原因
  SeriesValue: number; // 3; 串几关
  SettleAmount: string; // "492.84"; 结算派奖金额
  StakeAmount: string; // "666"; 投注额（本金）
  OrderStatus: number; // 5;
  SettleTime: string; // "2024-04-15 11:15:53"; 结算时间
  WinLostAmount: string;
  WinLostState: number;
  SportId: number; // 球类
}

export interface IBetDetail {
  betOdds: string; // "1.43";
  extraInfo: string; // "";
  marketName: string; // "4";
  matchName: string; // "巴斯克赫罗纳 vs. 巴塞罗那";
  matchTime: string; // "1713106800000";
  odds: string; //  "1.43";
  oddsFormat: number; // 1;
  optionName: string; // "巴斯克赫罗纳 +9.5";
  tournamentName: string; // "6";
}
export interface IJumpLineParams {
  languageType: LanguageType;
  betMatchMarketList: IBetMatchMarketList[];
  isSelectSeries: boolean; // 是否查询串关
  currencyId?: number; // 币种id，免转钱包必传
}

export interface IBetMatchMarketList {
  marketId: number; // 玩法ID
  matchId: number; // 比赛ID
  type: number; // selection_type
  oddsType?: number; // odds_format_type_enum
}

export interface ISosData {
  in: number; // 1;
  mi: number; // 0;
  mx: number; // 0;
  sn: number; // 3;
  sodd: number; // 3.1369;
}

export interface IFavorMatchParams {
  MatchId: number;
  MatchName: string;
}

export interface IChatParams {
  MatchId: number;
  Lang: LanguageType;
  Typ?: number; // 0
}

/**
 * 各个赛事阶段的比分
 */
interface NsgItem {
  /**
   * @desc 比分，数组形式，第一个数是主队分，第二个数是客对分
   */
  sc: number[];
  /**
   * @desc 比分类型，如 比分、角球、红黄牌等类型 , see enum: result_type_group
   */
  tyg: number;
  /**
   * @desc 赛事阶段 , see enum: period
   */
  pe: number;
}

/**
 * 玩法选项
 */
export interface MarketOp {
  /**
   * @desc 选项全称，投注框一般用全称展示
   */
  na: string;
  /**
   * @desc 选项类型，主、客、大、小等，投注时需要提交该字段作为选中的选项参数 , see enum: selection_type
   */
  ty: number;
  /**
   * @desc 赔率类型 , see enum: odds_format_type_enum
   */
  odt: number;
  /**
   * @desc 欧盘赔率，目前我们只提供欧洲盘赔率，投注是请提交该字段赔率值作为选项赔率，赔率小于0代表锁盘
   */
  od: number;
  /**
   * @desc 选项简称(全名or简名，订单相关为全名，否则为简名)， 赔率列表一般都用简称展示
   */
  nm: string;
  bod: number;
}

/**
 * @desc 玩法赔率
 */
export interface OddsMarket {
  /**
   * @desc 玩法销售状态，0暂停，1开售，-1未开售（未开售状态一般是不展示的） , see enum: market_curt_sale_status_enum
   */
  ss: number;
  /**
   * @desc 玩法选项
   * @see {@link MarketOp}
   */
  op: MarketOp[];
  /**
   * @desc 是否支持串关，0 不可串关，1 可串关
   */
  au: number;
  /**
   * @desc 玩法ID
   */
  id: number;
  li: string;
}

/**
 * 赔率列表
 */
export interface OddsList {
  /**
   * @desc 玩法类型，如 亚盘、大小球等 , see enum: market_type
   */
  mty: number;
  /**
   * @desc 玩法赔率集合
   * @see {@link OddsMarket}
   */
  mks: OddsMarket[];
  /**
   * @desc 玩法阶段，如足球上半场、全场等，和玩法类型组合成一个玩法 , see enum: period
   */
  pe: number;
  /**
   * @desc 玩法名称
   */
  nm: string;
}

/**
 * 联赛信息
 */
interface LeagueInfo {
  /**
   * @desc 联赛图标地址
   */
  lurl: string;
  /**
   * @desc 联赛名称
   */
  na: string;
  /**
   * @desc 联赛等级，可用于联赛排序，值越小，联赛等级越高
   */
  or: number;
  /**
   * @desc 联赛ID
   */
  id: number;
  /**
   * @desc 运动种类id , see enum: sports
   */
  sid: number;
}

interface TeamInfo {
  /**
   * @desc 球队图标地址
   */
  lurl: string;
  /**
   * @desc 球队名称
   */
  na: string;
  /**
   * @desc 球队id
   */
  id: number;
}

interface GameClockInfo {
  /**
   * @desc 走表时间，以秒为单位，如250秒，客户端用秒去转换成时分秒时间
   */
  s?: number;
  /**
   * @desc 赛事阶段，如 足球上半场，篮球第一节等 , see enum: match_period
   */
  pe: number;
  /**
   * @desc 是否走表，true为走表，false为停表
   */
  r?: number;
}

export interface IMatchDetail {
  /**
   * @desc 赛制的场次、局数、节数
   */
  fid: number;
  /**
   * @desc  比分列表，提供各个赛事阶段的比分
   * @see {array} {@link NsgItem}
   */
  nsg: NsgItem[];
  /**
   * @desc 赛事类型 1 冠军投注赛事，2 正常赛事 , see enum: match_type
   */
  ty: number;
  /**
   * @desc 赛事进行状态，返回赛事进行状态code，具体请对照枚举 , see enum: match_status
   */
  ms: number;
  /**
   * @desc 冠军赛事联赛赛季，返回赛季字符串，如：2019年
   */
  ye: string;
  /**
   * @desc 运动ID , see enum: sports
   */
  sid: number;
  /**
   * @desc 赛事开赛时间 - milliseconds
   */
  bt: number;
  /**
   * @desc 动画直接地址集合
   */
  as: string[];
  /**
   * @desc 比赛时钟信息，滚球走表信息
   * @see {@link GameClockInfo}
   */
  mc: GameClockInfo;
  /**
   * @desc 中立场标记，0 非中立场 ，1 中立场
   */
  ne: number;
  /**
   * @desc 赔率列表
   * @see {array} {@link OddsList}
   */
  mg: OddsList[];
  /**
   * @desc 单个赛事玩法总数
   */
  tms: number;
  /**
   * @desc 联赛信息
   * @see {@link LeagueInfo}
   */
  lg: LeagueInfo;
  /**
   * @desc 赛事ID
   */
  id: number;
  /**
   * @desc ???未知
   */
  vs: {};
  /**
   * @desc 球队信息
   * @see {array} {@link TeamInfo}
   */
  ts: TeamInfo[];
  /**
   * @desc 冠军赛赛事名称，用于展示名称
   */
  nm: string;
  /**
   * @desc 盘口组标签集合 , see enum: market_tag
   */
  tps: string[];
}
export interface ListItem {
  fid: number;
  nsg: {
    sc: number[];
    tyg: number;
    pe: number;
  }[];
  ty: number;
  ms: number;
  ye: string;
  sid: number;
  bt: number;
  as: string[];
  mc: {
    s: number; // 走表时间，以秒为单位，如250秒，客户端用秒去转换成时分秒时间
    pe: number;
    r: boolean; // 是否走表
  };
  ne: number;
  mg: any[];
  tms: number;
  lg: {
    lurl: string;
    na: string;
    or: number;
    id: number;
    sid: number;
  };
  id: number;
  vs: any;
  ts: {
    lurl: string;
    na: string;
    id: number;
  }[];
  nm: string;
}

export interface IMessageItem {
  MsgId: number; //  9; //消息ID
  ClientMsgId: string; // "001";
  MatchId: number; // 1; //赛事ID
  Sender: {
    UserName: string; // "昵称"; //发送人昵称
    UserGroup: number; //  2; //用户组（1.游客 2.会员 3.系统）
    UserLevel: number; // 1; //用户等级
    UserLevelName: string; // 用户等级名称
    UserHead: string;
  };
  SendTime: number; // 12344343332; //消息发送时间戳，以发送端为准
  Type: number; //  1; //消息类型
  Content: string; // "你好啊"; //消息内容
  RoomId: number; // 1; //房间号
}

export interface ITeamStatItem {
  d: number; // 0; 平
  ga: number; // 1; 失球
  gd: number; // 6; 净胜球
  gs: number; // 7; 进球
  l: number; // 0; 负
  p: number; // 6; 积分
  ph: number; // 7; 联赛阶段
  sph: number; // 14; 14~19 A-F组 （phase）
  tid: number; // 52627; 球队ID
  tlg: string; // 'https://static.fastbs55.com/data/c6638185093d92c866e30e172217169d.png';
  tnm: string; // '德国'; 球队名
  tpr: number; // 0; 小组第三排名
  w: number; // 2; 胜
}
