export enum LanguageType {
  /** ENGLISH */
  "en-US" = "ENG",
  /** CHINESE */
  "zh-CN" = "CMN",
  /** CHINESE_TRADITIONAL */
  ZHO = "ZHO",
  /** JAPANESE */
  JPN = "JPN",
  /** KOREAN */
  KOR = "KOR",
  /** SPANISH */
  SPA = "SPA",
  /** VIETNAMESE */
  VIE = "VIE",
  /** THAI */
  THA = "THA",
  /** MALAY */
  MSA = "MSA",
  /** INDONESIAN */
  IND = "IND",
  /** HINDI */
  HIN = "HIN",
  /** ARABIC */
  SAU = "SAU",
  /** GERMAN */
  DEU = "DEU",
  /** FRENCH */
  FRA = "FRA",
  /** BRAZILIAN */
  BRA = "BRA",
  /** RUSSIAN */
  RUS = "RUS",
}

export const LanguageTypeJSON: { [k in string]: any } = {
  /** ENGLISH */
  "en-US": "ENG",
  /** CHINESE */
  "zh-cn": "CMN",
};

export enum OddsFormatType {
  /** 欧盘 */
  EUROPE = 1,

  /** 香港盘 */
  HONGKONG = 2,

  /** 马来盘 */
  MALAY = 3,

  /** 印尼盘 */
  INDONESIA = 4,

  /** 美盘 */
  American = 5,
}
