import Bonus from './bonus.vue';
import AboutMe from './aboutMe.vue';
import gameBalance from './gameBalance.vue';
import Lang from './lang.vue';
import UserInfo from './userInfo/index.vue';
import Safe from './safe/index.vue';
import vip from './vip/index.vue';
import gameBalanceDetail from './otherGame/index.vue';
import { modifyDom } from './modify';
import Transaction from './transaction/index.vue';
import TransactionDetail from './transaction/detail.vue';
import LotteryOrder from './lotteryOrder/index.vue';
import Favorite from './favorite.vue';
import support from './support.vue';
import supportRecord from './supportRecord.vue';
import supportIntro from './supportIntro.vue';
import WithAddress from './withAddress/index.vue';
import BankList from './withAddress/BankList.vue';
import OrderReplenishment from './replenishment.vue';
import OrderReplenishmentAdd from './replenishmentAdd.vue';
import yuebao from './YuEBao/index.vue';
import withdraw from './withdraw/index.vue';
import Channel from './withdraw/Channel.vue';
import replenish from './replenish/index.vue';
import replenishOffline from './replenish/replenishOffline.vue';
import wallet from './wallet/index.vue';
import download from './download.vue';
import setting from './setting.vue';
import message from './message/index.vue';

import sportRule from './sportRule.vue'
import service from './service.vue'
import lotteryRule from './lotteryRule/index.vue';

import share from './share/index.vue';
import { recordDom } from './record';
import Term from './term/index.vue';
import help from './help/index.vue';
import feedback from './feedback.vue';
import device from './device.vue';
import deviceLock from './deviceLock.vue';
import netCheck from './netCheck.vue';
import meVip from './meVip.vue';
import vipDetail from './vipDetail.vue';
import MyRebate from './myRebate.vue';
import electricDetail from './message/electricDetail.vue';

export const menuDom = {
    Bonus,
    help,
    AboutMe,
    electricDetail,
    device,
    netCheck,
    vipDetail,
    OrderReplenishment,
    OrderReplenishmentAdd,
    MyRebate,
    feedback,
    deviceLock,
    meVip,
    setting,
    gameBalance,
    gameBalanceDetail,
    Lang,
    UserInfo,
    service,
    share,
    Safe,
    vip,
    BankList,
    ...modifyDom,
    Transaction,
    TransactionDetail,
    LotteryOrder,
    Favorite,
    WithAddress,
    yuebao,
    support,
    supportRecord,
    supportIntro,
    withdraw,
    Channel,
    replenish,
    wallet,
    download,
    replenishOffline,
    ...recordDom,
    message,
    lotteryRule,
    sportRule,
    Term
};
