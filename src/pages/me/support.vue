<script setup lang="ts">
import { computed, h, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import UmyImg from "@/components/umy-img.vue";
import { t } from "@/i18n";
import { coopSupportInfo, coopSupportSend, coopSupportUserList } from "@/api/coop";
import { imgSrc } from "@/api/axios";
import { useTheme } from "@/store/data/theme";

const theme = useTheme()


const classTabId = ref(1)
const showHigh = ref(false)
const showNormal = ref(false)
const showGive = ref(false)
const giveUid = ref('')
const data = ref({})
const uid = ref('')
const lastGetDataAt = ref(0)
let getDataTimer: ReturnType<typeof setTimeout> | null = null
onMounted(() => {
  getData()
})

onUnmounted(() => {
  if (getDataTimer) {
    clearTimeout(getDataTimer)
    getDataTimer = null
  }
})

function changeClassTab(tabId: number) {
  if (classTabId.value === tabId) return
  classTabId.value = tabId
}

function scheduleGetData() {
  const now = Date.now()
  const delay = Math.max(0, 1000 - (now - lastGetDataAt.value))
  if (getDataTimer) {
    clearTimeout(getDataTimer)
    getDataTimer = null
  }
  if (delay === 0) {
    getData()
    return
  }
  getDataTimer = setTimeout(() => {
    getDataTimer = null
    getData()
  }, delay)
}

function getData() {
  if (getDataTimer) {
    clearTimeout(getDataTimer)
    getDataTimer = null
  }
  lastGetDataAt.value = Date.now()
  coopSupportInfo().then((res) => {
    const item = uni.getStorageSync('support')
    item.AgentSupportInfo = res.AgentSupportInfo
    item.UserSupportInfo = res.UserSupportInfo
    if (item.agnet) {
      showNormal.value = item?.AgentSupportInfo?.NormalSupportInfo?.IsShow
      showHigh.value = item?.AgentSupportInfo?.HighSupportInfo?.IsShow
    } else {
      showNormal.value = item?.UserSupportInfo?.NormalSupportInfo?.IsShow
      showHigh.value = item?.UserSupportInfo?.HighSupportInfo?.IsShow
    }
    item.High = classTabId.value == 2
    data.value = item
    uni.setStorageSync('support', item)
    if (!showNormal || !showHigh) {
      if (!showNormal) {
        classTabId.value = 2
      }
      if (!showHigh) {
        classTabId.value = 1
      }
    }
    getList()
  })

}
function goRecord() {
  uni.navigateTo({
    url: `/pages/me/menu?name=supportRecord&title=` + t('已赠送记录')
  });
}

const image = computed(() => {
  if (data.value.AgentSupportInfo == undefined && data.value.UserSupportInfo == undefined) {
    return ''
  }
  if (data.value.agent) {
    if (classTabId.value == 2) {
      return data.value.AgentSupportInfo?.HighSupportInfo?.PromotImage
    } else {
      return data.value.AgentSupportInfo?.NormalSupportInfo?.PromotImage
    }
  } else {
    if (classTabId.value == 2) {
      return data.value.UserSupportInfo?.HighSupportInfo?.PromotImage
    } else {
      return data.value.UserSupportInfo?.NormalSupportInfo?.PromotImage
    }
  }
})
const RemainQuota = computed(() => {
  if (data.value.agent) {
    if (classTabId.value == 2) {
      return data.value.AgentSupportInfo?.HighSupportInfo?.RemainQuota
    } else {
      return data.value.AgentSupportInfo?.NormalSupportInfo?.RemainQuota
    }
  } else {
    if (classTabId.value == 2) {
      return data.value.UserSupportInfo?.HighSupportInfo?.RemainQuota
    } else {
      return data.value.UserSupportInfo?.NormalSupportInfo?.RemainQuota
    }
  }
})
const SendedQuota = computed(() => {
  if (data.value.agent) {
    if (classTabId.value == 2) {
      return data.value.AgentSupportInfo?.HighSupportInfo?.SendedQuota
    } else {
      return data.value.AgentSupportInfo?.NormalSupportInfo?.SendedQuota
    }
  } else {
    if (classTabId.value == 2) {
      return data.value.UserSupportInfo?.HighSupportInfo?.SendedQuota
    } else {
      return data.value.UserSupportInfo?.NormalSupportInfo?.SendedQuota
    }
  }
})
const Quota = computed(() => {
  if (data.value.agent) {
    if (classTabId.value == 2) {
      return data.value.AgentSupportInfo?.HighSupportInfo?.Quota
    } else {
      return data.value.AgentSupportInfo?.NormalSupportInfo?.Quota
    }
  } else {
    if (classTabId.value == 2) {
      return data.value.UserSupportInfo?.HighSupportInfo?.Quota
    } else {
      return data.value.UserSupportInfo?.NormalSupportInfo?.Quota
    }
  }
})
const state = reactive({
  data: [] as any[],
  total: 0,
  currentPage: 1,
  columns: [
    {
      title: t('UID'),
      align: 'center',
      key: 'id',
      stylecolumn: 'font-size:28rpx;white-space:nowrap;border-left: unset;border-top: unset;border-right: unset;color:#4d4d4d',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space:nowrap;border: unset;background:#F1F1F1;border-radius:14rpx 0px 0px 14rpx'
    },
    {
      title: t('注册时间'),
      align: 'center',
      key: 'created_at',
      stylecolumn: 'font-size:28rpx;white-space:nowrap;border-left: unset;border-right: unset;border-top: unset;color:#4d4d4d',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space:nowrap;border: unset;background:#F1F1F1'
    },
    {
      title: t('操作'),
      align: 'center',
      key: 'Typ',
      stylecolumn: 'font-size:28rpx;white-space:nowrap;border-left: unset;border-right: unset;border-top: unset;color:#4d4d4d',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space:nowrap;border: unset;background:#F1F1F1;border-radius:0rpx 14rpx 14rpx 0rpx',
      render: (record: any) => {
        return h('span', {
          class: theme.getTheme === 'orange' ? 'text-[#fc5800]' : 'text-[#a04df6]',
          onClick() {
            showGive.value = true
            giveUid.value = record.id
          }
        }, t('赠送'));
      }
    },
  ]
});
function getList() {
  uni.showLoading();
  coopSupportUserList({
    Uid: parseInt(uid.value || '0'),
    Typ: data.value.agent ? 2 : 1,
    SptTyp: classTabId.value == 1 ? 1 : 2,
    Page: { Idx: state.currentPage, Size: 20 }
  }).then((res) => {
    state.data = res.Rows || []
    state.total = res.Total
    uni.hideLoading()
  })
}
function send() {
  uni.showLoading();
  showGive.value = false
  coopSupportSend({
    Uid: parseInt(giveUid.value || '0'),
    Typ: data.value.agent ? 2 : 1,
    SptTyp: classTabId.value == 1 ? 1 : 2,
  }).then((res) => {
    if (res.status.Code == 'ES_1000') {
      uni.showToast({
        title: t('已成功赠送扶持金额给') + "【UID:" + res.data.Uid + "】",
        icon: "none",
      })
      getData()
      getList(1)
    } else {
      console.log(res.status.Msg)
      uni.showToast({
        title: res.status.Msg,
        icon: 'none'
      })
    }

  })
}

watch(() => classTabId.value, () => {
  scheduleGetData()
})
</script>

<template>
  <view class="f-col bg-[white] pb-[100rpx]">
    <view class="f-col  px-[26rpx]">
      <umy-img :src="imgSrc(image)" class="w-[690rpx]" v-if="image != ''" />
      <view class="f-row class-tab w-[100%] fz-14 mt-[32rpx]" v-if="showNormal && showHigh">
        <view class="item flex-1 flex f-cc" :class="{ 'active-left': classTabId === 1 }" @click="changeClassTab(1)">{{
          $t('普通扶持') }}
        </view>
        <view class="item flex-1 flex f-cc" :class="{ 'active-right': classTabId === 2 }" @click="changeClassTab(2)">{{
          $t('高级扶持') }}
        </view>
      </view>

      <view class="w-[576rpx] mx-[auto] p-r f-col mt-[32rpx]">
        <umy-img src="@/static/electric_purple/support_number_bg.png" class="w-[576rpx]" />
        <view class="p-a top-[15rpx] left-0 w-[100%] text-c f-c text-[white] z-[2] fz-16 font-[700] f-row f-cc">
          <view>
            {{ $t('总剩余扶持赠送彩金名额:') }}
          </view>
          <view class="text-[#FFF321]  ml-[10rpx]">{{ RemainQuota }}</view>
        </view>
      </view>
      <view class="f-row f-a-c mt-[29rpx]">
        <view class="w-[9rpx] h-[32rpx] bg-[#b55dee] rounded-[4rpx]" />
        <view class="text-[#404565] text-support-section-title ml-[18rpx]">{{ $t('扶持赠送名额') }}</view>
      </view>
      <view class="f-row fz-12 pt-[33rpx] pb-[24rpx]">
        <view class="f-col flex-1 f-a-c f-cc">
          <view class="text-[#383b4c]">{{ $t('已赠送扶持名额') }}</view>
          <view class="text-[#b772fb] mt-[29rpx] fz-13">{{ SendedQuota }}</view>
        </view>
        <view class="f-col flex-1 f-a-c f-cc">
          <view class="text-[#383b4c]">{{ $t('总获得扶持名额') }}</view>
          <view class="text-[#b772fb] mt-[29rpx] fz-13">{{ Quota }}</view>
        </view>
        <view class="f-col flex-1 f-a-c f-cc">
          <view class="text-[#383b4c]">{{ $t('当前剩余扶持名额') }}</view>
          <view class="text-[#b772fb] mt-[29rpx] fz-13">{{ RemainQuota }}</view>
        </view>
      </view>
    </view>
    <view class="w-[100%] h-[17rpx] bg-[#F0F0F4]" />
    <view class="f-col px-[26rpx]">
      <view class="f-row  mt-[29rpx] j-s-e items-baseline">
        <view class="f-row f-a-c">
          <view class="w-[9rpx] h-[32rpx] bg-[#b55dee] rounded-[4rpx]" />
          <view class="text-[#404565] text-support-section-title ml-[18rpx]">{{ $t('扶持用户') }}</view>
        </view>
        <view class="fz-10 text-[#b55dee] underline" @tap="goRecord">{{ $t('查看赠送记录') }}</view>
      </view>
      <view class="f-row f-a-c j-s-e  my-[20rpx]" style="--theme-n-color-3: #F1F1F1">
        <uni-easyinput v-model="uid" class="!h-[78rpx]" type="text" :placeholder="t('搜索下级UID')" />
        <view class="w-[10rpx]"></view>
        <nut-button type="primary" custom-color="var(--theme-color)" @tap="state.currentPage = 1; getList()"
          class="!h-[78rpx]">{{
            $t('查询')
          }}
        </nut-button>
      </view>
      <nut-table bordered :columns="state.columns" custom-class="min-h-[300rpx] bg-[white]" :data="state.data">
        <template #nodata>
          <view class="mt-[250rpx] f-col f-cc">
            <umy-img src="src\static\electric_purple\support_empty.png" class="h-[200rpx]" />
            <view class="f-row text-[#413d3f] f-a-c fz-10">
              <view>{{ $t('搜索下级') }}</view>
              <view class="text-[#aa59f7]">{{ $t('【UID】') }}</view>
              <view>{{ $t('赠送彩金') }}</view>
            </view>
          </view>
        </template>
      </nut-table>
      <view class="w-[100%] f-row f-cc" v-if="state.total > 20">
        <nut-pagination v-model="state.currentPage" :total-items="state.total" :show-page-size="4" :items-per-page="20"
          @change="getList()" force-ellipses />
      </view>
    </view>
  </view>
  <nut-popup v-model:visible="showGive" @close="showGive = false" pop-class="!bg-[white] w-[80%] !p-[0]"
    :close-on-click-overlay="false" round :z-index="4002">
    <view class="pop_top w-[245rpx] h-[8rpx] ml-[auto] mr-[auto]" />
    <div class="f-col py-[40rpx] px-[30rpx] f-a-c f-cc">
      <view class=" fz-16 text-[#494949]">{{ $t('赠送扶持金额') }}</view>
    </div>
    <view class="bg-[#F2F2F2] rounded-[100rpx] mx-[40rpx] text-c py-[10rpx] f-row f-a-c f-cc text-support-popup-body">
      <view>{{ $t('总剩余扶持注册名额:') }}</view>
      <view class="text-[#992EFD]">{{ RemainQuota }}</view>
    </view>
    <view
      class=" mx-[40rpx] border-1 border-[#ECF0FD] px-[10rpx] py-[20rpx] text-support-popup-body mt-[30rpx] font-[700]">
      {{ $t('赠送UID:') + giveUid }}</view>
    <view class="text-[#992EFD] text-support-popup-action mx-[auto] mt-[40rpx] text-c">{{ $t('赠送后不可撤回，是否继续？') }}</view>
    <view class="f-row text-support-popup-action  w-[100%] bg-[#F1F1F5] mt-[100rpx]">
      <view class="flex-1 text-[#606060] text-center  pt-[33rpx] pb-[30rpx]" @tap.stop="showGive = false">{{ $t('取消') }}
      </view>
      <view class="w-[2rpx] h-[108rpx]  bg-[#E2E2E3]" />
      <view class="flex-1 text-[#992EFD] text-center pt-[33rpx] pb-[30rpx]" @tap.stop="send">{{ $t('确定') }}</view>
    </view>
  </nut-popup>
</template>

<style lang="scss" scoped>
.active-left {
  background: url('@/static/ranking/bg-6.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
}

.active-right {
  background: url('@/static/ranking/bg-7.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
}

.class-tab {
  height: 83rpx;
  background: linear-gradient(0.427turn, #fff 6.73%, #e6e8f2 55.77%, #f0f1f6 91.54%);
  border: 1px solid #d9dce9;
  border-radius: 20rpx 20rpx 0 0;
  overflow: hidden;
  color: #74767b;
}

.pop_top {
  background-image: linear-gradient(to top, #8f2cf5, #8f2cf5);
}

.orange .pop_top {
  background-image: linear-gradient(to top, #f26d25, #f94b22);
}

.orange .text-\[\#b772fb\] {
  color: #D5480D !important;
}

.orange .bg-\[\#b55dee\] {
  background-color: #fc5800 !important;
}

.orange .text-\[\#b55dee\] {
  color: #fc5800 !important;
}

.orange .text-\[\#aa59f7\] {
  color: #fc5800 !important;
}

.orange .text-\[\#992EFD\] {
  color: #fc5800 !important;
}

.orange .text-\[\#404565\] {
  color: #0E0E0E !important;
}

.orange .text-\[\#383b4c\] {
  color: #4C3D38 !important;
}

.orange .text-\[\#606060\] {
  color: #05051B !important;
}

.orange .active-left {
  background: url('@/static/ranking/orange/bg-6.png') no-repeat;
  background-size: 100% 100%;
}

.orange .active-right {
  background: url('@/static/ranking/orange/bg-7.png') no-repeat;
  background-size: 100% 100%;
}
</style>
