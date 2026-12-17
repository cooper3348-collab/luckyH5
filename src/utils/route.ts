import qs from 'qs';
import { useLotteryData, useOther, useUser } from "@/store";
import sharePopup from "@/pages/view/share/popup.vue";
export async function goRoute(url: string | { url: string; query?: Record<string, boolean | string | number | undefined> }, query?: Record<string, any>) {
    let querystr = qs.stringify(query || {});
    if (typeof url == 'object') {
        if (url.query) {
            querystr = qs.stringify(url.query, {
                encode: false
            });
        }
        url = url.url;
    }
    const goUrl = url + (querystr ? '?' + querystr : '')

    // 提取 LotteryCode 参数
    const match = goUrl.match(/[?&]LotteryCode=([^&]+)/)
    const lotteryCode = match ? decodeURIComponent(match[1]) : ''

    // ✅ 仅当是 LUK28 开头的彩种时才执行
    if (
        goUrl.includes("/oddbet") &&
        lotteryCode.startsWith("LUK28") &&
        !goUrl.includes("Mul=")
    ) {
        const mUser = useUser()
        if (mUser.isLogin) {
            const mOldLottery = useLotteryData();
            const lotteryItem = mOldLottery.getLotteryItem(lotteryCode);
            if ((lotteryItem?.ImGroupCode || []).length != 0) {
                mUser.showOddMul = true
                mUser.showMulCode = lotteryCode // 动态设置，例如 LUK28_002
                return
            }
        } else {
            mUser.popupSign('in')
            return
        }

    }

    // ✅ 跳转充值页前先判断是否有待处理提示（缺手机号/姓名/提现账户等），有则弹窗代替跳转
    if (/[?&]name=replenish(&|$)/.test(goUrl)) {
        const mUser = useUser()
        if (!mUser.isLogin) {
            return
        }
        await mUser.apiRechargeInfo()
        if (mUser.mess) {
            mUser.showMess = true
            return
        }
    }
    uni.navigateTo({
        url: goUrl,
        animationDuration: 200,
        animationType: 'slide-in-left'
    });
}

export async function goReplace(url: string | { url: string; query?: Record<string, boolean | string | number | undefined> }, query?: Record<string, any>) {
    let querystr = qs.stringify(query || {});
    if (typeof url == 'object') {
        if (url.query) {
            querystr = qs.stringify(url.query, {
                encode: false
            });
        }
        url = url.url;
    }
    const goUrl = url + (querystr ? '?' + querystr : '')

    // 提取 LotteryCode 参数
    const match = goUrl.match(/[?&]LotteryCode=([^&]+)/)
    const lotteryCode = match ? decodeURIComponent(match[1]) : ''

    // ✅ 仅当是 LUK28 开头的彩种时才执行
    if (
        goUrl.includes("/oddbet") &&
        lotteryCode.startsWith("LUK28") &&
        !goUrl.includes("Mul=")
    ) {
        const mUser = useUser()
        if (mUser.isLogin) {
            const mOldLottery = useLotteryData();
            const lotteryItem = mOldLottery.getLotteryItem(lotteryCode);
            if ((lotteryItem?.ImGroupCode || []).length != 0) {
                mUser.showOddMul = true
                mUser.showMulCode = lotteryCode // 动态设置，例如 LUK28_002
                return
            }
        } else {
            mUser.popupSign('in')
            return
        }
    }

    // ✅ 跳转充值页前先判断是否有待处理提示（缺手机号/姓名/提现账户等），有则弹窗代替跳转
    if (/[?&]name=replenish(&|$)/.test(goUrl)) {
        const mUser = useUser()
        if (!mUser.isLogin) {
            return
        }
        await mUser.apiRechargeInfo()
        if (mUser.mess) {
            mUser.showMess = true
            return
        }
    }

    uni.redirectTo({
        url: goUrl,
        animationDuration: 200,
        animationType: 'slide-in-left'
    });
}

export function goBack(delta = 1) {
    uni.navigateBack({ delta }).catch(() => {
        // #ifdef APP
        uni.reLaunch({ url: '/pages/view/index' });
        // #endif
        // #ifdef H5
        uni.redirectTo({ url: '/pages/view/index' });
        // #endif
    });
}

export function goBackUrl(url: string) {
    // #ifdef APP
    uni.reLaunch({ url: url });
    // #endif
    // #ifdef H5
    uni.redirectTo({ url: url });
    // #endif
}


