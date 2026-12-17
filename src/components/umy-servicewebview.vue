<template>
  <view class="w-[100%]  !h-[80vh]  bg-[white] inset-[0_0_0_0]" id="service_index_Box">
    <!-- #ifdef H5 -->

    <iframe ref="serviceIfame" class="w-[100%] !h-[80vh]  border-none overflow-hidden" :fullscreen="false" />
    <!-- #endif -->
    <!-- #ifdef APP -->
    <!-- #endif -->
  </view>
</template>

<script lang="ts">
import { onHide, onShow } from '@dcloudio/uni-app';
import {defineComponent, nextTick, onBeforeUnmount, onMounted, ref, watch, type PropType, onUnmounted} from 'vue';
import { Injecting } from '@/utils/Injecting';
import { t } from '@/i18n';

export default defineComponent({
  props: {
    data: {
      type: String
    }
  },
  setup(props, ctx) {
    let mv: PlusWebviewWebviewObject;
    const serviceIfame = ref<HTMLIFrameElement>();

    onMounted(() => {
      // #ifdef APP-PLUS
      const pages = getCurrentPages();
      const AppWebview = pages[pages.length - 1] as any;
      const wvId = AppWebview.$getAppWebview().id || AppWebview.$page.id;
      const mFWv = plus.webview.getWebviewById(wvId);
      const info = uni.getSystemInfoSync();
      const UA =
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) ' +
          'AppleWebKit/605.1.15 (KHTML, like Gecko) ' +
          'Version/18.5 Mobile/15E148 Safari/604.1';
      mv = plus.webview.create('', 'service_index_Box', { top:0.2*info.screenHeight + 'px' ,width: info.windowWidth + 'px', height: 0.8*info.screenHeight + 'px',  useragent: UA       });
      mFWv.append(mv);
      mv.loadURL(props.data);
      // #endif
    });
    watch(
        () => props.data,
        (nData) => {
          // #ifdef H5
          nextTick(() => {
            if (serviceIfame.value && nData) {
              serviceIfame.value.src = nData;
            }
          });
          // #endif
          console.log(props)
          if(props.data==""&&mv!=undefined){
            const pages = getCurrentPages();
            const AppWebview = pages[pages.length - 1] as any;
            const wvId = AppWebview.$getAppWebview().id || AppWebview.$page.id;
            const mFWv = plus.webview.getWebviewById(wvId);
            mv.close('none'); // 关闭webview，'none' 表示无动画

            mFWv.remove(mv)
            mv = undefined;
          }
        },
        { immediate: true }
    );


    return {
      serviceIfame
    };
  }
});
</script>

<style lang="scss" scoped>

</style>
