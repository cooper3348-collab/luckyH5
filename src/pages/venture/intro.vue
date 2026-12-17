<template>
  <umy-theme>
    <scroll-view :scroll-y="true" class="f-col over j-s-e h-[var(--layout-page-h)] text-[#000]" :show-scrollbar="false">
      <Head :title="$t(title)" :index="20">
        <template #left>
          <view class="w-[90rpx] h-[90rpx] f-row f-cc">
            <nut-icon name="left" @tap="uni.navigateBack()"></nut-icon>
          </view>
        </template>
        <template #right >
          <view class="text-[#3f4451] fz-15 whitespace-nowrap mr-[27rpx] opacity-0 pointer-events-none" >{{t('合营制度')}}</view>
        </template>
      </Head>
      <view :scroll-y="true" class="flex-1 h-full">
        <umy-img :src="imgSrc(data)" class="w-[100%] pointer-events-none" mode="widthFix" v-if="data"></umy-img>
      </view>

    </scroll-view>
  </umy-theme>
</template>

<script setup lang="ts">
import {nextTick, ref} from 'vue';
import Head from './component/head.vue';
import { t } from '@/i18n';
import {goBack, goRoute} from '@/utils/route';
import { useUser } from '@/store';
import { onShow } from '@dcloudio/uni-app';
import { coopIntro } from '@/api/coop';
import {imgSrcReplace, showHtml} from '@/utils/imgSrcReplace';
import { imgSrc } from '@/api/axios';

const title = ref('<t=合营制度');
// const items = [
//   { id: 'Telegram', text: '344543', iocn: 'src/static/venture/v_1.png' },
//   { id: '旺旺', text: '344543', iocn: 'src/static/venture/v_2.png' },
//   { id: '旺旺下载', text: '344543', iocn: 'src/static/venture/v_3.png' }
// ];

// const mUser = useUser();
const data = ref<any>({});
onShow(() => {
  coopIntro().then((x) => {
    data.value = x.data.Image;
  });

});
</script>

<style lang="scss" scoped>
.bgbox {
  background: linear-gradient(90deg, #933cf0, #d783fa);
}

.bgCBox {
  background: linear-gradient(0deg, #933cf0, #d783fa);
}
.borderBox {
  border: 2rpx solid #933cf0;
  border-radius: 30px;
}
</style>
