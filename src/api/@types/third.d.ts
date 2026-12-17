interface HomeGameData {
  FrontThemeGameCode: string;
  ShowName: string;
  Code: string;
  IsLottery: boolean;
  IsAggregation: boolean;
  Gamelist: OGameRowDataHomeList[];
}
interface OGameRowDataHomeList {
  Name: string;
  GameCode: string;
  IsLottery: boolean;
  GameClass: string;
  GameId: number;
  LogoImage: string;
  Image: string;
  Mess: string;
  ShowName: string;
  Id: string;
}
interface OGameRowData {
  Id: number;
  Name: string;
  Code: string;
  Image: string;
  ShowName: string;
  PlatList: OGameRowDataPlatList[];
  Order: number;
}

interface OGameRowDataPlatList {
  Id: number;
  Name: string;
  Code: string;
  ParentCode: string;
  Image: string;
  ShowName: string;
  ChanelId: number;
  IsHot: boolean;
  Mess: string;
  umyRightWebView?: string;
}

interface OTdGameEnter {
  Url: string;
  Typ: number;
  SessionId: string;
  IsHtml: boolean;
}
