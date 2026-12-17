interface OOpenRedPacket {
  Amount: number; // 领取红包金额
  IsShowRule: bool; // 是否显示规则：true=显示；false=不显示
  YesterdayTotalRchg: number; // 昨天充值总额
  YesterdayTotalBet: number; // 昨天投注总额
}

interface ORedPacketInfo {
  CreatedAt: string;
  Currency: string;
  Typ: number;
  SendType: number;
  SendAt: string;
  DradInfo: DradInfo;
}

interface OPropList {
  Id: number;
  MctId: number;
  CreatedAt: string;
  UpdatedAt: string;
  PropertyCode: number;
  RegisterFlag: boolean;
  RequiredFlag: boolean;
  UpdateFlag: boolean;
  RepeatUpdateFlag: boolean;
}

interface DradInfo {
  CreatedAt: string;
  OrderNo: string;
  DrawAmount: string;
}

interface ORedPacketPage {
  Count: number;
  Head: string;
  Rows: ORedPacketPageRow[];
}

interface ORedPacketList {
  Seconds: number;
  ImRedPacketId: number;
  GroupId: number;
  Head: string;
  NickName: string;
  Title: string;
  Typ: number;
  SendAt: string;
  Url: string;
  Currency: string;
}

interface ORedPacketPageRow {
  Id: number;
  CreatedAt?: string;
  ImRedPacketId: number;
  Currency: string;
  OrderNo: string;
  DrawAmount: string;
  Typ: number;
  Title?: string;
}

interface OInvitationRcdPage {
  Id: number;
  OrderNo: string;
  UserAccount: string;
  Commission: string;
  SettleTime: string;
  LowerUserAccount: string;
  LowerLevel: number;
}

interface OCurrencPage {
  Id: number;
  Name: string;
  Image: string;
  Code: string;
  ScoreRatio: string;
  RateUsd: string;
}
