/**
 * electric-index1 顶部导航 Tab 默认数据
 * 仅承载顶部图标 Tab 渲染所需字段，顺序与线上截图一致：
 * 电子 / 彩票 / 真人 / 体育 / 棋牌 / 捕鱼 / 电竞
 *
 * 注意：彩票的 Code 使用归一化后的 LOTTERY（与 store apiGameHome 归一化一致），
 * 以匹配 electric-index1.vue 中 hometabs 的图标 key 映射。
 *
 * SLOT 项额外携带 Gamelist，作为 APP 模式接口未返回前的兜底渲染数据。
 * 字段格式与 store apiGameHome 归一化结果对齐：GameClass 统一为 'SLOT'，IsLottery=false。
 */
import { getCurrentThemeName } from '@/store/data/theme';

export interface DefaultGameItem {
  GameCode: string;
  GameClass: string;
  Sort: number;
  Image: string;
  ShowName: string;
  LogoImage: string;
  Mess: string;
  ImGroupCode: string;
  GameId: number;
  IsLottery: boolean;
  Id?: string;
  recommend?: boolean;
}

export interface DefaultHomeNavItem {
  Code: string;
  ShowName: string;
  FrontThemeGameCode: string;
  Gamelist?: DefaultGameItem[];
}

// 主题判断结果复用给 LogoImage 的 column id 与 banner 图片路径
const isOrangeTheme = getCurrentThemeName() === 'orange';
const colId = isOrangeTheme ? '11' : '10';

const HARDCODED_SLOT_GAMELIST: DefaultGameItem[] = [
  { GameCode: 'OPG', GameClass: 'SLOT', Sort: 1, Image: '/static/home/slot/SLOT_PG.png', ShowName: 'PG电子', LogoImage: `/v1/download/column/${colId}/logo/OPG.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false },
  { GameCode: 'JDB', GameClass: 'SLOT', Sort: 2, Image: '/static/home/slot/SLOT_JDB.png', ShowName: 'JDB电子', LogoImage: `/v1/download/column/${colId}/logo/JDB.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false },
  { GameCode: 'PP', GameClass: 'SLOT', Sort: 3, Image: '/static/home/slot/SLOT_PP01.png', ShowName: '冲上云霄', LogoImage: `/v1/download/column/${colId}/logo/PP.png`, Mess: '', ImGroupCode: '', GameId: 90157, IsLottery: false },
  { GameCode: 'AG', GameClass: 'SLOT', Sort: 4, Image: '/static/home/slot/SLOT_PA.png', ShowName: '一飞冲天', LogoImage: `/v1/download/column/${colId}/logo/AG.png`, Mess: '', ImGroupCode: '', GameId: 88502, IsLottery: false },
  { GameCode: 'PP', GameClass: 'SLOT', Sort: 5, Image: '/static/home/slot/SLOT_PP.png', ShowName: 'PP电子', LogoImage: `/v1/download/column/${colId}/logo/PP.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false },
  { GameCode: 'CQ9', GameClass: 'SLOT', Sort: 6, Image: '/static/home/slot/SLOT_CQ9.png', ShowName: 'CQ9电子', LogoImage: `/v1/download/column/${colId}/logo/CQ9.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false },
  { GameCode: 'AG', GameClass: 'SLOT', Sort: 7, Image: '/static/home/slot/SLOT_PA.png', ShowName: 'PA电子', LogoImage: `/v1/download/column/${colId}/logo/AG.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false },
  { GameCode: 'MG', GameClass: 'SLOT', Sort: 8, Image: '/static/home/slot/SLOT_MG.png', ShowName: 'MG电子', LogoImage: `/v1/download/column/${colId}/logo/MG.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false },
  { GameCode: 'BBIN', GameClass: 'SLOT', Sort: 9, Image: '/static/home/slot/SLOT_BBIN.png', ShowName: 'BBIN电子', LogoImage: `/v1/download/column/${colId}/logo/BBIN.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false },
  { GameCode: 'PT', GameClass: 'SLOT', Sort: 10, Image: '/static/home/slot/SLOT_PT.png', ShowName: 'PT电子', LogoImage: `/v1/download/column/${colId}/logo/PT.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false },
  { GameCode: 'FC', GameClass: 'SLOT', Sort: 11, Image: '/static/home/slot/SLOT_FC.png', ShowName: 'FC电子', LogoImage: `/v1/download/column/${colId}/logo/FC.png`, Mess: '', ImGroupCode: '', GameId: 0, IsLottery: false }
];

const HARDCODED_HOME_NAV: DefaultHomeNavItem[] = [
  { Code: 'SLOT', ShowName: '电子', FrontThemeGameCode: 'SLOT', Gamelist: HARDCODED_SLOT_GAMELIST },
  { Code: 'LOTTERY', ShowName: '彩票', FrontThemeGameCode: 'SELF_LOTTERY' },
  { Code: 'LIVE', ShowName: '真人', FrontThemeGameCode: 'LIVE' },
  { Code: 'SPORT', ShowName: '体育', FrontThemeGameCode: 'SPORT' },
  { Code: 'CHESS', ShowName: '棋牌', FrontThemeGameCode: 'CHESS' },
  { Code: 'FISH', ShowName: '捕鱼', FrontThemeGameCode: 'FISH' },
  { Code: 'ESPROTS', ShowName: '电竞', FrontThemeGameCode: 'ESPROTS' }
];

/**
 * 缓存键：保存上一次接口拉取并格式化后的 nowList。
 * 下次冷启动时优先用缓存覆盖硬编码默认值，避免重复"先默认 → 再接口"的视觉跳变。
 * 调整版本号可强制失效旧缓存。
 */
const HOME_NAV_CACHE_KEY = 'default_home_nav_cache_v1';

function loadCachedHomeNav(): DefaultHomeNavItem[] | null {
  try {
    const raw = uni.getStorageSync(HOME_NAV_CACHE_KEY);
    if (raw && Array.isArray(raw) && raw.length > 0) {
      return raw as DefaultHomeNavItem[];
    }
  } catch (e) { /* noop */ }
  return null;
}

/**
 * 接口数据成功回流后调用，将 nowList 写入缓存。
 * 只缓存渲染所需的最小字段，避免存储膨胀。
 */
export function saveHomeNavCache(nowList: any[]) {
  if (!Array.isArray(nowList) || nowList.length === 0) return;
  try {
    const trimmed: DefaultHomeNavItem[] = nowList.map(x => ({
      Code: x.Code,
      ShowName: x.ShowName,
      FrontThemeGameCode: x.FrontThemeGameCode,
      Gamelist: Array.isArray(x.Gamelist)
        ? x.Gamelist.map((g: any) => ({
          GameCode: g.GameCode,
          GameClass: g.GameClass,
          Sort: g.Sort,
          Image: g.Image,
          ShowName: g.ShowName,
          LogoImage: g.LogoImage,
          Mess: g.Mess,
          ImGroupCode: g.ImGroupCode,
          GameId: g.GameId,
          IsLottery: g.IsLottery,
          Id: g.Id,
          recommend: g.recommend
        }))
        : undefined
    }));
    uni.setStorageSync(HOME_NAV_CACHE_KEY, trimmed);
  } catch (e) { /* noop */ }
}

const cachedNav = loadCachedHomeNav();

/**
 * 顶部导航 Tab 数据。优先使用上次接口缓存，无缓存时退回硬编码默认值。
 */
export const defaultHomeNav: DefaultHomeNavItem[] = cachedNav || HARDCODED_HOME_NAV;

/**
 * APP 模式下首页默认选中的 Tab Code。优先用缓存的首项，无缓存时退回 'SLOT'。
 */
export const defaultHomeSelval: string = (cachedNav && cachedNav[0]?.Code) || 'SLOT';

/**
 * APP 模式下，下方游戏卡片的兜底 Block。优先用缓存中带 Gamelist 的项，
 * 无缓存时仅展示硬编码 SLOT 一组。
 */
export const defaultHomeRenderFallback: { Code: string; FrontThemeGameCode: string; Gamelist: DefaultGameItem[] }[] = (() => {
  if (cachedNav) {
    const withGames = cachedNav.filter(x => Array.isArray(x.Gamelist) && x.Gamelist!.length > 0);
    if (withGames.length > 0) {
      return withGames.map(x => ({
        Code: x.Code,
        FrontThemeGameCode: x.FrontThemeGameCode,
        Gamelist: x.Gamelist as DefaultGameItem[]
      }));
    }
  }
  return [{ Code: 'SLOT', FrontThemeGameCode: 'SLOT', Gamelist: HARDCODED_SLOT_GAMELIST }];
})();

/**
 * 首页轮播图（position=6）APP 模式兜底数据。仅缓存 1 条 —— 接口返回后由 umy-swiper 覆盖。
 * Image 以 `/static/` 开头表示本地静态资源，umy-swiper 会跳过 imgSrc 远程域名拼接，直接使用。
 */
export const defaultHomeBanner: IBannerData[] = [
  {
    Id: 118,
    Name: '首存100送100',
    Typ: 2,
    Position: 6,
    Image: isOrangeTheme ? '/static/home/orange/default-banner.jpeg' : '/static/home/default-banner.jpeg',
    PcImage: isOrangeTheme ? '/static/home/orange/default-banner.jpeg' : '/static/home/default-banner.jpeg',
    Url: '/'
  }
];
