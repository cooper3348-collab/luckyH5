// ✅ 新版 pageConfig：结构清晰，支持路径 + query 条件

const pageConfig = [
    { path: "/custom_home", name: "home" },
    { path: "pages/view/index", name: "home" },
    { path: "pages/view/gameDetails", name: "gameDetail" },
    { path: "/city", name: "city" },
    { path: "pages/view/lottery", name: "lottery" },
    { path: "/chat/home", name: "chatHome" },
    { path: "/me/activity", name: "activity" },
    { path: "/lotteryOpen", name: "lotteryOpen" },
    { path: "/me", name: "me" },
    { path: "/me/wallet", name: "wallet" },
    { path: "/me/recharge", name: "recharge" },
    { path: "/me/cash-out", name: "cashOut" },
    { path: "/me/cash-out/channel", name: "cashOutChannel" },
    { path: "/me/cash-out/virtual-coin-withdraw", name: "cashOutVirtual" },
    { path: "/me/cash-out/virtual-coin-address", name: "cashOutVirtualAddress" },
    { path: "/me/cash-out/digital-wallet-list", name: "cashOutDigitalAddress" },

    { path: "/me/cash-out/bank-card-list", name: "cashOutBankListType1", query: { type: "1" } },
    { path: "/me/cash-out/bank-card-list", name: "cashOutBankListType4", query: { type: "4" } },
    { path: "/me/cash-out/bank-card-list", name: "cashOutBankListType5", query: { type: "5" } },
    { path: "/me/cash-out/bank-card-list", name: "cashOutBankListType6", query: { type: "6" } },
    { path: "/me/cash-out/bank-card-list", name: "cashOutBankListType7", query: { type: "7" } },

    { path: "/me/cash-out/bank-card-add", name: "cashOutBankAddType1", query: { typ: "1" } },
    { path: "/me/cash-out/bank-card-add", name: "cashOutBankAddType4", query: { typ: "4" } },
    { path: "/me/cash-out/bank-card-add", name: "cashOutBankAddType5", query: { typ: "5" } },
    { path: "/me/cash-out/bank-card-add", name: "cashOutBankAddType6", query: { typ: "6" } },
    { path: "/me/cash-out/bank-card-add", name: "cashOutBankAddType7", query: { typ: "7" } },

    { path: "/me/recharge/third", name: "third" },
    { path: "/me/gameBalance", name: "gameBalance" },
    { path: "/me/gameBalance/detail", name: "gameBalanceDetail" },
    { path: "/me/gameBalance/transfer", name: "gameBalanceTransfer" },
    { path: "/me/yuebao", name: "yuebao" },
    { path: "/me/transfer", name: "transfer" },
    { path: "/me/index.ts", name: "withAddress" },
    { path: "/me/profile", name: "profile" },
    { path: "/me/vip", name: "vip" },
    { path: "/me/trade", name: "trade" },
    { path: "/me/favorite", name: "favorite" },
    { path: "/lotteryRecord", name: "lotteryRecord" },
    { path: "/record", name: "record" },
    { path: "/me/share", name: "share" },
    { path: "/me/download", name: "download" },
    { path: "/lotteryIndex", name: "lotteryIndex" },
    { path: "/lotteryOdd", name: "lotteryOdd" },
    { path: "/lotteryHistory", name: "lotteryHistory" },
    { path: "/lotteryRule", name: "lotteryRule" },
    { path: "/gameList", name: "gameList" },
    { path: "/game", name: "fbGame" },
    { path: "/me/activityDetail", name: "activityDetail" },
    { path: "pages/view/activity/details", name: "activityDetail" },
    { path: "/chat/chat", name: "chat" }
];
function parseUrl(path:string) {
    const [pathname, search = ''] = path.split('?');
    const params = {};
    search.split('&').forEach(kv => {
        if (!kv) return;
        const [key, val] = kv.split('=');
        params[decodeURIComponent(key)] = decodeURIComponent(val || '');
    });
    return { pathname, searchParams: params };
}
export function getPageKey(fullPath:string) {
    const { pathname, searchParams } = parseUrl(fullPath);

    for (const config of pageConfig) {
        if (config.path !== pathname) continue;

        if (!config.query) return config.name;

        let matched = true;
        for (const key in config.query) {
            if (searchParams[key] !== config.query[key]) {
                matched = false;
                break;
            }
        }

        if (matched) return config.name;
    }
    return pathname; // 没有匹配到
}

