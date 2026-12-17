import { imgSrc } from '@/api/axios';
import { getCurrencyList } from '@/api/cash';
import { getNav } from '@/api/theme';
import {
    fbState,
    getHomeTheme,
    getNoticeList,
    getShowPropList,
    getSystemConfig,
    pushMess,
    sysConfigList
} from '@/api/user';

import { getLangApi, t } from '@/i18n';
import { goRoute } from '@/utils/route';
import { defineStore } from 'pinia';
import { useUser } from './user';
import { getStageInfoApi } from "@/api/bigStage";
import { usePushMessManager } from "@/store/data/usePushMessManager";
import { useTheme, themeCodeMap, getDefaultThemeCode } from '@/store/data/theme';
import { isSplashActive, onSplashEnd } from '@/utils/splash';
import { syncSplashCfg } from '@/utils/splashConfig';

// 跨 App.vue/index.vue 多处调用去重，避免 sys_config_list/theme_used/game_maintain_cfg_fb 重复请求
let initPromise: Promise<void> | null = null;
let noticeDeferredBySplash = false;

const mTabNavs = {
    CUSTOMHOME: { isToken: false, routeId: 'CUSTOMHOME', navName: '<t=首页', showTab: true },
    ME: { isToken: true, routeId: 'ME', navName: '<t=我的', showTab: true },
    TAB0: { isToken: false, routeId: 'TAB0', navName: '<t=体育', showTab: true },
    TAB1: { isToken: false, routeId: 'TAB1', navName: '<t=聊天', showTab: false },
    TAB2: { isToken: false, routeId: 'TAB2', navName: '<t=开奖', showTab: true },
    TAB3: { isToken: true, routeId: 'TAB3', navName: '<t=活动', showTab: true },
    TAB4: { isToken: true, routeId: 'TAB4', navName: '<t=记录', showTab: true },
    TAB5: { isToken: false, routeId: 'TAB5', navName: '<t=娱乐城', showTab: true },
    TAB6: { isToken: true, routeId: 'TAB6', navName: '<t=充值', showTab: false },
    TAB7: { isToken: true, routeId: 'TAB7', navName: '<t=分享', showTab: false },
    TAB8: { isToken: true, routeId: 'TAB8', navName: '<t=优惠', showTab: true },
    TAB9: { isToken: true, routeId: 'TAB9', navName: '<t=注单', showTab: false },
    // TAB10: { routeId: "TAB10", navName: "" },

    TABFAXIAN: { isToken: true, routeId: 'TABFAXIAN', navName: '<t=动态', showTab: true },
    TABKEFU: { isToken: true, routeId: 'TABKEFU', navName: '<t=客服', showTab: true }
};

export const ShowPropListCode = [
    { Code: 1, RName: '账号名' }, //账号名
    { Code: 2, RName: '密码' }, //密码
    { Code: 3, RName: '验证码' }, //验证码
    { Code: 4, RName: '用户的姓名' }, //姓名
    { Code: 5, RName: '性别' }, //性别
    { Code: 6, RName: '生日' }, //生日
    { Code: 7, RName: '聊天昵称' }, //昵称
    { Code: 8, RName: '邮箱' }, // 邮箱
    { Code: 9, RName: '推广码' }, //推广码
    { Code: 10, RName: '币种' } //币种
];

interface ISportName {
    [key: number]: string;
}

export const sportTypeName: ISportName = {
    1: '<t=足球',
    2: '<t=冰球',
    3: '<t=篮球',
    4: '<t=橄榄球',
    5: '<t=网球',
    6: '<t=美国足球',
    7: '<t=棒球',
    8: '<t=手球',
    10: '<t=地板球',
    12: '<t=高尔夫球',
    13: '<t=排球',
    14: '<t=板球',
    15: '<t=乒乓球',
    16: '<t=斯诺克台球',
    17: '<t=五人制足球',
    18: '<t=综合格斗',
    19: '<t=拳击',
    20: '<t=飞镖',
    21: '<t=草地滚球',
    24: '<t=水球',
    25: '<t=自行车',
    47: '<t=羽毛球',
    51: '<t=沙滩排球',
    92: '<t=F1赛车',
    93: '<t=特殊投注',
    94: '<t=赛车',
    95: '<t=摩托车赛 （支持玩法：冠军）',
    100: '<t=奥林匹克',
    101: '<t=亚运会 （支持玩法：冠军）',
    164: '<t=刀塔2',
    165: '<t=英雄联盟',
    177: '<t=电子足球',
    178: '<t=电子篮球',
    179: '<t=反恐精英',
    180: '<t=王者荣耀',
    1001: '<t=虚拟足球 （支持玩法：普通）',
    1020: '<t=虚拟赛马 （支持玩法：普通）',
    1021: '<t=虚拟赛狗 （支持玩法：普通）',
    1022: '<t=虚拟沙地摩托车 （支持玩法：普通）',
    1023: '<t=虚拟摩托车 （支持玩法：普通）'
};
export type TabNavKey = keyof typeof mTabNavs;

interface CList extends OCurrencyParams {
    text: string;
    value: string;
}

// APP端专用：读取上次持久化的系统配置，作为接口返回前的兜底展示值
function getCachedSysData() {
    // #ifdef APP-PLUS
    return uni.getStorageSync('sysDataCache') || {};
    // #endif
    // #ifndef APP-PLUS
    return {};
    // #endif
}

export const useConfig = defineStore('config', {
    state: () => {
        return {
            // 配置
            isNavName: uni.getStorageSync('home-page') || 'CUSTOMHOME',
            Nav: {
                BottomTab: uni.getStorageSync('BottomNav') || 'TAB8,TABFAXIAN,TABKEFU',
                Code: uni.getStorageSync('Theme_Code') || getDefaultThemeCode(),
                LoginType: 0
            } as {
                BottomTab: string;
                Code: string;
                LoginType: number;
            },
            push: null,
            lastFetchTime: 0,
            isFetching: false,
            isShowPush: false,
            StageInfo: {} as any,
            NoticeUnreadCnt: 0,
            noticeLastFetchTime: 0,
            noticeIsFetching: false,
            popupNoticeIsFetching: false,
            popupNoticePending: false,
            ElectricNavName: '<t=大厅',
            keyboardHeight: 0,
            mctLang: [] as { Code: string; Name: string }[],
            Currency: 'CNY',
            fbMess: '',
            currencyList: [] as CList[],
            sysData: getCachedSysData() as any,
            noShowInputs: [] as OPropList[],
            notices: [] as {
                Content: string;
                Id: number;
                IsPopBg: boolean;
                IsPop: boolean;
                Lang: string;
                MctId: number;
                Opt: string;
                Title: string;
                Typ: number;
                TypName: string;
                MessId: number;
            }[],
            homeNotice: false,
            homeNoticeTimer: null as ReturnType<typeof setTimeout> | null,
            showLoading: false,
            loadingTimer: null as ReturnType<typeof setTimeout> | null,
            popupToday: true,
            showRedPacket: false
        };
    },

    getters: {
        getSys: (state) => (key: string) => state.sysData[key] || '',
        getUpdateNick: (state) => () => parseInt(state.sysData['UPDATE_NICKNAME']) || 0,
        getLogo: (state) => imgSrc(state.sysData['LOGO_CONFIG']),
        isBTSSCShortCutConfig: (store) => +store.sysData['BTSSC_SHORTCUT_STATE'] == 1,
        isCOOPAGENTCRTDIRECT: (store) => +store.sysData['COOP_AGENT_CRT_DIRECT'] == 1,
        getNav: (state) => {
            const nav = state.Nav.BottomTab.split(',') as TabNavKey[];
            nav.unshift('CUSTOMHOME');
            nav.push('ME');
            return nav
                .map((x: TabNavKey) => {
                    return mTabNavs[x] as { routeId: TabNavKey; navName: string };
                })
                .filter((x) => x);
        },
        isShareUrl(store) {
            return +store.sysData['SHARE_URL_SWITCH'] == 1;
        },
        isShowLottery(store) {
            return +store.sysData['LOTTERY_SWITCH_BUTTON'] == 1;
        },
        isShowCOOP(store) {
            return +store.sysData['COOP_SWITCH_BUTTON'] == 1;
        },
        // 1=不能修改, 2=可以修改
        canEditLoginAccount(store) {
            return +store.sysData['LOGIN_ACCOUNT_EDIT'] == 2;
        },
        isSmallBet(store) {
            return +store.sysData['SMALL_BET_SWITCH_BUTTON'] == 1;
        },
        isFb(store) {
            return +store.sysData['FB_STATE'] == 1;
        },
        isHaveRegister(store) {
            return +store.sysData['REGISTER_SWITCH_BUTTON'] == 1;
        },
        isBonusRebate(store) {
            return +store.sysData['REBATE_MODE'] == 2;
        },
        isBetConfig(store) {
            return +store.sysData['BET_SWITCH_BUTTON'] == 1;
        },
        getView: (state) => {
            return state.isNavName == 'CUSTOMHOME' ? state.Nav.Code : state.isNavName;
        },
        isShowTab: (state) => {
            if (state.isNavName == 'CUSTOMHOME') {
                return true;
            } else {
                const selTab = mTabNavs[state.isNavName];
                return selTab.showTab;
            }
        },
        showInputRegister(state) {
            return (num: number) => state.noShowInputs.find((x) => x.PropertyCode == num)?.RegisterFlag || false;
        },
        showPuzzleCaptchaKey(store) {
            const t = +store.sysData['CAPYCHA_TYPE'];
            return t == 2 || t == 3;
        },
        showClickCaptcha(store) {
            return +store.sysData['CAPYCHA_TYPE'] == 3;
        },
        showLoginCaptcha(store) {
            const t = +store.sysData['CAPYCHA_TYPE'];
            return t == 2 || t == 3;
        },
        requiredInputs(state) {
            return (num: number) => {
                const item = state.noShowInputs.find((x) => x.PropertyCode === num);
                return item?.RegisterFlag === true && item?.RequiredFlag === true;
            };
        },
        getCurrency(state) {
            return state.Currency;
        },
        getMess(state) {
            return state.push?.getMess() != undefined && state.push?.getMess().Id != 0;
        },
        getMessTitle(state) {
            return state.push?.getMess().Title;
        },
        getMessContent(state) {
            return state.push?.getMess().Content;
        },

        showUserConfig(state) {
            return (num: number) => state.noShowInputs.find((x) => x.PropertyCode == num)?.RepeatUpdateFlag || false;
        },
        showCanEditUserConfig(state) {
            return (num: number) => state.noShowInputs.find((x) => x.PropertyCode == num)?.UpdateFlag || false;
        },
        getCurrencyItem:
            (state) =>
                (key: string = state.Currency) =>
                    state.currencyList.find((x) => x.value == key) || ({} as CList)
    },
    actions: {
        closeMess() {
            this.push?.closeMess()
        },
        async apiSys(Code: string | string[]) {
            if (typeof Code === 'object') {
                const res = await sysConfigList({ CodeAs: Code });
                if (res.status?.Code == 'ES_1000') {
                    (res.data.Rows || []).forEach((item: any) => {
                        if (item.Code == 'DEFAULT_CURRENCY') {
                            this.Currency = item.Val;
                        }
                        // #ifdef H5
                        if (item.Code == 'BROWSER_ICON') {
                            const url = imgSrc(item.Val);
                            let link = document.querySelector("link[rel~='icon']");
                            if (!link) {
                                link = document.createElement('link');
                                link.rel = 'icon';
                                document.head.appendChild(link);
                            }
                            link.type = 'image/png'; // 你也可以用 image/png 或 image/x-icon
                            link.href = url;
                            let link1 = document.querySelector("link[rel~='apple-touch-icon']");
                            if (!link1) {
                                link1 = document.createElement('link');
                                link1.rel = 'apple-touch-icon';
                                document.head.appendChild(link1);
                            }
                            link1.type = 'image/png'; // 你也可以用 image/png 或 image/x-icon
                            link1.href = url;
                        }
                        // #endif
                        this.sysData[item.Code] = item?.Val || this.sysData[item.Code];
                    });
                    // 开屏图后台清空时必须真正清掉，不能沿用旧缓存
                    if (Code.includes('KAIPING_BG') || Code.includes('KAIPING_GIF')) {
                        const rows = res.data.Rows || [];
                        ['KAIPING_BG', 'KAIPING_GIF'].forEach((k) => {
                            this.sysData[k] = rows.find((r: any) => r.Code == k)?.Val || '';
                        });
                        syncSplashCfg(imgSrc(this.sysData['KAIPING_BG']), imgSrc(this.sysData['KAIPING_GIF'])).catch(() => {});
                    }
                    // #ifdef APP-PLUS
                    uni.setStorageSync('sysDataCache', this.sysData);
                    // #endif
                }
            } else {
                if (!this.sysData[Code]) {
                    const res = await getSystemConfig({ Code });
                    if (Code == 'DEFAULT_CURRENCY') {
                        this.Currency = res.data?.Val;
                    }
                    if (res.status?.Code == 'ES_1000') {
                        this.sysData[Code] = res?.data?.Val;
                        // #ifdef APP-PLUS
                        uni.setStorageSync('sysDataCache', this.sysData);
                        // #endif
                    }
                }
                return this.sysData[Code];
            }
        },
        async apiCurrencyList() {
            if (this.currencyList.length) return;
            // 获取货币列表
            const res = await getCurrencyList({ Idx: 1, Size: 100, Code: '', Typ: 0, Lang: getLangApi() });
            if (res.status?.Code === 'ES_1000') {
                const { Rows } = res.data;
                if (Rows?.length > 0) {
                    this.currencyList = Rows.map((item: any) => {
                        return {
                            ...item,
                            text: item.Code === 'CNY' ? 'RMB' : item.Name,
                            value: item.Code
                        };
                    });
                }
            }
            return;
        },

        async apiNav() {
            const nav = await getNav();
            if (nav.status?.Code == 'ES_1000') {
                this.Nav = nav.data;
                uni.setStorageSync("BottomNav", nav.data.BottomTab)
                uni.setStorageSync("Theme_Code", nav.data.Code)
                const themeName = themeCodeMap[nav.data.Code];
                if (themeName) {
                    useTheme().setTheme(themeName);
                }
                await this.gotoPageByLoginType(this.Nav.LoginType);
            }
        },
        async getPushMess(typeList: []) {
            if (this.push == null) {
                this.push = usePushMessManager(pushMess, {
                    interval: 10 * 1000
                })
            }
            // 手动开
            this.push.start(typeList)
        },
        async gotoPageByLoginType(type: number) {
            const needLoginTypes = [7]; // 聊天、记录需要登录
            const mUser = useUser();

            if (needLoginTypes.includes(type) && !mUser.isLogin) {
                return;
            }

            switch (type) {
                case 2: // 娱乐城
                    this.setNavName('TAB5');
                    break;
                case 3: // 滚球
                    this.setNavName('TAB0');
                    break;
                case 4: // 聊天
                    this.setNavName('TAB1');
                    break;
                case 5: // 开奖
                    this.setNavName('TAB2');
                    break;
                case 6: // 活动
                    this.setNavName('TAB3');
                    break;
                case 7: // 记录
                    this.setNavName('TAB4');
                    break;
                case 8: // 我的
                    this.setNavName('ME');
                    break;
            }
        },
        async apiShowList() {
            if (this.noShowInputs.length > 0) return;
            const X = await getShowPropList();
            if (X.status.Code == 'ES_1000') {
                this.noShowInputs = (X.data || []).map((c) => {
                    const data = ShowPropListCode.find((u) => u.Code == c.PropertyCode);
                    if (data) {
                        return { ...c, RName: data.RName };
                    } else {
                        return c;
                    }
                });
            }
        },
        initLoading() {
            // 只 patch 一次，避免多次调用 init() 导致函数无限套娃引发调用栈溢出
            const origShowLoading = uni.showLoading;
            const origHideLoading = uni.hideLoading;
            const origShowToast = uni.showToast;
            const self = this;
            const clearLoadingTimer = () => {
                if (self.loadingTimer) {
                    clearTimeout(self.loadingTimer);
                    self.loadingTimer = null;
                }
            };
            uni.showLoading = function (options: any) {
                if (options == undefined) {
                    self.showLoading = true;
                    // 限制 loading 最多显示 3 秒，避免调用方忘记 hideLoading 导致页面被卡死
                    clearLoadingTimer();
                    self.loadingTimer = setTimeout(() => {
                        self.showLoading = false;
                        self.loadingTimer = null;
                    }, 3000);
                } else {
                    origShowLoading(options);
                }
            };
            (uni.showLoading as any).__patched = true;
            uni.showToast = function (options: any) {
                origShowToast(options);
                self.showLoading = false;
                clearLoadingTimer();
            };
            uni.hideLoading = function () {
                origHideLoading();
                self.showLoading = false;
                clearLoadingTimer();
            };
        },
        init() {
            if (initPromise) return initPromise;
            initPromise = Promise.all([
                this.apiSys([
                'LOGO_CONFIG',
                'REBATE_MODE',
                'SMALL_BET_SWITCH_BUTTON',
                'REGISTER_SWITCH_BUTTON',
                'ANDROID_URL',
                'IOS_URL',
                'BET_SWITCH_BUTTON',
                'FB_STATE',
                'BTSSC_SHORTCUT_STATE',
                'DEFAULT_LANG',
                'TF_DOWNLOAD',
                'DEFAULT_CURRENCY',
                'SYS_NAME',
                'HOME_APP_DOWNLOAD_POP_SWITCH',
                'BROWSER_ICON',
                'UPDATE_NICKNAME',
                'CAPYCHA_TYPE',
                'COOP_AGENT_CRT_DIRECT',
                'TIMEOUT_CANCEL_HOUR',
                'LIVE_ROOM_ROBOT_NAME',
                'LIVE_ROOM_ROBOT_NAME_AVATAR',
                'SHARE_URL_SWITCH',
                'PP_2201',
                'AG_YP848',
                'DEFAULT_DEVICE_LOCK_STATE',
                'LANG_TRANS_CNT',
                'LOADING_IMAGE',
                'KAIPING_BG',
                'KAIPING_GIF',
                'DEFAULT_DEVICE_LOCK_VALID_METHOD',
                'STAGE_NAME',
                'LOTTERY_SWITCH_BUTTON',
                'ANDROID_SDK',
                'IOS_SDK',
                'DEL_DYNAMIC_SWITCH',
                'COOP_SWITCH_BUTTON',
                'LOGIN_ACCOUNT_EDIT'
            ]).then(() => {

                uni.setStorageSync('name', this.getSys('SYS_NAME'));

                }),
                this.apiNav(),
                fbState().then((fbRes) => {
                    this.fbMess = fbRes;
                })
            ]).then(() => {
                // 网络失败时 SYS_NAME 不会被写入，允许下次调用重试
                if (!this.getSys('SYS_NAME')) initPromise = null;
            });
            return initPromise;
        },


        setNavName(nav: TabNavKey) {
            const selTab = mTabNavs[nav];
            if (selTab == undefined) {
                return
            }
            const mUser = useUser();
            if (selTab.isToken) {
                if (!mUser.isLogin) {
                    uni.showToast({
                        icon: 'none',
                        title: t('该功能需要先登录后使用！')
                    });
                    const mUser = useUser()
                    mUser.popupSign('in')
                    return;
                }
            }
            uni.setStorageSync('home-page', nav);
            uni.setStorageSync('last-home-page', this.isNavName);
            this.isNavName = nav;
        },
        async fetchStageInfo(force = false) {
            const now = Date.now()

            // 时间间隔限制：60秒 = 60000ms，除非强制刷新
            if (!force && now - this.lastFetchTime < 10000) {
                console.log('60秒内不刷新，直接返回缓存')
                return Promise.resolve(this.StageInfo)
            }

            // 并发限制
            if (this.isFetching) {
                console.log('接口请求中，等待完成')
                return Promise.resolve(null)
            }

            this.isFetching = true

            return getStageInfoApi()
                .then(res => {
                    if (res.status.Code === 'ES_1000') {
                        this.StageInfo = res.data
                        this.lastFetchTime = now
                    }
                    return this.StageInfo
                })
                .finally(() => {
                    this.isFetching = false
                })
        },
        async fetchNoticeUnreadCnt(force = false) {
            const now = Date.now()

            // 10秒内不刷新，除非强制刷新
            if (!force && now - this.noticeLastFetchTime < 10000) {
                return Promise.resolve(this.NoticeUnreadCnt)
            }

            // 并发限制
            if (this.noticeIsFetching) {
                return Promise.resolve(this.NoticeUnreadCnt)
            }

            this.noticeIsFetching = true

            return getNoticeList({ Typ: 3, Idx: 1, Size: 100, Lang: getLangApi(), IsPop: 0 })
                .then(res => {
                    if (res.status?.Code === 'ES_1000') {
                        this.NoticeUnreadCnt = (res.data?.Rows || []).filter((x: any) => x.IsRead == false).length
                        this.noticeLastFetchTime = now
                    }
                    return this.NoticeUnreadCnt
                })
                .finally(() => {
                    this.noticeIsFetching = false
                })
        },
        popUpNotice(lit: any) {
            this.notices = lit.map((x) => {
                return {
                    Title: x.title,
                    IsPopBg: true,
                    IsPop: true,
                    Content: x.Content,
                }
            })
            this.homeNotice = true;
        },
        async goDownload() {
            const isAndroid = uni.getSystemInfoSync().platform === 'android';
            const openUrl = (url: string) => {
                // #ifdef APP-PLUS
                plus.runtime.openURL(url);
                // #endif
                // #ifdef H5
                window.open(url);
                // #endif
            };
            if (isAndroid) {
                openUrl(this.getSys('ANDROID_URL'));
            } else {
                if (this.getSys('TF_DOWNLOAD') != '') {
                    openUrl(this.getSys('TF_DOWNLOAD'));
                } else {
                    openUrl(this.getSys('IOS_URL'));
                }
            }
        },
        popupNotices() {
            if (isSplashActive()) {
                if (!noticeDeferredBySplash) {
                    noticeDeferredBySplash = true;
                    onSplashEnd(() => {
                        noticeDeferredBySplash = false;
                        this.popupNotices();
                    });
                }
                return;
            }
            const openHomeNotice = () => {
                if (this.homeNoticeTimer) {
                    clearTimeout(this.homeNoticeTimer);
                    this.homeNoticeTimer = null;
                }

                const showPopup = () => {
                    this.homeNotice = true;
                    this.homeNoticeTimer = null;
                };

                // #ifdef H5
                this.homeNoticeTimer = setTimeout(showPopup, 180);
                return;
                // #endif

                showPopup();
            };

            var pages = getCurrentPages();
            var page = pages[pages.length - 1];
            if (page == undefined || page.route == 'pages/view/accountVerify') {
                return
            }

            // 并发锁：请求进行中则只标记 pending，等当前请求结束后自动补跑一次，
            // 避免"页面挂载立即触发"和"登录成功触发"两次调用互相打架
            if (this.popupNoticeIsFetching) {
                this.popupNoticePending = true;
                return;
            }
            this.popupNoticeIsFetching = true;

            //弹出
            getNoticeList({ Idx: 1, Size: 50, IsPop: 2, Lang: getLangApi() }).then((popups) => {
                let show = false;
                if (popups.status?.Code == 'ES_1000') {
                    const noticeList = (popups?.data?.Rows || []);
                    const mUser = useUser();

                    if (mUser.isLogin) {
                        // 登录是强制检查点：按账号独立记录"已弹过"的公告 id，
                        // 不受匿名弹窗（未登录时）已读记录的影响
                        const saved = uni.getStorageSync('noticeLoginSeen') || {};
                        const seenIds: number[] = saved.account === mUser.user.Account ? (saved.ids || []) : [];
                        const newOnes = noticeList.filter((x: any) => !seenIds.includes(x.Id));
                        if (newOnes.length > 0) {
                            show = true;
                            newOnes.forEach((item: any) => seenIds.push(item.Id));
                            uni.setStorageSync('noticeLoginSeen', { account: mUser.user.Account, ids: seenIds });
                            this.notices = newOnes;
                        }
                    } else {
                        // 未登录：沿用原有匿名弹窗逻辑，独立存储，不影响登录后的检查
                        let oldId = uni.getStorageSync('notice') || [];
                        const hasNewNotice = noticeList.some((x: any) => !oldId.includes(x.Id));
                        if (hasNewNotice) {
                            show = true;
                            oldId = noticeList.map((item: any) => item.Id);
                            uni.setStorageSync('notice', oldId);
                        } else if (noticeList.length > 0 && new Date(uni.getStorageSync('popup_Date') || Date.now() - 1000).getTime() < Date.now()) {
                            show = true;
                        }
                        this.notices = noticeList;
                    }
                }
                if (!show) {
                    if (this.homeNoticeTimer) {
                        clearTimeout(this.homeNoticeTimer);
                        this.homeNoticeTimer = null;
                    }
                    // 不需要弹窗了
                    return;
                }
                // 弹窗
                openHomeNotice();
            }).finally(() => {
                this.popupNoticeIsFetching = false;
                if (this.popupNoticePending) {
                    this.popupNoticePending = false;
                    this.popupNotices();
                }
            });
        }
    }
});
