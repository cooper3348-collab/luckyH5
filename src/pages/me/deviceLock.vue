<script setup lang="ts">
import { t } from '@/i18n'
import { electricHead } from '@/pages/view/heads'
import {ref, nextTick, onMounted} from 'vue'
import dayjs from 'dayjs'
import { useUser,useConfig } from '@/store'
import {userDeviceLock} from "@/api/user";
const mConfig = useConfig();
const open=ref(false)
const reOpen=ref(false)
const deviceId=ref('')
const mUser=useUser()
onMounted(()=>{
  deviceId.value=uni.getDeviceInfo().deviceId
  open.value=mUser.user.IsDeviceLock
  reOpen.value=mUser.user.IsDeviceLock
})
function change(e){
  if(e!=reOpen.value){
    userDeviceLock({
      DeviceId:deviceId.value,
      Enable:e
    }).then(res=>{
      if (res.status.Code != 'ES_1000') {
        open.value=false
      }else{
        reOpen.value=e
      }
    })
  }


}
</script>

<template>
  <view class="f-col h-[100%] bg-[white]">
    <view class="f-row j-s-e mt-[39rpx] px-[26rpx] fz-14 text-[#82838e] border-b-1 border-[#f5f5f5] pb-[21rpx]">
        <view>{{$t('设备锁开关')}}</view>
        <nut-switch v-model="open" @change="change"/>
    </view>
    <view class="text-[#82838e8c] ml-[26rpx] mt-[34rpx] fz-12">
	  <text>{{$t('开启设备锁，在未验证的设备登录，需要验证')}}</text>
	  <template v-if="mConfig.getSys('DEFAULT_DEVICE_LOCK_VALID_METHOD') == 1">
	  	{{ $t('真实姓名') }}
	  </template>
	  <template v-if="mConfig.getSys('DEFAULT_DEVICE_LOCK_VALID_METHOD') == 2">
	  	{{ $t('手机号码') }}
	  </template>
	</view>
  </view>
</template>

<style lang="scss" scoped>
#captureBox {
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}
</style>
