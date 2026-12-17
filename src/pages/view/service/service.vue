<template>
  <view class="bg-[white] w-full h-[1rpx]" />
  <scroll-view :scroll-y="true" class="w-[100%]"
    :class="Typ == 1 ? 'h-[var(--layout-view-h)]' : 'h-[var(--layout-nonav-view-h)]'" :scroll-into-view="scrollToId">
    <view class="f-col mt-[11rpx] pb-[100rpx]">
      <view v-for="(item, index) in list" class="f-row ml-[18rpx]  mr-[19rpx] mt-[20rpx] flex-1" :id="`msg-${index}`"
        :key="index">
        <umy-img src="@/static/electric_purple/service_head.png" class="w-[59rpx] h-[59rpx]"
          :class="item.IsMe ? 'opacity-0' : ''" />
        <view class="rounded-[14rpx]  f-col px-[33rpx]  flex-1  mx-[23rpx]"
          :class="!item.IsMe ? 'bg-[white]  mb-[20rpx] min-w-[450rpx] pb-[37rpx]' : 'bg-[#9331F5]  ml-[auto]'">
          <view class="fz-14 text-[#353543] leading-[1.6] break-words mt-[35rpx]" v-if="item.IsProblem">
            {{ $t('您好，很高兴为您服务，您可以') }}
            <text class="text-[#f41818]">{{ $t('直接点击下述问题') }}</text>
            {{ $t('获取帮助。') }}
          </view>
          <view v-for="(value, index) in item.List" :key="index" class="py-[10rpx] fz-14 text-[#353543] f-row f-a-c "
            :class="!item.IsProblem && !item.IsMe && !value.IsAnswer && index != item.List.length - 1 ? 'border-b-1  border-[#EFF2F7]' : ''"
            @tap="clickItem(value, item.IsProblem, item.IsMe)">
            <umy-loadingimg class="w-[60rpx] h-[60rpx] f-s f-row f-a-c rounded-full mr-[25rpx] "
              style="background-color: #fff0" mode="object-fit:scale-down" :src="imgSrc(value.Head || deHead)"
              v-if="!item.IsProblem && !item.IsMe && !value.IsAnswer" fit="objectFit:scale-down">
              <template #loading>
                <umy-img :src="`@/static/chat/head/1.png`" class="w-[60rpx] h-[60rpx]" />
              </template>
              <template #error>
                <umy-img :src="`@/static/chat/head/1.png`" class="w-[60rpx] h-[60rpx]" />
              </template>
            </umy-loadingimg>
            <view class="f-row f-a-c flex-1 break-all" v-if="!item.IsProblem && !item.IsMe">
              <view class="service-name-text" style="white-space: pre-line;">{{ value.Name }}</view>
              <nut-badge :value="value.UnreadCnt" :max="99" custom-color="red" class="ml-[auto]" />
            </view>
            <view class="text-[white] an" v-else-if="item.IsMe">{{ value.Title }}</view>
            <view
              class="text-[#af7ef3] fz-12 bg-[#f8f6f7] py-[14rpx] flex-1 pl-[17rpx] pr-[11rpx] rounded-[8rpx] f-row f-a-c"
              v-else>
              <view>{{ value.Title }}</view>
              <image src="/static/venture/service_arrow.png" class="w-[12rpx] ml-[auto]" mode="widthFix" />
            </view>
          </view>
        </view>
        <umy-loadingimg class="w-[60rpx] h-[60rpx] f-s f-row f-a-c rounded-full" style="background-color: #fff0"
          mode="object-fit:scale-down" :src="imgSrc(mUser.user.Head)" :class="item.IsMe ? '' : 'opacity-0'"
          fit="objectFit:scale-down">
          <template #loading>
            <umy-img :src="`@/static/chat/head/1.png`" class="w-[60rpx] h-[60rpx]" />
          </template>
          <template #error>
            <umy-img :src="`@/static/chat/head/1.png`" class="w-[60rpx] h-[60rpx]" />
          </template>
        </umy-loadingimg>
      </view>
    </view>
  </scroll-view>
  <nut-popup popup-name="mulPop" :visible="showService" @update:visible="(v) => closeService(v)" :z-index="10000" round
    position="bottom">
    <umy-servicewebview :data="url" v-if="showService" />
  </nut-popup>


</template>

<script setup lang="ts">
import { customerList, help, helpInfo, markRead } from '@/api/user';
import { useConfig, useUser } from '@/store';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { ref, nextTick, watch, onMounted } from 'vue';
import { imgSrc } from "@/api/axios";
import { goReplace, goRoute } from "@/utils/route";
import { t } from "@/i18n";
const list = ref();
const mConfig = useConfig()
let pollTimer: ReturnType<typeof setInterval> | null = null

const stopPolling = () => {
  if (pollTimer !== null) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}
function refreshData() {
  customerList({}).then((res1: any) => {
    list.value?.forEach((item: any) => {
      if (!item.IsProblem && !item.IsMe) {
        item.List.forEach((value: any) => {
          res1.forEach((resItem: any) => {
            if (value.ChannelId == resItem.ChannelId) {
              value.UnreadCnt = resItem.UnreadCnt
            }
          })
        })
      }
    })
  })
}
const startPolling = () => {
  stopPolling()
  pollTimer = setInterval(() => {
    refreshData()
  }, 5000)
}
const mUser = useUser();

const scrollToId = ref('')
const stateData = ref({
  top: 0
} as any)
const deHead = ref('')
const url = ref('')
const showService = ref(false)
const props = defineProps<{
  Typ: number;
}>();
const updateScroll = () => {
  stateData.value.list = list.value
  uni.setStorageSync("serviceState", stateData.value)
  // 等DOM渲染完再滚动
  nextTick(() => {
    scrollToId.value = `msg-${list.value.length - 1}`
  })
}
const onScroll = (e: any) => {
  stateData.value.top = e.detail.scrollTop
  uni.setStorageSync("serviceState", stateData.value)
}

// onMounted（独立页面场景）和 onShow/watch(isNavName)（持久挂载tab场景）可能同时判定需要加载，加标记防止重复请求
let viewDataLoaded = false
const getViewData = () => {
  if (viewDataLoaded) return
  viewDataLoaded = true
  customerList({
    IsInternal: true
  }).then((res) => {
    const temp = {
      IsMe: false,
      IsProblem: false,
      List: res,
      UnreadCnt: 0,
    } as any
    list.value = []
    customerList({
    }).then((res1: any) => {
      temp.List.push(...res1)
      list.value = [temp]
      getData()
    });
  });
}
// #ifndef H5
onShow(() => {
  if (mConfig.isNavName == 'TABKEFU') {
    refreshData()
    stateData.value = uni.getStorageSync("serviceState") || {} as any
    deHead.value = mConfig.getSys("LIVE_ROOM_ROBOT_NAME_AVATAR")
    if (stateData.value.list != undefined) {
      list.value = stateData.value.list
    } else {
      getViewData()
    }
  } else {
    stopPolling()
  }
})
watch(() => mConfig.isNavName, () => {
  if (mConfig.isNavName == 'TABKEFU') {
    if (list.value.length == 2 && list.value[1].List == undefined) {
      getViewData()
    }
    console.log(2222, list.value)
  }
})
// #endif
// #ifdef H5
watch(() => mConfig.isNavName, () => {
  if (mConfig.isNavName == 'TABKEFU') {
    refreshData()
    stateData.value = uni.getStorageSync("serviceState") || {} as any
    deHead.value = mConfig.getSys("LIVE_ROOM_ROBOT_NAME_AVATAR")
    if (stateData.value.list != undefined) {
      list.value = stateData.value.list
    } else {
      getViewData()
    }
  } else {
    stopPolling()
  }
})
// #endif
const getData = () => {
  help({ Typ: props.Typ }).then((res) => {
    list.value.push({
      IsMe: false,
      IsProblem: true,
      List: res
    })
    updateScroll()
  })
}
function closeService(value: boolean) {
  if (!value) {
    url.value = ""
    nextTick(() => {
      setTimeout(() => {
        showService.value = value
      }, 200)
    })
    startPolling()
  }
}

const clickItem = (item: any, IsProblem: boolean, isMe: boolean) => {
  if (item.IsAnswer) {
    uni.setClipboardData({ data: item.Name, showToast: true });
  } else
    if (!IsProblem && !isMe && !item.IsAnswer) {
      if (item.Typ == 2) {
        console.log(item)
        item.UnreadCnt = 0
        if (item.ChannelId != 0) {
          markRead({
            ChannelId: item.ChannelId,
          }).then()
        }

        const separator = item.UrlOrJs.includes('?') ? '&' : '?'
        url.value = `${item.UrlOrJs}${separator}user_id=${mUser.user.Id}&user_name=${mUser.user.Id}`
        showService.value = true


        // // #ifdef APP-PLUS
        // plus.runtime.openURL(item.UrlOrJs, (err) => {
        //   if (err) {
        //   }
        // });
        // // #endif
        //
        // // 条件编译：H5 平台
        // // #ifdef H5
        // window.open(item.UrlOrJs);
        // // #endif
      } else {
        goRoute({
          url: '/pages/chat/chat',
          query: { Code: item.UserAccount, Name: item.Name || t('好友'), Type: 'friend' }
        });
      }
    } else if (IsProblem && !isMe) {

      list.value.push({
        IsMe: true,
        IsProblem: false,
        List: [{
          Title: item.Title
        }]
      })

      helpInfo({ Id: item.Id }).then((res) => {
        if (res.IsAnswer) {
          list.value.push({
            IsMe: false,
            IsProblem: false,
            List: [{
              Name: res.Text,
              IsAnswer: true
            }]
          })
        } else {
          list.value.push({
            IsMe: false,
            IsProblem: true,
            List: [...res.SubList.map((subItem: any) => {
              return {
                Title: subItem.Text,
                Id: subItem.Id
              }
            })]
          })
        }
        updateScroll()
      })
    }
}
onMounted(() => {
  getViewData()
})
</script>
<style scoped lang="scss">
:deep(.nut-badge__content) {

  padding-top: 2rpx !important;
  padding-bottom: 2rpx !important;
  width: 36rpx !important;
  height: 36rpx !important;
}

:deep(.nut-badge__content--sup) {
  padding: unset !important;
  display: flex;
  align-items: center;
  justify-content: center;
}

.orange .bg-\[\#9331F5\] {
  background-color: #fffaf5 !important;

}

.orange .text-\[\#af7ef3\] {
  color: #e85b25 !important;
}

.orange .service-name-text {
  color: #1f0f04 !important;
}

.orange .bg-\[\#f8f6f7\] {
  background-color: transparent !important;
  padding: 0 !important;
}

.orange .w-\[12rpx\].ml-\[auto\] {
  display: none !important;
}

.orange .an {
  color: #e85b25 !important;
}
</style>
