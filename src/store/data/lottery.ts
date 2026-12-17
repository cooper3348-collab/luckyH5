import {
    lotteryList,
    lotteryPeriod,
    lotteryTypList,
    lotteryRule,
    lotteryPlayLimit,
    lotteryListOdd,
    lotteryState,
    periodTrendPlay
} from '@/api/lottery';
import { t } from '@/i18n';
import type { StateLoopData } from '@/utils/anime';
import bie from '@/static/lottery/bie.mp3';
import ding from '@/static/lottery/ding.mp3';


import { defineStore } from 'pinia';
import { imGetLiveGroup } from "@/api/user";

interface OLotteryListEnd extends OLotteryList {
    endTime: number;
}

export const useLottery = defineStore('lottery', {
    state() {
        let betAudio;
        let betAudio1;
        let audioUnlocked = false;
        // #ifdef H5
        betAudio = new Audio();
        betAudio1 = new Audio();
        // #endif
        // #ifdef APP
        betAudio = uni.getBackgroundAudioManager();
        betAudio1 = uni.createInnerAudioContext();
        // #endif
        betAudio.src = bie;
        betAudio1.src = ding;
        betAudio.pause();
        // betAudio1.pause();
        return {
            betAudio,
            betAudio1,
            audioUnlocked,
            tabObjs: {
                tabsel: 'all',
                list: [] as OLotteryTyp[]
            },
            BS: {} as {
                [TypCode: string]: {
                    SumBsBorder: number;
                    BsBorder: number;
                };
            },
            LotteryList: [] as OLotteryListEnd[],
            periodData: [] as OLotteryPeriod[],
            interNum: 0 as any,
            stateLoop: {} as StateLoopData
        };
    },
    getters: {
        /**
         * @returns 倒计时时间 endTime
         */
        getPeriod(store) {
            return (LotteryCode: string) => (store.LotteryList.find((s) => s.Code == LotteryCode) || {}) as OLotteryListEnd;
        },
        getTabsList(store) {
            return store.tabObjs.list;
        },
        getTabs(store) {
            const list = store.tabObjs.list.filter((x) => !!store.periodData.filter((e) => e.TypCode == x.TypCode)?.length);
            return (all = true) => (all ? [{ TypCode: 'all', Name: t('全部'), Image: '' }, ...list] : list);
        },
        getBetTabs(store) {
            if (store.LotteryList.length == 0) {
                return [];
            }
            const list = store.tabObjs.list.filter((x) => !!store.periodData.filter((e) => e.TypCode == x.TypCode)?.length);
            return (all = true) => (all ? [{ TypCode: 'hot', Name: t('热门'), Image: '' }, ...list] : list);
        },
        getPeriodTabs(store) {
            return (all = true) => {
                const obj: { id: string; childs: OLotteryPeriod[] }[] = all ? [{
                    id: 'all',
                    childs: store.periodData
                }] : [];
                store.periodData.forEach((item) => {
                    const indxe = obj.findIndex((c) => c.id == item.TypCode);
                    if (indxe > -1) {
                        obj[indxe].childs.push(item);
                    } else {
                        obj.push({ id: item.TypCode, childs: [item] });
                    }
                });
                return obj;
            };
        },
        getPeriodLis(store) {
            return store.tabObjs.tabsel == 'all' ? store.periodData : store.periodData.filter((x) => x.TypCode == store.tabObjs.tabsel) || [];
        },
        getAllPeriodLis(store) {
            const periodData = store.periodData || [];

            // 找到热门项
            const popularItems = this.LotteryList.filter((x) => x.IsPopular);
            const popularPeriodData = popularItems.map((item) => periodData.find((p) => p.LotteryCode === item.Code)).filter(Boolean) as typeof periodData; // 过滤掉找不到的
            popularPeriodData.forEach((x) => {
                x.Hot = true;
            });

            // 先把热门放第一组
            const result: { Name: string; Code: string; list: typeof periodData }[] = [];
            if (popularPeriodData.length > 0) {
                result.push({
                    Name: t('热门'),
                    Code: 'hot',
                    list: popularPeriodData
                });
            }

            // 根据 LotteryList 的 TypeCode 分组 periodData
            const typeCodeMap: Record<string, { Name: string; list: typeof periodData }> = {};
            const tab = this.getTabs(false);
            this.LotteryList.forEach((lottery) => {
                const groupKey = lottery.TypCode;

                const matchPeriod = periodData.find((p) => p.LotteryCode === lottery.Code);
                if (!matchPeriod) return;
                if (!typeCodeMap[groupKey]) {
                    typeCodeMap[groupKey] = {
                        Name: tab.find((x) => x.TypCode == groupKey)?.Name || '', // 没名字就用 TypeCode
                        Code: groupKey,
                        list: []
                    };
                }
                typeCodeMap[groupKey].list.push(matchPeriod);
            });

            // 把分组结果追加到 result
            const sortedGroups = tab.map((t) => typeCodeMap[t.TypCode]).filter(Boolean);
            result.push(...sortedGroups);
            return result;
        },
        getBS() {
            //  SumBsBorder: number
            // BsBorder: number;
            return (TypCode: string) => this.periodData.find((x) => x.TypCode == TypCode);
        }
    },
    actions: {
        playAudio() {
            const mTData = useLotteryData();
            if (mTData.butAudio) {
                // #ifdef H5
                (this.betAudio as unknown as HTMLAudioElement).currentTime = 0.01;
                // #endif
                // #ifdef APP
                this.betAudio.volume = 1
                this.betAudio.seek(0.01);
                // #endif
                this.betAudio.play();
            }
        },
        playAudio1() {
            // #ifdef H5
            (this.betAudio1 as unknown as HTMLAudioElement).currentTime = 0.01;
            // #endif
            // #ifdef APP
            this.betAudio1.volume = 1
            this.betAudio1.seek(0.01);
            // #endif
            this.betAudio1.play();
        },
        unlockAudio() {
            if (this.audioUnlocked) return
            // #ifdef H5
            (this.betAudio1 as unknown as HTMLAudioElement).muted = true;
            this.betAudio1.play().then(() => {
                this.betAudio1.pause();
                (this.betAudio1 as unknown as HTMLAudioElement).currentTime = 0;
                (this.betAudio1 as unknown as HTMLAudioElement).muted = false;
            }).catch(() => {
                // 忽略 AbortError / NotAllowedError
            });
            // #endif
            // #ifdef APP
            this.betAudio1.volume = 0
            this.betAudio1.play()
            // this.betAudio1.pause()
            // this.betAudio1.seek(0)
            // this.betAudio1.volume = 1
            // #endif
            this.audioUnlocked = true
        },
        async apiLotteryPeriod(bool = false) {
            console.log(1231231231)
            if (!this.periodData.length || bool) {
                this.periodData = (await lotteryPeriod())?.data?.Periods || [];
            }
            return this.periodData;
        },

        async startAnimeCountDown(seep = { time: 5, loop: 0, BS: true }, period = true) {
            this.stopAnimeCountDown();
            // 防止 await 期间 onShow 重入导致多条定时器链路并存
            const runId = Symbol();
            (this as any)._runId = runId;
            try {
                const res = (await lotteryList()) || [];
                // 若在 await 期间已有更新的调用接管，则直接退出
                if ((this as any)._runId !== runId) return this.stopAnimeCountDown.bind(this);
                if (res.length) {
                    this.LotteryList = res.map((x) => {
                        return {
                            ...x,
                            endTime: (x.CountDown || 0) * 1000 + new Date().getTime()
                        };
                    });
                    const minTime = Math.min(3 * 60, ...this.LotteryList.map((x) => x.CountDown));
                    // console.log(this.tabObjs.list);
                    // 保证至少 5s 后再拉取，防止 CountDown 为负时立即无限循环
                    const nextTime = Math.max(5000, (minTime + seep.time) * 1000);
                    this.tabObjs.list.filter((x) => !!this.periodData.filter((e) => e.TypCode == x.TypCode)?.length);
                    if (period && minTime > 0) {
                        this.apiLotteryPeriod(true);
                    }
                    this.interNum = setTimeout(() => {
                        this.startAnimeCountDown(undefined, period);
                    }, nextTime);
                }
            } catch (error) {
                if (seep.loop < 3) {
                    seep.loop++;
                    this.interNum = setTimeout(() => {
                        this.startAnimeCountDown(seep, period);
                    }, 500);
                }
            }
            return this.stopAnimeCountDown.bind(this);
        },
        stopAnimeCountDown() {
            if (this.interNum) {
                clearTimeout(this.interNum);
                this.interNum = 0;
            }
        },

        async apiLotteryTaps() {
            //分类
            if (this.tabObjs.list.length) {
                return;
            }
            const res = await lotteryTypList();
            if (res?.status?.Code == 'ES_1000') {
                this.tabObjs.list = res.data || [];
            }
        },
        async apiLotteryTrendPlay(typeCode: string, lotteryCode: string, Idx: number, size: number = 50, startAt: any = undefined, endAt: any = undefined) {
            const x = await lotteryListOdd(typeCode, lotteryCode)
            let re = []
            if (x.status.Code == 'ES_1000') {
                // 2. 处理数据 + 添加防御性检查
                const result = x.data
                    .filter(item => item?.PlayType?.includes("BS"))  // 检查 PlayType 是否存在
                    .reduce(
                        (acc, item) => {
                            item?.PalySubType?.forEach(subType => {      // 检查 PlaySubType
                                subType?.PlayCodeOdd?.forEach(odd => {     // 检查 PlayCodeOdd
                                    if (odd?.PlayCode && odd?.Name) {
                                        acc.playCodeMap[odd.PlayCode] = odd.Name;
                                    }
                                });
                            });
                            acc.PlayCodes = Object.keys(acc.playCodeMap)
                            return acc;
                        },
                        { playCodeMap: {}, PlayCodes: [] }  // 初始值
                    );
                // 3. 解构结果（确保默认值）
                const { playCodeMap = {}, PlayCodes = [] } = result;
                // 2. 获取期数数据
                const res = await periodTrendPlay({
                    PlayCodes: PlayCodes,
                    LotteryCode: lotteryCode,
                    Page: { Idx: Idx, Size: size },
                    StartAt: startAt,
                    EndAt: endAt
                })

                res.Data.map(period => {
                    // 先处理所有 WinCodes
                    const processedCodes = period.WinCodes?.map((winCode: string) => {
                        if (winCode.startsWith("LUK28_BS_")) {
                            const code = winCode.replace("LUK28_BS_", "");
                            const parts = code.split("_");
                            if (parts.length === 2) {
                                const part1 = playCodeMap[`LUK28_BS_${parts[0]}`] || parts[0];
                                const part2 = playCodeMap[`LUK28_BS_${parts[1]}`] || parts[1];
                                return {
                                    type: "composite",
                                    value: part1 + part2,
                                    parts: [parts[0], parts[1]]
                                };
                            }
                        }
                        return {
                            type: "basic",
                            value: playCodeMap[winCode] || winCode,
                            part: winCode.replace("LUK28_BS_", "")
                        };
                    });
                    // 过滤掉被复合玩法包含的基础玩法
                    const finalCodes = processedCodes.filter(current => {
                        if (current.type === "basic") {
                            // 检查这个基础玩法是否被某个复合玩法包含
                            return !processedCodes.some(item =>
                                item.type === "composite" &&
                                item.parts.includes(current.part))
                        }
                        return true;
                    }).map(item => item.value);
                    re.push({
                        ...period,
                        Win: finalCodes
                    })
                })

            }
            return re
        }
    }
});

interface State extends OLotteryBetState {
    saveTime: number;
}

export interface ShareChatData {
    TypCode: string;
    LotteryCode: string;
    bet: ILotteryBetAdd;
    result: OLotteryBetAdd;
}

export const useLotteryData = defineStore('lottery_data', {
    state() {
        const butAudio = uni.getStorageSync('audio_but_play') ? uni.getStorageSync('audio_but_play') == 'true' : true;
        return {
            periodData: [] as OLotteryPeriod[],
            gamePopup: false,
            TabCode: '',
            RuledData: [] as ORuleData[],
            PlayRuledData: [] as ORuleData[],
            Intros: [] as ORuleData[],
            Intro: '',
            MaxHightest: '',
            remind: 'none' as 'start' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'none',
            oldBasket: {} as ILotteryBetAdd,
            betResult: {} as OLotteryBetAdd,
            gameState: {} as State,
            LotteryList: [] as OLotteryList[],
            rebateMap: {} as { [TypCode in string]: number },
            playLimitMap: {} as { [TypCode in string]: OPlayLimitData[] },
            playLimitSetMap: {} as { [TypCode in string]: Set<string>[] },
            maintainList: [] as OLotteryMaintain[],
            maintainLoaded: false,
            butAudio
        };
    },
    getters: {
        getTabs(store) {
            return store.LotteryList || [];
        },
        getTabPeriodData(store) {
            return store.periodData || [];
        },
        getRule(store) {
            return store.RuledData.find((x) => x.PlayTyp == store.TabCode) || ({} as ORuleData);
        },
        getRuleFromCode(store) {
            return (code: string) => {
                return store.RuledData.find((x) => x.PlayTyp == code) || ({} as ORuleData);
            }
        },
        getRules(store) {
            return store.Intros;
        },
        getRuleIntro(store) {
            return store.Intro;
        },
        getRuleMaxHightest(store) {
            return store.MaxHightest;
        },
        getRulesInfo(store) {
            return store.Intros.find((x) => x.Code == store.TabCode) || ({} as ORuleData);
        },
        getNumRule(store) {
            return (num: number, code: string) => {
                const isPlayRule = store.PlayRuledData.length > 0;
                const dataList = isPlayRule ? store.PlayRuledData : store.RuledData;

                // ✅ 根据模式决定匹配方式
                const bc = dataList.find((x) =>
                    isPlayRule ? code === x.PlayCode : code.includes(x.PlayTyp)
                ) || ({} as ORuleData);

                const lowest = +bc.Lowest || 0;
                const highest = +bc.Highest || 0;

                if (lowest || highest) {
                    if (num < lowest || num > highest) {
                        return `${t('金额范围')}${lowest}~${highest}`;
                    }
                }
                return '';
            };
        },

        getNumRuleInfo(store) {
            return (num: number, code: string) => {
                const isPlayRule = store.PlayRuledData.length > 0;
                const dataList = isPlayRule ? store.PlayRuledData : store.RuledData;

                // ✅ 根据模式决定匹配方式
                const bc = dataList.find((x) =>
                    isPlayRule ? code === x.PlayCode : code.includes(x.PlayTyp)
                ) || ({} as ORuleData);

                const lowest = +bc.Lowest || 0;
                const highest = +bc.Highest || 0;

                if (lowest || highest) {
                    if (num < lowest) {
                        return `${t('最小投注金额为')}${lowest}`;
                    }
                    if (num > highest) {
                        return `${t('最大投注金额为')}${highest}`;
                    }
                    return '';
                }
                return t('金额不在有效范围内');
            };
        },

        getLotteryItem(store) {
            return (Code: string) => store.LotteryList.find((x) => x.Code == Code);
        },
        getMaintainByLotteryCode(store) {
            return (LotteryCode: string) =>
                store.maintainList.find((x) => x.LotteryCode === LotteryCode || (x.LotteryCode == 'ALL' && LotteryCode.startsWith(x.TypCode)));
        },
        isLotteryInMaintain(store) {
            return (LotteryCode: string) =>
                store.maintainList.some((x) => x.LotteryCode === LotteryCode || (x.LotteryCode == 'ALL' && LotteryCode.startsWith(x.TypCode)));
        },
        getBetBasketJson(store) {
            const eOldBasket = JSON.parse(JSON.stringify(store.oldBasket || {}));
            const TypCode = eOldBasket?.List?.[0]?.PlayCode?.split('_')?.shift() || '';
            const LotteryCode = eOldBasket?.List?.[0]?.LotteryCode || '';

            return {
                TypCode,
                LotteryCode,
                bet: JSON.parse(JSON.stringify(store.oldBasket || {})),
                result: JSON.parse(JSON.stringify(store.betResult || {}))
            };
        }
    },
    actions: {
        upButAudio() {
            this.butAudio = !this.butAudio;
            uni.setStorageSync('audio_but_play', this.butAudio + '');
        },
        async apiTabData(bool = false) {
            if (!this.periodData.length || bool) {
                this.periodData = (await lotteryPeriod()).data?.Periods || [];
            }
            return this.periodData;
        },
        async getLiveNumber(data) {
            const res = (await imGetLiveGroup(data)) || []; //.filter((x) => x.TypCode != 'RGBALL');
            return res
        },
        async apiLotteryList(bool = false) {
            if (!this.LotteryList.length || bool) {
                // const res = ((await lotteryList())?.data || []).filter((x) => x.TypCode != 'RGBALL');

                const res = (await lotteryList()) || []; //.filter((x) => x.TypCode != 'RGBALL');

                if (res.length) {
                    this.LotteryList = res;
                }
            }
            return this.LotteryList;
        },

        // 拉取彩种维护状态：first-time 或 force=true 时请求
        async apiLotteryMaintain(force = false) {
            if (this.maintainLoaded && !force) return this.maintainList;
            try {
                const res = await lotteryState();
                if (res?.status?.Code === 'ES_1000') {
                    this.maintainList = Array.isArray(res.data) ? res.data : [];
                    this.maintainLoaded = true;
                }
            } catch (err) {
                console.error('获取彩种维护状态失败:', err);
            }
            return this.maintainList;
        },

        async apiLotteryRule(TypCode: string, Code: string, Currency = '', LiveMul?: string) {
            if (!TypCode || !Code) return;

            // 组装请求参数
            const params: any = {
                TypCode,
                LotteryCode: Code,
                Currency
            };
            if (LiveMul) params.LiveMul = LiveMul; // 仅当有值时才添加

            try {
                const { data } = await lotteryRule(params);

                this.RuledData = data?.Rules ?? [];
                this.PlayRuledData = data?.PlayRule ?? [];
                this.Intros = data?.Intros ?? [];
                this.Intro = data?.Intro ?? '';
                this.MaxHightest = data?.MaxHightest ?? '';
            } catch (err) {
                console.error('获取 lotteryRule 失败:', err);
                this.RuledData = [];
                this.PlayRuledData = [];
                this.Intros = [];
                this.Intro = '';
                this.MaxHightest = '';
            }
        },

        async apiLotteryPlayLimit(Code: string) {
            const x = await lotteryPlayLimit({
                LotteryCode: Code
            });
            if (x?.status?.Code == 'ES_1000') {
                const cfgs = Array.isArray(x.data.Cfgs) ? x.data.Cfgs : [];
                this.playLimitMap[Code] = cfgs;
                // 预先把 PlayCodes 转成 Set，避免每次点击都线性扫描 includes()
                this.playLimitSetMap[Code] = cfgs.map((group) => new Set(group.PlayCodes));
            }
        },
        checkPlayLimit(TypeCode: string, Code: string[]) {
            const groups = this.playLimitMap[TypeCode] || [];
            const setGroups = this.playLimitSetMap[TypeCode];
            return groups.some((group: OPlayLimitData, idx: number) => {
                // 统计 Code 中有多少个在 group 里
                const set = setGroups?.[idx];
                const matchCount = set
                    ? Code.filter((c) => set.has(c)).length
                    : Code.filter((c) => group.PlayCodes.includes(c)).length;
                return matchCount > group.MaxBetNum; // 至少两个命中才算限制
            });
        }
    }
});
