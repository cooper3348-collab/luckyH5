<template>
  <umy-popup
    :modelValue="mUser.getService"
    @update:modelValue="(bool: boolean)=>bool?undefined:mUser.showService=false"
    popup-parent-class="!bg-[#00000000]"
    :z-index="4003"
    popupClass="bg-[linear-gradient(rgb(255,255,255)0%,rgb(235,243,255)100%)] rounded-[24rpx] service "
  >

    <div class="w-[100%] f-col f-a-c w-[644rpx]">
      <view class="fz-18 text-[#000]">{{ $t('客服中心') }}</view>
      <umy-img class="w-[100%] mt-[20rpx]" src="/src/static/home/service_bg.png" />
      <view
        class="fz-14 f-row f-a-c border border-[#ebebeb] w-[calc(100%-40rpx)] mx-[20rpx] mt-[20rpx] p-[20rpx] rounded-[16rpx]"
        :key="item"
        v-for="(item, index) in list"
      >
        <view class="w-[48rpx]">
          <umy-loadingimg
              class="w-[48rpx] h-[48rpx] f-s f-row f-a-c rounded-full"
              style="background-color: #fff0"
              mode="object-fit:scale-down"
              :src="imgSrc(item.Head || deHead)"
              fit="objectFit:scale-down"
          >
            <template #loading>
              <umy-img :src="`@/static/chat/head/1.png`" class="w-[48rpx] h-[48rpx]"/>
            </template>
            <template #error>
              <umy-img :src="`@/static/chat/head/1.png`" class="w-[48rpx] h-[48rpx]"/>
            </template>
          </umy-loadingimg>
        </view>
        <view class="text-[#000] ml-[10rpx]">
          {{ item.Name }}
        </view>
        <view class="ml-auto bg-[var(--theme-color)] rounded-[8rpx] text-[#fff] px-[30rpx] py-[6rpx]" @tap="goService(item)">{{ $t('联系') }}</view>
      </view>
    </div>
    <umy-modal></umy-modal>
  </umy-popup>
  <nut-popup
      popup-name="mulPop"
      :visible="showService"
      @update:visible="(v) =>closeService(v)"
      :z-index="10000"
      round
      position="bottom"
  >
    <umy-servicewebview :data="url" v-if="showService"/>
  </nut-popup>
</template>
<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'service-popup'
});
</script>

<script setup lang="ts">
import { useConfig, useUser, useWebview } from '@/store';
import { customerList } from '@/api/user';
import {nextTick, onMounted, ref, watch} from 'vue';
import {t} from "@/i18n";
import {goRoute} from "@/utils/route";
import {imgSrc} from "@/api/axios";
const props=defineProps({
  type: {
    type: Number,
    default: 0
  },
});
const mUser = useUser();
const url=ref('')
const mConfig=useConfig()
const showService=ref(false)
const deHead=ref('')
const list = ref();
const lastCustomerListAt = ref<Record<number, number>>({})

function getCustomerList(){
  const roleTyp = Number(props.type || 0)
  const now = Date.now()
  if (now - (lastCustomerListAt.value[roleTyp] || 0) < 5000) return
  lastCustomerListAt.value[roleTyp] = now
  customerList({RoleTyp:props.type}).then((res) => {
    list.value = res;
  });
}

onMounted(()=>{
  deHead.value = mConfig.getSys("LIVE_ROOM_ROBOT_NAME_AVATAR")
})
// 悬浮球首次被点开才拉取客服列表，而不是组件常驻挂载就请求
watch(()=>mUser.getService, (v) => {
  if (v) getCustomerList()
})
watch(()=>props.type, ()=>{
  if (mUser.getService) getCustomerList()
})
function closeService(value:boolean){
  console.log(value)
  if(!value){
    url.value=""
    nextTick(()=>{
      setTimeout(()=>{
        showService.value=value
      },200)
    })
  }


}
const goService = (item:any) => {
  if(item.Typ==2){
    const separator = item.UrlOrJs.includes('?') ? '&' : '?'
    let userId=""
    if(mUser.isLogin){
      userId=mUser.user.Id+""
    }else{
      userId=uni.getDeviceInfo().deviceId||""
    }
    url.value = `${item.UrlOrJs}${separator}user_id=${userId}&user_name=${userId}`
    showService.value=true
  }else{
    goRoute({
      url: '/pages/chat/chat',
      query: { Code: item.UserAccount, Name: item.Name || t('好友'), Type: 'friend' }
    });
  }
};
</script>

<style lang="scss" scoped>
.service {
  background-color: unset !important;
}
</style>
