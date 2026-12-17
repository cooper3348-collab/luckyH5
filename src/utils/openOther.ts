// const data =  tdGameEnter({ GameId: item.Id });
// if (data.status?.Code === 'ES_1000') {
//   // #ifdef H5
//   const mWin = window.open(data.data.Url, '_blank');
//   const timer = setInterval(() => {
//     if (mWin && mWin.closed) {
//       clearInterval(timer);
//       console.log('我关闭了');
//     }
//   }, 500);
//   // #endif
//   // #ifdef APP-PLUS
//   plus.runtime.openURL(data.data.Url);
//   // #endif

import {t} from '@/i18n';
import {goRoute} from './route';
import {useUser} from '@/store';
import {trailGame} from '@/api/third';

interface OotherGameItem extends OotherGames {
    backUrl?: string;
}

export const openOther = (item: OotherGameItem) => {
    const {Icon, ...data} = item;
    const pages = getCurrentPages();
    const current = pages[pages.length - 1] as any;
    uni.setStorageSync('gameBackUrl', {
        path: current.$page.path || current.route,
        query: current.$page.options
    });
    const mUser = useUser();
    if (data.Id || data.Id == 0) {
        if (data.PlatformCode == 'PGMI') {
            if (data.Id > 0) {
                uni.setStorageSync('PGMIID', data.Id);
                uni.setStorageSync('UNIPGMIDATA', data);
                if (!mUser.isLogin) {
                    mUser.popupSign('in');
                    return;
                }
            }
        } else {
            uni.removeStorageSync('PGMIID');
            uni.removeStorageSync('UNIPGMIDATA');
        }
        const gameObject = uni.getStorageSync('gameDemo');

        if (data.ParentCode == 'PGMI' && data.Id <= 0) {
            trailGame({
                GameId: gameObject.GameId,
                Account: gameObject.Account,
                ID: gameObject.ID,
                Answer: gameObject.Answer
            }).then((res) => {
                if (res.status.Code == 'ES_1000') {
                    uni.setStorageSync('PGMIACCOUNT', res.Account);
                    uni.setStorageSync('PGMIGAMEDATA', res);
                    setTimeout(() => {
                        goRoute('/pages/game/index', data);
                    }, 200);
                } else {
                    uni.removeStorageSync('PGMIID');
                    uni.removeStorageSync('UNIPGMIDATA');
                    mUser.popupSign('');
                    uni.showToast({title: res.status.Msg, icon: 'none'});
                }
            });
            return;
        }
        goRoute('/pages/game/index', data);
    } else {
        uni.showToast({
            title: t('游戏数据异常！'),
            mask: true
        });
    }
};
