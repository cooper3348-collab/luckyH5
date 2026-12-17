<template>
  <view :id="'umy_' + boxId" class="w-[100%] p-a h-[100%] inset-[0_0_0_0]">
    <!-- #ifdef H5 -->
    <web-view ref="webviewBox" :src="src" class="w-[100%] h-[100%] p-r z-2" :fullscreen="false" />
    <!-- <web-view  ref="webviewBox" :src="src" class="w-[100%] p-r z-10 h-[100%]" :fullscreen="false" /> -->
    <!-- <web-view ref="webviewBox" :src="'https://lucky999.io/static/vue-h5/index.html#' + src.split('#')[1]" class="w-[100%] p-r z-10 h-[100%]" :fullscreen="false" /> -->
    <!-- #endif -->
    <!-- #ifdef APP -->
    <view class="f-row f-cc w-[100%] h-[100%]">
      <!-- <uni-load-more
        status="loading"
        :contentText="{
          contentrefresh: $t('加载页面中...')
        }"
      /> -->
    </view>
    <!-- #endif -->
  </view>
</template>

<script lang="ts">
import { useWebview } from '@/store';
import { creactPostMessage } from '@/hooks/h5webview';
import { defineComponent, nextTick, onUnmounted, type PropType, ref,onMounted } from 'vue';
import { getWebView } from '@/utils/getUniView';
import {onHide, onShow} from "@dcloudio/uni-app";
/**
 * 嵌入专用
 */
export default defineComponent({
  props: { src: { type: String as PropType<`/static/${string}`>, default: '' }, pid: { type: String, required: true } },
  setup(props, _ctx) {
    const webviewBox = ref(null);
    const boxId = props.src.split('?')[0].replace(/\||\:|\/|\\|\#|\?|\.|\-|\=/g, '_');
    let webviewID = [] as string[];
    const { msg } = creactPostMessage();
    // #ifdef APP-PLUS
    const mWv = useWebview();
    let creactloading = true;
    async function creact() {
      if (!creactloading) {
        return;
      }
      creactloading = false;
      await nextTick(() => {
        const url = '_www' + props.src;
        getWebView((c) => c.__uniapp_route?.includes(props.pid)).then((x) => {
          webviewID = [];
          console.log(x)
          x.forEach((pwv, index) => {
            const ccId = boxId + Date();
            webviewID.push(ccId);
            const mv = mWv.createWv(ccId, url);
            mv.addEventListener('titleUpdate', (_) => {
              const mInfo = JSON.parse(uni.getStorageSync('WvUpDateInfo'));
              uni.removeStorageSync('WvUpDateInfo');
              console.log(mInfo)
              if (mInfo.type == 'umyInfo') {
                msg(mInfo.data);
              }
            });
            pwv.append(mv);
            mWv.init(ccId, `#umy_${boxId}`);
            mWv.show(ccId);
          });
        });
      });
    }
    onShow(()=>{
      creact().then(()=>{
        const pages = getCurrentPages();
        const AppWebview = pages[pages.length - 1] as any;
        console.log(AppWebview.route)
      })

    })
    onHide(()=>{
      webviewID.forEach((webId) => {
        mWv.remove(webId);
      });
      creactloading = true;
    })
    onUnmounted(() => {
      webviewID.forEach((webId) => {
        mWv.remove(webId);
      });
      creactloading = true;
    });
    // #endif

    // #ifdef H5
    onMounted(()=>{
      console.log( webviewBox.value)
      webviewBox.value.addEventListener('loaded', () => {
        const vhValue = window.innerHeight/ 100;
        let jsCode = `document.documentElement.style.setProperty('--umy-vh', '${vhValue}px');`;
        jsCode += `document.documentElement.style.setProperty('--width', '${window.innerWidth}'); window.dispatchEvent(new Event('resize'));`;
        webviewBox.value.evalJS(jsCode);
      });
    })
    //接收消息
    window.onmessage = (ev) => {
      if (ev.data) {
        let msgStr = '';
        if (typeof ev.data == 'string') {
          msgStr = ev.data;
        } else if (ev.data.type == 'umyInfo') {
          if (typeof ev.data.data === 'string') {
            msgStr = ev.data.data;
          } else {
            try {
              msgStr = JSON.stringify(ev.data.data);
            } catch (error) {}
          }
        }
        try {
          if (msgStr) {
            console.log('父级 h5', msgStr);
            msg(JSON.parse(msgStr));
          }
        } catch (error) {}
      }
    };
    // #endif

    return {
      webviewBox,
      boxId,
      // #ifdef H5
      showUrl: location.origin.includes('localhost')
      // #endif
    };
  }
});
</script>

<style lang="scss" scoped>
/* #ifdef H5 */
:deep(iframe) {
  position: absolute;
  width: 100% !important;
  height: 100% !important;
  border: 0;
}
/* #endif */
</style>
