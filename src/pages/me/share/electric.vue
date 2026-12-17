<template>
  <view class="f-col over j-s-e h-[var(--layout-page-h)] text-[#000]">

    <Head :title="title" @left-click="back()" v-show="!showList">
      <template #left>
        <view class="w-[90rpx] h-[90rpx] f-row f-cc">
          <nut-icon name="left" @tap="goPre"></nut-icon>
        </view>
      </template>
    </Head>
    <view class="f-g p-r">
      <scroll-view scroll-y class="h-[100%] p-a w-[100%] scrollBOX" :show-scrollbar="false">
        <component :is="pages[navCode]" @show="setShow" @showList="setShowList" />
      </scroll-view>
    </view>
    <Nav :code="navCode" @change="(code: { id: string, name: string }) => changeNav(code)" v-show="!showState"></Nav>
  </view>
</template>

<script setup lang="ts">
import { provide, ref } from 'vue';
import Head from './component/head.vue';
import Nav from './component/nav.vue';
import { pages } from './page';
import { goBack } from '@/utils/route';
const navCode = ref('share');
import { t } from '@/i18n';
const title = ref(t('邀请好友'));
const lastCode = ref()
const lastTitle = ref()
const showState = ref(false)
const showList = ref(false)
function changeNav({ id, name }: { id: string; name: string }) {
  lastCode.value = id
  lastTitle.value = t(name)
  navCode.value = id;
  title.value = t(name);

}
const setShow = (isShow: boolean) => {
  showState.value = isShow
}
const setShowList = (isShow: boolean) => {
  showList.value = isShow
  showState.value = isShow
}
const goPre = () => {
  console.log('lastCode.value', navCode.value)
  if (navCode.value != 'descDetail') {
    back()
  } else if (lastCode.value != "") {
    navCode.value = lastCode.value;
    title.value = lastTitle.value;
  }

}

const back = () => {
  uni.navigateBack();
}
provide('shareHeadTitle', title);
provide('shareNavCode', navCode);
</script>

<style lang="scss" scoped></style>
