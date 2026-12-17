<template>
  <umy-theme class="lottery text-[#000]" :show="false">
    <nut-notify class-name="BInfoNotify" />
    <!-- 顶部栏 -->
    <view class="h-[115rpx] p-r w-[100%] bg-[#f1f1f1]">
      <view class="f-row f-cc h-[100%] fz-16 font-[600]">
        {{ $t('聊天室') }}
      </view>
      <view class="p-a inset-[0_0_0_0] px-[20rpx] f-row f-a-c j-s-e h-[100%] z-1 w-[100%]">
        <view>
          <uni-icons type="arrow-left" @tap="goBack" size="46rpx" />
        </view>
        <!-- <nut-popover
          v-model:visible="showPopover"
          location="bottom-end"
          :list="actions"
          style="transform: "
          custom-class="p-f !top-[115rpx]  !left-[auto] !right-[160rpx]"
          @choose="onSelect"
        >
          <template #reference>
          </template>
        </nut-popover> -->
        <view @tap="showPopover = !showPopover">
          <uni-icons type="plusempty" size="46rpx" />
        </view>
        <div
          v-show="showPopover"
          class="p-f fz-14 right-[8rpx] rounded-[6px] p-[8rpx] top-[calc(185rpx+var(--status-bar-height))] bg-[#fff] max-w-[60vw]"
          style="box-shadow: 0px 2rpx 6rpx #aaa"
        >
          <div class="f-col">
            <!-- class="reading-[56rpx] height-[56rpx] border-bottom border-[#eee]" -->
            <nut-button custom-class="mb-[10rpx]" @tap="(showPopover = false), onSelect(act)" v-for="act in actions" :key="act.value" size="small">
              {{ act.name }}
            </nut-button>
          </div>
        </div>
      </view>
    </view>

    <!-- 内容区域：单组件动画切换 -->
    <view class="w_100 showChat page-container">
      <view class="anim-wrapper" :class="animationClass" @animationend="onAnimationEnd">
        <scroll-view scroll-y class="scroll-content page-container">
          <component :is="page[tabActive]" v-if="tabActive" />
        </scroll-view>
      </view>
    </view>

    <!-- 底部 tabBar -->
    <view class="f-row nav_bar f-a-c j-s-e w-[100%] nav-por">
      <view
        class="z-5 shadow-[0rem_-4rpx_12rpx_rgba(0,0,0,0.07)] f-row f-a-c j-s-e home-bar-navs w-[100%] pb-[var(--umy-nav-bottom)]"
        :style="{ height: navHeight }"
      >
        <view
          v-for="nav in tabBar"
          :key="nav.routeId"
          class="h-[100%] flex-1 f-col f-cc bar-nav"
          :class="{ isAct: tabActive === nav.routeId }"
          @tap="changeTab(nav.routeId)"
        >
          <umy-img class="animeImg" mode="widthFix" :src="imgSrc(nav.routeId)" />
          <text class="fz-10 pt-[11rpx] text-[var(--theme-txt-color-2)]">{{ nav.name }}</text>
        </view>
      </view>
    </view>
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent, ref, computed, watchEffect, onMounted, provide } from 'vue';
import { useChat, useConfig, useUser } from '@/store';
import page from './components/page';
import { t } from '@/i18n';
import WsChat from '@/api/im/ws';
import { useNotify } from 'nutui-uniapp/components/composables';
import { getImgUrl } from '@/utils/staticimg';
import { goReplace, goRoute } from '@/utils/route';
import { rpxToPx } from '@/utils/rpxtopx';
import { useDevice } from '@/utils/device';
import { onLoad, onShow } from '@dcloudio/uni-app';
export default defineComponent({
  methods: { getImgUrl },
  setup() {
    const mUser = useUser();
    const mChat = useChat();
    const notify = useNotify();

    const messageImg = '/static/chat/message2.svg';
    const message0 = '/static/chat/message.svg';
    const message1 = '/static/chat/message1.svg';
    const friend = '/static/chat/friend.svg';
    const friend1 = '/static/chat/friend1.svg';
    const group = '/static/chat/group.svg';
    const group1 = '/static/chat/group1.svg';

    const tabBar = [
      { name: t('消息'), routeId: 'PageHome' },
      { name: t('好友'), routeId: 'PageFriend' },
      { name: t('微群'), routeId: 'PageGroup' }
    ];
    const { isApp } = useDevice();

    type PageKey = keyof typeof page;
    const rawVal = uni.getStorageSync('ChatPageVal');
    const tabActive = ref<PageKey>(typeof rawVal === 'string' && rawVal in page ? (rawVal as PageKey) : 'PageHome');
    const imgSrc = computed(() => {
      return (routeId: string) => {
        switch (routeId) {
          case 'PageHome': {
            return tabActive.value == routeId ? message1 : mChat.isRead == 0 ? message0 : messageImg;
          }
          case 'PageFriend':
            return tabActive.value == routeId ? friend1 : friend;
          case 'PageGroup':
            return tabActive.value == routeId ? group1 : group;
        }
      };
    });
    const isIosApp = ref(false);
    // #ifdef APP
    const systemInfo = uni.getSystemInfoSync();
    if (systemInfo.platform === 'ios') {
      isIosApp.value = true;
    }
    // #endif
    const navHeight = computed(() => {
      // 如果外部传了 height，就用外部的，否则按平台给默认值
      return 'var(--layout-nav-h)';
    });
    onLoad((opt: any) => {
      if (opt.tab) {
        tabActive.value = opt.tab;
      }
    });
    // 动画类名，空或 slide-out/slide-in
    const animationClass = ref('');

    // 下一个 tab，动画结束时切换
    const nextTab = ref<PageKey | null>(null);

    watchEffect(() => {
      uni.setStorageSync('ChatPageVal', tabActive.value);
    });

    const showPopover = ref(false);
    const actions = computed(() => {
      const data: { name: string; value: number }[] = [
        { name: t('添加微友'), value: 1 },
        { name: t('添加微群'), value: 2 }
      ];
      if (mChat.createGroup) data.push({ name: t('创建微群'), value: 3 });
      return data;
    });

    function onSelect(item: any) {
      console.log('onSelect', item);
      // 跳转逻辑
      switch (item.value) {
        case 1:
          goRoute({ url: '/pages/chat/add' });
          break;
        case 2:
          goRoute({ url: '/pages/chat/add', query: { typ: 'array' } });
          break;
        case 3:
          goRoute({ url: '/pages/chat/createGroup' });
          break;
      }
    }

    function goBack() {
      const mConfig = useConfig();
      const pages = getCurrentPages();
      const last = pages[pages.length - 2] as any;
      if (last&&last.route!='pages/view/index'){
        goReplace({ url: decodeURIComponent(last.$page.fullPath) });
      } else {
        const last = uni.getStorageSync('last-home-page');
        mConfig.setNavName(last != 'TAB1' ? last || 'CUSTOMHOME' : 'CUSTOMHOME');
        // uni.reLaunch({ url: '/pages/view/index' });
        // uni.navigateBack();
      }
      // const last = uni.getStorageSync('last-home-page');
      // if (last == 'TAB1' || !last) mConfig.setNavName('CUSTOMHOME');
      // else mConfig.setNavName(last);
    }

    function changeTab(id: PageKey | string) {
      if (animationClass.value) return; // 动画中禁止切换
      if (id === tabActive.value) return;

      nextTab.value = id as PageKey;
      animationClass.value = 'slide-out';
    }

    function onAnimationEnd() {
      if (animationClass.value === 'slide-out') {
        if (nextTab.value) {
          // 延迟切换，确保动画层稳定，避免 DOM 查询异常
          tabActive.value = nextTab.value!;
          nextTab.value = null;
          animationClass.value = 'slide-in';
        }
      } else if (animationClass.value === 'slide-in') {
        animationClass.value = '';
      }
    }

    onShow(() => {
      mConfig.popupNotices()
      if (!mUser.isLogin) {
        mUser.popupSign('in');
      } else {
        console.log(uni.getStorageSync('ChatPageVal') as keyof typeof page);
        mChat.getPerm();
        if (!mChat.ws) {
          mChat.ws = WsChat();
        }
        mChat.ws?.setInfo((infoData) => {
          if (infoData.state == 0) {
            notify.warning(t(infoData.msg), {
              position: 'bottom'
            });
          } else if (infoData.state == 1) {
            notify.success(t(infoData.msg), {
              position: 'bottom'
            });
          } else {
            notify.hide();
          }
        });
        mChat.ws.open(() => {
          console.log('WS进入聊天首页初始化');
        });
        // 重置聊天首页接收逻辑问题
        const isRead = mChat.isRead; //默认有一次
        mChat.isRead = 0;
        mChat.isRead = isRead;
        mChat.ws.init((data: any) => {
          let obj: any = {};
          try {
            obj = JSON.parse(data);
          } catch (error) {
            console.log(obj);
          }
          if (obj && [3, 4].includes(obj?.MsgTyp) && obj?.ContentType > 0) {
            if(mChat.groupMsgChat.some(x=>x.Code==obj.Receiver)){
              mChat.isRead = mChat.isRead + 1;
            }

          }
        });
      }
    });

    return {
      page,
      tabActive,
      animationClass,
      changeTab,
      onAnimationEnd,
      goBack,
      tabBar,
      rpxToPx,
      navHeight,
      isIosApp,
      imgSrc,
      mChat,
      showPopover,
      actions,
      isApp,
      onSelect,
      getImgUrl
    };
  }
});
</script>

<style scoped lang="scss">
.page-container {
  height: calc(var(--layout-nonav-view-h) - var(--layout-nav-h) - 115rpx);
  overflow: hidden;
  position: relative;
}

.anim-wrapper {
  width: 100%;
  height: 100%;
}

/* 内容滑动出场动画 */
@keyframes slideOut {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(-100%);
    opacity: 0;
  }
}

/* 内容滑动入场动画 */
@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.slide-out {
  animation: slideOut 300ms forwards;
}
.slide-in {
  animation: slideIn 300ms forwards;
}

/* 底部tab固定 */
.nav-por {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 5;
}
:deep(.nut-notify) {
  color: var(--theme-n-color-2, #ffffff) !important;
  padding: 4rpx 20rpx;
  min-height: 44rpx;
}
:deep(.nut-pop) {
  background: var(--theme-n-color-2, #ffffff) !important;
}
</style>
