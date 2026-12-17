import home from './home.vue';
import childlist from './childlist.vue';
import finances from './finances.vue';
import share from './share.vue';
// import announcement from './announcement_g.vue';
import my from './my.vue';
import vip from './vip.vue';
import vipDetail from './vipDetail.vue';
import vipRebate from './vipRebate.vue';
import coopHelpOrderPage from './coopHelpOrderPage.vue';
import activationRecord from './activationRecord.vue';
import CommissionRecord from './commissionRecord.vue';
import agentRecord from './agentRecord.vue';
import agentWallet from './agentWallet.vue';
import finance from './finance.vue';
import MemberReport from './memberReport.vue';
import coopRebatePromo from './coopRebatePromo.vue';
export const pages = { home, finance, finances, share, my, vip,vipDetail, vipRebate, coopHelpOrderPage, MemberReport, activationRecord, CommissionRecord, agentRecord, agentWallet, coopRebatePromo } as any;

export const navTabs = [
  { name: '<t=首页', id: 'home', badge: null, imgs: ['src/static/venture/nav/home1.png', 'src/static/venture/nav/home.png'] },
  { name: '<t=会员', id: 'vip', badge: null, imgs: ['src/static/venture/nav/vip1.png', 'src/static/venture/nav/vip.png'] },
  { name: '<t=财务', id: 'finances', badge: null, imgs: ['src/static/venture/nav/cw1.png', 'src/static/venture/nav/cw.png'] },
  { name: '<t=推广', id: 'share', badge: null, imgs: ['src/static/venture/nav/ewm1.png', 'src/static/venture/nav/ewm.png'] },
  {
    name: '<t=我的', id: 'my', badge: {
      value: 1,
      dot: false,
      hidden: false
    }, imgs: ['src/static/venture/nav/my.png', 'src/static/venture/nav/my1.png']
  }
];
