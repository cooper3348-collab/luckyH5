/// <reference types="./agent" />
/// <reference types="./redPacket" />
/// <reference types="./user" />
/// <reference types="./umy" />
/// <reference types="./third" />
/// <reference types="./bigStage" />


interface ReqData<T> {
  status: { Code: string; Msg: string };
  data: T;
}

interface ReqPageData<T> {
  status: { Code: string; Msg: string };
  data: { Rows: T[]; Count: number; TotalAmount?: number };
}
interface ReqPageData1<T> {
  status: { Code: string; Msg: string };
  data: { Rows: T[]; Total: number; BetAmount?: string };
}
