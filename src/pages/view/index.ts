import { CUSTOMHOME } from './home';
import ME from './me/index.vue'; // 我的
import TAB0 from './sports/index.vue'; // '体育'
import TAB1 from '../chat/index.vue'; // '聊天'
import TAB2 from './draw/index.vue'; // '开奖'
import TAB3 from './activity/index.vue'; // '活动'
import TAB4 from './casino/index.vue'; // '记录'
import TAB5 from './casino/index.vue'; // '娱乐城'
import TAB6 from './casino/index.vue'; // '充值'
import TAB7 from './share/index.vue'; // '分享'
import TAB8 from './activity/index.vue'; // '优惠'
import TAB9 from './records/index.vue'; // '注单'

import TABFAXIAN from '@/pages/view/dynamic/index.vue';
import TABKEFU from '@/pages/view/service/index.vue';
import Home01 from "@/pages/view/home/home01/index.vue";

export const viewPage = {
  ...CUSTOMHOME,
  ME,
  TAB0,
  TAB1,
  TAB2,
  TAB3,
  TAB4,
  TAB5,
  TAB6,
  TAB7,
  TAB8,
  TAB9,

  TABFAXIAN,
  TABKEFU
};
const _CUSTOMHOME = {
  THEME_CODE_06: Home01,
  THEME_CODE_07: Home01,
  THEME_CODE_08: Home01,
  THEME_CODE_09: Home01,
  THEME_CODE_10: Home01,
}
const _VIEW_PAGE = {
  ..._CUSTOMHOME, // THEME_CODE_06 ~ THEME_CODE_10
  ME,
  TAB0,
  TAB1,
  TAB2,
  TAB3,
  TAB4,
  TAB5,
  TAB6,
  TAB7,
  TAB8,
  TAB9,
  TABFAXIAN,
  TABKEFU
};

export const viewPageProxy = new Proxy(_VIEW_PAGE, {
  get(target, key, receiver) {
    const k = String(key);

    // 如果存在就返回
    if (Object.prototype.hasOwnProperty.call(target, k)) {
      return target[k];
    }

    // 其他全部走默认
    console.log(`[viewPageProxy] 未找到 ${k}，使用默认组件`);
    return Home01;
  }
});
