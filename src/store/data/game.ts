import { gameList } from '@/api/third';
import { getLangApi, t } from '@/i18n';
import { defineStore } from 'pinia';
import gsap from 'gsap';
import { watch } from 'vue';
import { lotteryTypList } from '@/api/lottery';
import { getHomeTheme } from "@/api/user";
import { useConfig, useLottery, useLotteryData } from "@/store";
import { markHomeReady } from "@/utils/splash";

// 跨 store 的一次性监听 guard，避免每次 apiGameHome 都重新注册 watch
let navCodeWatchInited = false;

// 首页分类结构的本地缓存有效期。结构本身变化不频繁，真正的"新鲜度"由后台静默刷新保证，
// 这里只决定弱网 / 断网时最多能拿多久以前的数据兜底。
const HOME_THEME_CACHE_TTL = 24 * 60 * 60 * 1000;

// 请求代次：Nav.Code 变化会触发一次强制刷新，用代次丢弃过期响应，
// 避免旧主题的数据晚于新主题写回，导致卡片分类错乱。
let homeReqGen = 0;

interface HomeCacheEntry {
    savedAt: number;
    data: HomeGameData[];
}

// 同步读首页结构缓存。
// 这里刻意用 uni.getStorageSync（同步 localStorage）而不是异步的 IndexedDB/localforage：
// 首帧就要把卡片画出来，任何 await 都会让"先拿缓存、不等接口"落空。
function readHomeCache(key: string): HomeGameData[] | undefined {
    try {
        const raw = uni.getStorageSync(key) as HomeCacheEntry | '';
        if (!raw || !raw.savedAt || !Array.isArray(raw.data) || raw.data.length === 0) return undefined;
        if (Date.now() - raw.savedAt > HOME_THEME_CACHE_TTL) {
            uni.removeStorageSync(key);
            return undefined;
        }
        return raw.data;
    } catch (e) {
        return undefined;
    }
}

// 同步写缓存。注意：调用方必须在 normalizeHomeRows 之前调用，
// 因为 normalizeHomeRows 会就地修改行对象，存进去的必须是"规整前"的原始行。
function writeHomeCache(key: string, data: HomeGameData[]) {
    try {
        uni.setStorageSync(key, { savedAt: Date.now(), data } as HomeCacheEntry);
    } catch (e) { /* 超出配额等情况忽略，不能影响正常渲染 */ }
}

// 把接口返回的首页分类结构规整成渲染需要的形态。
// 注意：该函数会就地修改传入的分类对象（与原有实现一致），所以缓存里必须存"规整前"的原始行，
// 读缓存时再用同一套逻辑规整一遍，保证缓存路径与网络路径的输出完全一致。
function normalizeHomeRows(rows: HomeGameData[]): HomeGameData[] {
    return (rows || []).map((x: HomeGameData) => {
        if (x.FrontThemeGameCode.toLocaleLowerCase().includes('lottery')) {
            x.FrontThemeGameCode = 'LOTTERY'
            x.Gamelist?.map((y) => {
                y.IsLottery = true
            })
            x.IsLottery = true
        } else if (x.FrontThemeGameCode.toLocaleLowerCase().includes('popular')) {
            x.FrontThemeGameCode = 'HOT'
            if (x.IsAggregation && x.IsLottery) {
                x.Gamelist = [...[
                    {
                        GameCode: '_LOTTERY',
                        GameClass: '_LOTTERY',
                        Image: '',
                        Name: '',
                        LogoImage: '',
                        IsLottery: true,
                        ShowName: t('彩票'),
                        Mess: ''
                    }
                ], ...x.Gamelist]
            }
            x.IsLottery = false
        } else {
            x.IsLottery = false
            x.Gamelist?.map((y) => {
                y.GameClass = x.FrontThemeGameCode
            })
        }
        return {
            ...x,
            Code: x.FrontThemeGameCode.toLocaleUpperCase()
        };
    });
}

export const useGame = defineStore('app-game', {
    state() {
        return {
            selval: '',
            homeSelval: '',
            loadingCity: false,
            loadingHome: false,
            list: [] as OGameRowData[],
            RealList: [] as OGameRowData[],
            homeList: [] as HomeGameData[],
            max: 422,
            peopleNums: {} as { [key in string]: number }
        };
    },

    actions: {
        startAnime() {
            const ts = gsap.timeline();
            ts.to(
                this.peopleNums,
                {
                    duration: 5,
                    repeat: -1,
                    onRepeat() {
                        let l = 0;
                        ['tiyi', ...Object.keys(this._targets[0])].forEach((x) => {
                            if (l < 8 && Math.random() > 0.5) {
                                l++;
                                if (x != 'Max') {
                                    this._targets[0][x] = Math.ceil(this._targets[0]['Max'] - Math.random() * 166);
                                }

                            }
                        });
                    }
                },
                0
            );
        },
        apiGameCity(showHot = true, anime = false) {
            if (this.list.length) {
                return;
            }
            if (this.loadingCity) return;
            this.loadingCity = true;
            lotteryTypList().then((lotteryRes) => {
                gameList()
                    .then((res) => {
                        this.RealList = (res.data?.Rows || [])
                            .map((x: OGameRowData) => {
                                return {
                                    ...x,
                                    PlatList: JSON.parse(JSON.stringify(x.PlatList)),
                                    Code: x.Code.toLocaleUpperCase()
                                };
                            })
                            .filter((x) => x.PlatList && x.PlatList.length > 0)
                            .sort((a: OGameRowData, b: OGameRowData) => a.Order - b.Order);
                        this.list = (res.data?.Rows || [])
                            .map((x: OGameRowData) => {
                                switch (x.Code.toLocaleLowerCase()) {
                                    case 'sport': {
                                        x.PlatList.unshift({
                                            Id: -99,
                                            Name: '体育',
                                            Code: '_SPORT',
                                            ParentCode: '_SPORT',
                                            Image: x.Image,
                                            ShowName: t('体育'),
                                            ChanelId: -99,
                                            IsHot: false,
                                            Mess: '',
                                            umyRightWebView: '/pages/sport/index'
                                            // umyRightWebView: '/pages/h5page/index?' + QueryString.stringify({ url: '/home', back: 1 })
                                        });
                                    }
                                        break;
                                    case 'lottery': {
                                        x.PlatList = [];
                                        x.PlatList = (lotteryRes.data || []).map((plat: OLotteryTyp) => {
                                            return {
                                                Id: -199,
                                                Name: plat.Name,
                                                Code: plat.TypCode,
                                                ParentCode: '_LOTTERY',
                                                Image: '',
                                                ShowName: plat.Name,
                                                ChanelId: -199,
                                                IsHot: false,
                                                Mess: ''
                                            };
                                        });
                                    }
                                        break;
                                }
                                return {
                                    ...x,
                                    PlatList: x.PlatList.map((plat) => {
                                        return {
                                            ...plat,
                                            ParentCode: x.Code.toLocaleUpperCase()
                                        };
                                    }),
                                    Code: x.Code.toLocaleUpperCase()
                                };
                            })
                            .sort((a: OGameRowData, b: OGameRowData) => a.Order - b.Order);

                        const data = this.list.map((X: any) => X.PlatList || []).flat(1);
                        data.forEach((res) => {
                            if (res) {
                                this.peopleNums[res.Code + res.Id] = Math.ceil(this.max - Math.random() * 166);
                            }
                        });

                        if (showHot) {
                            this.peopleNums['_LOTTERY-199'] = Math.ceil(this.max - Math.random() * 166);
                            this.list.unshift({
                                Code: 'HOT',
                                Id: -999,
                                ShowName: t('热门'),
                                Order: 0,
                                PlatList: [
                                    ...[
                                        {
                                            Id: -199,
                                            Name: '彩票',
                                            Code: '_LOTTERY',
                                            ParentCode: '_LOTTERY',
                                            Image: '',
                                            ShowName: t('彩票'),
                                            ChanelId: -199,
                                            IsHot: false,
                                            Mess: ''
                                        }
                                    ],
                                    ...data.filter((x: any) => x.IsHot)
                                ],
                                Name: '',
                                Image: ''
                            });
                        }
                        this.selval = (this.list[0]?.Code || '').toLocaleUpperCase();
                        if (anime) this.startAnime();
                    })
                    .finally(() => {
                        this.loadingCity = false;
                    });
            });
        },
        watchHomeNavCode() {
            if (navCodeWatchInited) return;
            navCodeWatchInited = true;
            const uConfig = useConfig();
            watch(() => uConfig.Nav.Code, () => {
                this.apiGameHome(false, false, true);
            });
        },
        // 首页分类结构：启动时先同步读本地缓存直接上屏（不等接口），再后台请求最新数据并回写缓存。
        // 这样冷启动 / 刷新时首帧就有卡片，弱网和断网时也至少能看到上次的结构。
        async apiGameHome(anime = false, showHot = false, refresh = false) {
            this.watchHomeNavCode();
            const uConfig = useConfig();
            const themeCode = uConfig.Nav.Code;
            const cacheKey = `home_theme_${themeCode}_${getLangApi()}`;

            // ① 同步读缓存并立即上屏：这里没有任何 await，本函数返回前卡片数据就已经落到 state 上
            let hydrated = false;
            if (this.homeList.length === 0) {
                const cached = readHomeCache(cacheKey);
                if (cached && cached.length) {
                    this.applyHomeRows(normalizeHomeRows(cached), anime, true);
                    markHomeReady(); // 已经有内容可看，开屏不必再等网络
                    hydrated = true;
                }
            }

            if (refresh) this.loadingHome = false; // 允许下拉刷新/主题切换打断在途请求，旧响应由代次丢弃
            if (this.loadingHome) return;
            // 会话内已有数据、且不是刷新、也不是刚从缓存恢复 → 无需再请求（与改造前一致）
            if (this.homeList.length && !refresh && !hydrated) return;

            this.loadingHome = true;
            const gen = ++homeReqGen;

            // ② revalidate：拉最新结构，成功后覆盖缓存与界面。注意刷新时不清空 homeList，
            // 让用户一直看着旧卡片而不是整屏空白。
            try {
                const res = await getHomeTheme({ Code: themeCode });
                if (gen !== homeReqGen) return; // 期间 Nav.Code 变了，丢弃这次过期响应
                console.log('Home Theme Code:', themeCode, res);
                const rows = (res?.data || []) as HomeGameData[];
                if (res?.status?.Code === 'ES_1000' && rows.length) {
                    // 先写缓存再规整：normalizeHomeRows 会就地修改行对象，缓存必须保存原始行
                    writeHomeCache(cacheKey, rows);
                    this.applyHomeRows(normalizeHomeRows(rows), anime, false);
                }
            } finally {
                if (gen === homeReqGen) this.loadingHome = false;
                markHomeReady();
            }
        },

        // 把规整好的分类行落到 state 上（缓存路径与网络路径共用）
        applyHomeRows(rows: HomeGameData[], anime = false, fromCache = false) {
            if (!rows || rows.length === 0) return;
            this.homeList = rows;
            const data = this.homeList.map((X: any) => X.Gamelist || []).flat(1);
            data.forEach((res: any) => {
                if (res) {
                    this.peopleNums[res.GameCode] = Math.ceil(this.max - Math.random() * 166);
                }
            });
            const firstCode = (this.homeList[0]?.Code || '').toLocaleUpperCase();
            // 缓存上屏时如果当前高亮的分类在新列表里仍然存在，就不要把选中项跳回第一个
            const keepSel = fromCache && this.homeSelval && this.homeList.some((x: any) => x.Code === this.homeSelval);
            if (!keepSel) this.homeSelval = firstCode;
            if (anime) this.startAnime();
        },
        apiMul(list
            :
            any[]
        ) {
            console.log(list)
            const ImGroupCode = []
            list.map((x) => {
                ImGroupCode.push(x.group)
                // this.peopleNums[x.group+'Mul-'+x.value] = Math.ceil(this.max - Math.random() * 166);
            })
            const mOldLottery = useLotteryData();
            mOldLottery.getLiveNumber({
                GroupCodes: ImGroupCode
            }).then((res) => {
                if (res.status?.Code == 'ES_1000') {
                    list.map((x) => {
                        const temp = res.data["GroupCodeCnt"][x.group]
                        this.peopleNums[x.group + 'Mul-' + x.value] = temp || Math.ceil(this.max - Math.random() * 166)
                        // this.peopleNums[x.group+'Mul-'+x.value] = Math.ceil(this.max - Math.random() * 166);
                    })
                }

            })
            this.peopleNums['Max'] = this.max
            console.log(this.peopleNums)

            // this.startAnime();
        }
    }
});
