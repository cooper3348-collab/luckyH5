<template>
  <umy-theme class="home text-[#000]" :show="mConfig.getView!='ME'" :bar-color="'#f4f6fa'">
    <view-head v-if="!(mTheme.isElectricFamily&&mConfig.getView=='ME')"/>
    <view  v-if="hasNetWorkPerMission" >
      <view class="test" :class="(mConfig.isNavName!='CUSTOMHOME')?'h-[0px] overflow-hidden':''">
        <Home/>
      </view>
      <view class="test" v-if="visited.TAB0" :class="mConfig.isNavName!='TAB0'?'h-[0px] overflow-hidden':''">
        <TAB0/>
      </view>
      <view class="test" v-if="visited.TAB3" :class="(mConfig.isNavName!='TAB3'&&mConfig.isNavName!='TAB8')?'h-[0px] overflow-hidden':''">
        <TAB3/>
      </view>
      <view class="test" v-if="visited.TAB4" :class="(mConfig.isNavName!='TAB4'&&mConfig.isNavName!='TAB5'&&mConfig.isNavName!='TAB6')?'h-[0px] overflow-hidden':''">
        <TAB4/>
      </view>
      <view class="test" v-if="visited.TABFAXIAN" :class="(mConfig.isNavName!='TABFAXIAN')?'h-[0px] overflow-hidden':''">
        <TABFAXIAN/>
      </view>
      <view class="test" v-if="visited.TABKEFU" :class="(mConfig.isNavName!='TABKEFU')?'h-[0px] overflow-hidden':''">
        <TABKEFU/>
      </view>
      <view class="test overflow-hidden" v-if="first" :class="(mConfig.isNavName!='ME')?'h-[0px] ':''">
        <ME/>
      </view>
    </view>

    <view-nav ></view-nav>
  </umy-theme>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import {useConfig, useOther, useTheme, useUser} from '@/store';
import viewNav from '@/pages/view/nav.vue';
import { defineComponent, nextTick, reactive, ref, watch } from 'vue';
import {viewPage, viewPageProxy} from '@/pages/view/';
import { onLoad, onShow } from '@dcloudio/uni-app';
import viewHead from '@/pages/view/head.vue';
import {getHomeSelf} from "@/api/bigStage";
import Home from "@/pages/view/home/home01/index.vue";
import { useAppNetworkReady } from '@/hooks/useAppNetworkReady';

export default defineComponent({
  computed: {
    viewPageProxy() {
      return viewPageProxy
    }
  },
  components: {Home, viewHead, viewNav, ...viewPage },
  setup() {
    const mConfig = useConfig();
    const mTheme = useTheme();
    const mUser = useUser();
    const { hasNetWorkPerMission, getData, startPolling, retryNow } = useAppNetworkReady();
    const first=ref(false)
    // 非首页 tab 首次切入才挂载，挂载后不卸载（与 APP 侧 pages/view/index.vue 的策略保持一致）。
    // 之前这里是无条件渲染全部 tab：首屏会在 hasNetWorkPerMission 翻 true 的那一帧同步创建
    // 6 套页面树，并触发它们各自的 onMounted 请求（娱乐城 gameList、活动列表等），
    // 这些数据与首屏无关却会抢带宽和主线程。
    const visited = reactive({ TAB0: false, TAB3: false, TAB4: false, TABFAXIAN: false, TABKEFU: false });
    onLoad((options) => {
      // setNav(options.nav || 'CUSTOMHOME');
      if(mConfig.isNavName=='ME'){
        first.value=true
      }
      // #ifdef APP
      // 非首次启动（如 logout 后 reLaunch）：直接放过渲染，避免等待
      // apiSys('LOGO_CONFIG') 返回造成 1-2 秒空白，数据在后台异步刷新
      const isFirstLoadApp = !uni.getStorageSync('hasLoadedBefore');
      hasNetWorkPerMission.value = !isFirstLoadApp;

      uni.onNetworkStatusChange(() => {
        retryNow();
      });

      uni.getSystemInfo({
        success(system) {
          const isIOS = system.platform === 'ios';
          if (isIOS && isFirstLoadApp) {
            startPolling(); // ✅ 仅 iOS App 且首次加载轮询
          } else {
            getData();
          }
        },
        fail() {
          getData(); // fallback
        }
      });
      // #endif
      // #ifndef APP
      getData();
      // #endif
    });

    const image=ref('-1')
    onShow(() => {
      retryNow();
    });
    watch(()=>mUser.user.Id,()=>{
      if(mUser.isLogin){
        getHomeSelf().then((res) => {
          image.value=res.data.Image
        })
      }else{
        image.value='-1'
      }
    })
    watch(()=>mConfig.isNavName,()=>{
      if(mConfig.isNavName=='ME') {
        first.value = true
      }else if(mConfig.isNavName=='CUSTOMHOME'){
        mConfig.ElectricNavName = '<t=大厅';
      }else if(mConfig.isNavName=='TABKEFU'){
        mConfig.ElectricNavName = '<t=客服';
      }else if(mConfig.isNavName=='TABFAXIAN'){
        mConfig.ElectricNavName = '<t=发现';
      }else if(mConfig.isNavName=='TAB3'||mConfig.isNavName=='TAB8'){
        mConfig.ElectricNavName = '<t=优惠活动';
      }
      if (mConfig.isNavName == 'TAB0') visited.TAB0 = true
      else if (mConfig.isNavName == 'TAB3' || mConfig.isNavName == 'TAB8') visited.TAB3 = true
      else if (mConfig.isNavName == 'TAB4' || mConfig.isNavName == 'TAB5' || mConfig.isNavName == 'TAB6') visited.TAB4 = true
      else if (mConfig.isNavName == 'TABFAXIAN') visited.TABFAXIAN = true
      else if (mConfig.isNavName == 'TABKEFU') visited.TABKEFU = true
      mConfig.popupNotices()
    },{immediate:true})
    return { mUser, mConfig,mTheme, imgSrc,first, visited, hasNetWorkPerMission,image };
  }
});
</script>

<style lang="scss" scoped>
.info_bg{
  background-image: linear-gradient(to top, #762cde, #dbe1f0);
}
</style>
