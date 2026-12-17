<template>
  <umy-theme class="venture" :type="type">
    <view class="f-col over j-s-e h-[var(--layout-page-h)] text-[#000]">

      <Head :title="$t(title)" :nav-code="navCode" @left-click="handleBack()">
        <template #left
          v-if="!(navCode == 'home' || navCode == 'vip' || navCode == 'share' || navCode == 'finances' || navCode == 'my') && !showActivity">
          <view class="p-[26rpx]">
            <nut-icon name="left" @tap="handleBack"></nut-icon>
          </view>
        </template>
        <template #left v-if="showActivity">
          <view class="p-[26rpx]">
            <nut-icon name="left" @tap="showActivity = false"></nut-icon>
          </view>
        </template>
        <template #right>
          <view v-if="navCode == 'home' && mConfig.isCOOPAGENTCRTDIRECT"
            class="whitespace-nowrap h-[100%] text-[#888] fz-15 f-row f-cc" @tap="() => { showZSKH = true }"
            :class="navCode == 'home' ? '' : 'opacity-0 pointer-events-none'">
            {{ t('直属开户') }}
          </view>
          <view v-else-if="navCode == 'share' && promoCfg?.AllowAdd"
            class="whitespace-nowrap h-[100%] fz-15 text-[var(--theme-color)] f-row f-cc" @tap="goAddPromo">
            {{ t('新增方案') }}
          </view>
          <view v-else class="whitespace-nowrap  opacity-0 pointer-events-none">
            {{ }}
          </view>
        </template>
      </Head>
      <view class="f-g p-r">
        <!-- 缓存 Tab：懒加载后始终保留 DOM，v-show 切换，各自独立 scroll-view 保留滚动位置 -->
        <template v-for="key in mountedCachedTabs" :key="key">
          <scroll-view v-show="navCode === key" scroll-y class="h-[100%] p-a w-[100%] scrollBOX"
            :show-scrollbar="false">
            <component :is="pages[key]" v-bind="currentBind" @showActivity="setShowActivity" :show="showActivity"
              @showNav="setShow" />
          </scroll-view>
        </template>
        <!-- H5 端：子页面以覆盖层 + slide 动画展示，右滑关闭覆盖层而非触发浏览器导航 -->
        <transition name="page-slide" v-if="subpageVisible">
          <view class="p-a inset-0 z-[5] subpage-overlay   w-[100%] ">
            <scroll-view scroll-y class="h-[var(--layout-nonav-view-h)] w-[100%] scrollBOX" :show-scrollbar="false">
              <component :is="pages[navCode]" v-bind="currentBind" @showActivity="setShowActivity"
                :show="showActivity" />
            </scroll-view>
          </view>
        </transition>
      </view>
      <Nav :code="navCode" :codef="shlinag" @change="(code: { id: string, name: string }) => changeNav(code)"
        v-show="!showState"></Nav>
      <coop-agent-crt-direct :visible="showZSKH" @close="() => { showZSKH = false }"></coop-agent-crt-direct>
    </view>
  </umy-theme>
</template>

<script setup lang="ts">
import { provide, ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { onBackPress, onLoad } from '@dcloudio/uni-app';
import Head from './component/head.vue';
import CoopAgentCrtDirect from './page/coopAgentCrtDirect.vue';
import Nav from './component/nav.vue';
import { pages } from './page';
import { t } from '@/i18n';
import { goBack, } from '@/utils/route';
import { useConfig, useDict } from '@/store';
import { coopRebatePromoCfgApi, type ICoopRebatePromoCfg } from '@/api/venture';
const mConfig = useConfig();

const title = ref(uni.getStorageSync<string>('venture_title') || '<t=合营大厅');
// 当前 bind 参数
const bind = ref<Record<string, any>>({})
const lastCode = ref()
const lastTitle = ref()
const showZSKH = ref(false)
const showState = ref(false)
const mDict = useDict();
const type = ref(0)
const showActivity = ref(false)
// 根据 navCode 动态绑定页面配置（可选）
const currentBind = computed(() => bind.value || {})
const navCode = ref(uni.getStorageSync<string>('venture_code') || 'home');
const shlinag = ref();
const promoCfg = ref<ICoopRebatePromoCfg>();
function goAddPromo() {
  uni.removeStorageSync('coopRebatePromoEdit');
  uni.setStorageSync('coopRebatePromoMode', 'edit');
  navCode.value = 'coopRebatePromo';
  title.value = '<t=方案信息';
}
// 需要缓存的 Tab key 列表
const cachedTabKeys = ['home', 'vip', 'share', 'finances', 'my'];
const setShow = (isShow: boolean) => {
  showState.value = isShow
}
// 已挂载的缓存 Tab（懒加载：首次访问才加入）
const mountedCachedTabs = ref<string[]>(
  cachedTabKeys.includes(navCode.value) ? [navCode.value] : []
);
function changeNav({ id, name }: { id: string; name: string }) {
  lastCode.value = id
  lastTitle.value = t(name)

  // 缓存 Tab 首次访问时才挂载
  if (cachedTabKeys.includes(id) && !mountedCachedTabs.value.includes(id)) {
    mountedCachedTabs.value.push(id);
  }
  navCode.value = id;
  title.value = t(id == 'my' ? '个人中心' : id == 'my' ? '合营大厅' : name);
}
const goPre = () => {
  if (navCode.value == 'agentRecord') {
    if (uni.getStorageSync('agentRecord') == 1) {
      if (lastCode.value != "") {
        navCode.value = lastCode.value;
        title.value = lastTitle.value;
      }
    } else {
      navCode.value = 'agentWallet';
      title.value = t('代充钱包');
    }
  } else {
    if (lastCode.value != "" && lastCode.value != undefined) {
      navCode.value = lastCode.value;
      title.value = lastTitle.value;
    } else {
      uni.setStorageSync('venture_code', 'home')
      uni.setStorageSync('venture_title', t('合营大厅'))
      navCode.value = 'home';
      title.value = t('合营大厅');
    }
  }

}
watch(() => showActivity.value, () => {
  if (showActivity.value) {
    title.value = t('合营福利');
  } else {
    title.value = t('个人中心');
  }
})
function setShowActivity(e) {
  showActivity.value = e
}

const mainTabKeys = ['home', 'vip', 'share', 'finances', 'my'];
// H5：子页面以覆盖层展示，避免浏览器右滑手势触发跨路由导航
const subpageVisible = computed(() => !mainTabKeys.includes(navCode.value));
function handleBack() {
  if (showActivity.value) {
    showActivity.value = false;
  } else if (!mainTabKeys.includes(navCode.value)) {
    // #ifdef H5
    history.go(-1)
    // #endif
    // #ifndef H5
    goPre()
    // #endif
  } else {
    goBack()
  }
}
onBackPress(() => {
  if (showActivity.value) {
    showActivity.value = false;
  } else if (!mainTabKeys.includes(navCode.value)) {
    goPre();
  } else {
    return false
  }
  return true;
});

// #ifdef H5
const handlePopState = () => {
  if (subpageVisible.value) {
    goPre(); // 右滑关闭子页面覆盖层
  }
};

// 打开子页面时推入一条历史记录，供右滑 popstate 消耗（关闭覆盖层而非导航离开）
watch(subpageVisible, (visible) => {
  if (visible) {
    history.pushState(null, '', location.href);
  }
});

onMounted(() => {
  window.addEventListener('popstate', handlePopState);
});
onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState);
});
// #endif

onLoad(() => {
  mDict.apiDict('3pm3b').then(() => {
    type.value = parseInt(mDict.option('3pm3b').find(x => x.Val == "合营")?.Code || '0')
  });
})
coopRebatePromoCfgApi().then((res) => {
  promoCfg.value = res.data;
});
provide('headTitle', title);
provide('navCode', navCode);
provide('bind', bind)
provide('shlinag', shlinag)
provide('promoCfg', promoCfg)
</script>

<style lang="scss" scoped>
.orange .text-\[\#888\] {
  color: #646464;
}

.subpage-overlay {
  background: var(--umy-bg-color, #fff);
}

.page-slide-enter-active,
.page-slide-leave-active {
  transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.page-slide-enter-from,
.page-slide-leave-to {
  transform: translateX(100%);
}
</style>
