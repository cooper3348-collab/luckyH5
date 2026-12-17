import { uapi as request } from "./axios";
import { tgame } from "./axios";

// 获取游戏列表配置
export function gameList() {
  return request({
    url: "/v1/game_list",
    method: "POST",
  }).then((x) => {
    // const dataList = x.data as ReqPageData<IGameRowData[]>;
    // (dataList.data.Rows || []).map((x: IGameRowData[]) => {
    //   x.PlatList.map((item: IGameListData) => {
    //     localStorage.removeItem(item.Id);
    //     if (item.Mess != "") {
    //       localStorage.setItem(item.Id, item.Mess);
    //     }
    //   });
    // });
    return x as ReqPageData<OGameRowData>;
  });
}

export function balanceRecycle() {
  return tgame({
    url: "/v2/balance_recycle",
    method: "POST",
  });
}

export function tdGameCaptcha() {
  return tgame({
    url: '/v1/captcha',
    method: 'POST',
  });
}
// 平台列表
export function tdGamePlatform() {
  return tgame({
    url: "/v1/td_game_platform",
    method: "POST",
  });
}

// 【三方平台游戏】游戏列表
export function tdGameList(data: IGameParams) {
  return tgame({
    url: "/v1/td_game_list/page",
    method: "POST",
    data,
  });
}

export function tdGameFav(data: { GameId: number }) {
  return tgame({
    url: '/v1/fav',
    method: 'POST',
    data
  });
}

// 进入第三方游戏
export function tdGameEnter(data: { GameId: number }) {
  return tgame({
    url: '/v2/login_game',
    method: 'POST',
    data
  }).then((x) => x as ReqData<OTdGameEnter>);
}

// 进入第三方游戏大厅
export function tdGameHall(data: { PlatfromCode: String,GameClass:String }) {
  return tgame({
    url: '/v2/login_hall_game',
    method: 'POST',
    data
  }).then((x) => x as ReqData<OTdGameEnter>);
}




// 试玩游戏大厅
export function trailGame(data: { GameId: number,Answer:String,ID:String,Account:String  }) {
  return tgame({
    url: '/v2/trail_game',
    method: 'POST',
    data
  });
}


// 下注记录列表
export function tdGameOrder(data: IGameOrderParams) {
  return tgame({
    url: "/v2/td_game_bet_order/page",
    method: "POST",
    data,
  });
}

// 获取用户用过的三方平台和币种
export function tdGetPlatform() {
  return tgame({
    url: "/v2/td_get_platform",
    method: "POST",
  });
}

// 获取三方余额
export function tdGetBalance(data: { Currency: string; PlatformCode: string }) {
  return tgame({
    url: "/v2/td_get_balance",
    method: "POST",
    data,
  });
}

export function tdGameLogout(PlatformCode: string) {
  return tgame({
    url: "/v2/td_game_logout",
    method: "POST",
    data: { PlatformCode },
  });
}
// 三方游戏转出余额
export function tranBackThirdGame(data: {
  Currency: string;
  Amount?: string;
  PlatformCode: string;
}) {
  return tgame({
    url: "/v2/tran_back_third_game",
    method: "POST",
    data,
  });
}
// 三方游戏转入余额
export function tranInThirdGame(data: {
  Currency: string;
  Amount: string;
  PlatformCode: string;
}) {
  return tgame({
    url: "/v2/tran_in_third_game",
    method: "POST",
    data,
  });
}

export interface IGameOrderParams {
  EndTime?: string;
  GameCode?: string;
  OrderNo?: string;
  ClassCode?: string;
  Page: {
    Idx: number;
    Size: number;
  };
  Currency: string;
  PlatformCode: string;
  StartTime?: string;
}

export interface IGameParams {
  Category: string;
  Code: string;
  GameName: string;
  Fav?: boolean;
  Page: {
    Idx: number;
    Size: number;
  };
}

export interface IGameRowData {
  Id: number;
  Name: string;
  Code: string;
  Image: string;
  ShowName: string;
  PlatList: {
    Id: number;
    Name: string;
    Code: string;
    Image: string;
    ShowName: string;
    ChanelId: number;
    IsHot: boolean;
    Mess: string;
  }[];
  Order: number;
}


// export interface IGameListData ex {
//   // ClassId: number; // 0;
//   ChanelId: number;
//   Code: string;
//   Mess: string;
//   Id: number; // 0;
//   Image: string;
//   Name: string;
//   IsHot: string;
//   Order: number; // 0;
//   PlatformId: number; // 0;
//   ShowName: string;
// }


export interface IGamePageData {
  Id: number; // 804;
  Icon: string; //"";
  GameCode: string; // "81017";
  GameName: string; // "Piggy Tap";
  PlatformCode: string; // "JDB";
  GameClass: number; // 19;
}
