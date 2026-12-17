let page;
// #ifdef APP-PLUS
import PageHome from './home.vue';
import PageFriend from './friend.vue';
import PageGroup from './group.vue';

page = {
  PageHome,
  PageFriend,
  PageGroup,
};
// #endif


// #ifdef H5
import { defineAsyncComponent } from 'vue';

page = {
  PageHome: defineAsyncComponent(() => import('./home.vue')),
  PageFriend: defineAsyncComponent(() => import('./friend.vue')),
  PageGroup: defineAsyncComponent(() => import('./group.vue')),
};
// #endif
// 非 APP 平台，异步导入，利用动态加载优化性能

export default page;
