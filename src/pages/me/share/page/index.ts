import share from './share.vue';
import desc from './desc.vue';
import detail from './detail.vue';
import descDetail from './descDetail.vue';
export const pages = { share,desc,detail,descDetail } as any;

export const navTabs = [
  { name: '<t=邀请链接', id: 'share', imgs: ['src/static/electric_purple/share_bottom.png', 'src/static/electric_purple/maf.png'] },
  { name: '<t=礼金介绍', id: 'desc', imgs: ['src/static/electric_purple/luqu.png', 'src/static/electric_purple/desc_bottom_p.png'] },
  { name: '<t=明细记录', id: 'detail', imgs: ['src/static/electric_purple/qian.png', 'src/static/electric_purple/detail_bottom_p.png'] },
];
