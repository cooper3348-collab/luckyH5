<template>
  <view class="bg-[white] w-full h-[1rpx]" />
  <scroll-view :scroll-x="true" class="mt-[10rpx] w-[100%] bg-[#f4f6fa] pt-[10rpx] px-[22rpx]"
    v-if="theme.isElectricFamily" :show-scrollbar="false">

    <view class="f-row text-discount-category-tab">
      <view class="px-[28rpx] pt-[10rpx] whitespace-nowrap f-row text-c justify-center"
        :class="[data.ActivityClass == 0 ? 'type_sel' : 'type', typeList.length > 0 ? 'flex-1' : '']"
        @tap.stop="clickType(0)">
        {{ $t('全部活动') }}</view>
      <view class="px-[28rpx] pt-[10rpx] whitespace-nowrap f-row flex-1 text-c justify-center"
        :class="data.ActivityClass == item.Id ? 'type_sel' : 'type'" @tap.stop="clickType(item.Id)"
        v-for="item in typeList">
        {{ item.ShowName }}</view>
    </view>
  </scroll-view>
  <view class="p-r w-[100%]" style="overflow:hidden;height:calc(var(--layout-view-h) - 90rpx)">
    <view class="p-a left-0 w-[100%] f-row f-cc z-10"
      :style="{ height: '80px', top: `${pullY - 80}px`, transition: isPulling ? 'none' : 'top 0.3s ease' }">
    </view>
    <scroll-view :scroll-y="!isPulling" id="main_scroll_box" :scroll-top="scrollTop" @scroll="onScroll"
      class="!h-[calc(var(--layout-view-h)-90rpx)] bg-[#fff]"
      :style="{ marginTop: `${pullY}px`, height: `calc(var(--layout-view-h) - 90rpx - ${pullY}px)`, transition: isPulling ? 'none' : 'margin-top 0.3s ease, height 0.3s ease' }"
      @touchstart="pullStart" @touchmove="pullMove" @touchend="pullEnd">
      <view class="f-col w-[100%] pt-[26rpx] px-[30rpx]" v-if="activityList.length">
        <view v-for="list in activityList" :key="list.Id" @tap.stop="goDetail(list, 0)"
          class="f-col  over mb-[20rpx_!important]" :class="{
            'border-1 border-[var(--theme-txt-color-2)]': !theme.isElectricFamily
          }">
          <view class="f-col rounded-[20rpx]">
            <image :src="imgSrc(list.Image)" class="w-[100%] h-[299rpx] rounded-[20rpx]" />
            <!--          <view class="w-[100%] h-[299rpx] bg-[white] rounded-[20rpx]" ></view>-->
            <!--  <view class="f-row text-[#a859f6] j-s-e fz-12 mt-[16rpx] mb-[20rpx]" v-if="list.RefId != 0">
              <view class="f-row">
                <view class="bg-[#eef0f8] rounded-[8rpx] h-[60rpx] content-center f-row f-a-c px-[23rpx] mr-[22rpx]"
                  @tap.stop="goDetail(list, 1)">{{ $t('活动详情') }}</view>
                <view class="bg-[#eef0f8] rounded-[8rpx] h-[60rpx] content-center f-row f-a-c px-[23rpx]"
                  @tap.stop="goService">{{ $t('联系客服') }}</view>
              </view>
              <view class=" rounded-[8rpx] h-[60rpx] content-center px-[23rpx] f-row f-a-c text-[white]"
                :class="list.ApplyButton ? 'can' : 'bg-[#eef0f8] !text-[#8b38ef] opacity-50'" @tap.stop="handleSubmit(list)"
                v-if="!list.IsHideButton">{{ list.AppliedButton ? $t('已申请') : $t('一键申请') }}</view> -->
            <!--  </view> -->
            <!-- <img src="" /> -->
          </view>
        </view>
      </view>
      <nut-empty v-else :description="$t('没有活动~')"></nut-empty>
    </scroll-view>
    <view v-if="showMess"
      class="bg-[#0d0d0d] opacity-60 rounded-[20rpx] fz-14 text-[white] w-[400rpx] h-[200rpx] fixed z-[200] flex items-center justify-center whitespace-pre-wrap text-center"
      style="left: 50%; top: 50%; transform: translate(-50%, -50%)" v-html="mess">
    </view>
  </view>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
// import { useConfig, useUser } from '@/store';
import { ApplyAvfAward, ApplyAvfAwardV2, getActivityList, getActivityListV2, getActivityTypeList } from '@/api/user';
import { getLangApi, t } from '@/i18n';
import { useConfig, useTheme, useUser } from '@/store';
import { goRoute } from '@/utils/route';
import { defineComponent, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import BackPage from '../back-page.vue';
import viewHead from '../head.vue';
export default defineComponent({
  components: { viewHead, BackPage },
  setup: function () {
    const data = reactive({
      Idx: 1,
      Size: 100,
      // Typ:0,
      ActivityClass: 0
    });
    const typeList = ref([] as IActivityListType[])
    const stateData = ref({} as any)
    const scrollTop = ref(0)
    const activityList = ref<IActivityListData[]>([]);
    const mConfing = useConfig();
    const theme = useTheme();
    const mUser = useUser();
    const showMess = ref(false);
    const mess = ref("");
    const loading = ref(false);
    const isPulling = ref(false)
    const pullY = ref(0)
    const isRefreshing = ref(false)
    const maxPull = 80
    const pullThreshold = 60
    let pullStartY = 0
    let pullStartScrollTop = 0

    function pullStart(e: any) {
      pullStartY = e.touches[0].clientY
      pullStartScrollTop = stateData.value.top || 0
    }

    function pullMove(e: any) {
      if (isRefreshing.value) return
      const deltaY = e.touches[0].clientY - pullStartY
      if (pullStartScrollTop <= 0 && deltaY > 0) {
        isPulling.value = true
        pullY.value = Math.min(Math.round(deltaY * 0.5), maxPull)
      } else if (isPulling.value) {
        pullY.value = Math.max(0, Math.min(Math.round(deltaY * 0.5), maxPull))
        if (pullY.value <= 0) isPulling.value = false
      }
    }

    function pullEnd() {
      if (!isPulling.value) return
      uni.showLoading()
      isPulling.value = false
      if (pullY.value >= pullThreshold) {
        pullY.value = pullThreshold
        isRefreshing.value = true
        getData().then(() => {
          isRefreshing.value = false
          pullY.value = 0
          uni.hideLoading()
        })
      } else {
        pullY.value = 0
      }
    }

    // #ifndef H5
    onShow(() => {
      mConfing.popupNotices()
    })
    // #endif
    // #ifdef H5
    watch(() => mConfing.isNavName, (val) => {
      if (val === 'TAB3' || val === 'TAB8') mConfing.popupNotices()
    })
    // #endif
    const onScroll = (e: any) => {
      stateData.value.top = e.detail.scrollTop
      uni.setStorageSync("activityState", stateData.value)
    }
    onMounted(async () => {
      mUser.apiWallet().then();
      stateData.value = uni.getStorageSync("activityState") || {} as any
      scrollTop.value = stateData.value.top
      if (stateData.value.list != undefined) {
        activityList.value = stateData.value.list
      }
      if (stateData.value.typeList != undefined) {
        typeList.value = stateData.value.typeList
      }
      if (stateData.value.ActivityClass != undefined) {
        data.ActivityClass = stateData.value.ActivityClass
      }
      const typeRes = await getActivityTypeList()
      if (typeRes?.status?.Code == 'ES_1000') {
        typeList.value = (typeRes.data || []);
        stateData.value.typeList = typeList.value
      }
      getData().then()
    });
    const getData = async () => {
      loading.value = true;
      const res = await getActivityListV2({ ...data, Currency: mUser.user.Currency, Lang: getLangApi() });
      loading.value = false;
      if (res?.status?.Code == 'ES_1000') {
        activityList.value = res.data?.Rows || [];
        stateData.value.list = activityList.value
        uni.setStorageSync("activityState", stateData.value)
      }
    }
    return {
      data,
      activityList,
      imgSrc,
      loading,
      stateData,
      scrollTop,
      typeList,
      onScroll,
      clickType(value) {
        data.ActivityClass = value
        activityList.value = []
        stateData.value.ActivityClass = value
        uni.setStorageSync("activityState", stateData.value)
        getData().then()
      },
      handleSubmit(item: any) {
        if (item.AppliedButton) {
          uni.showToast({
            title: t('请勿重复提交'),
            icon: "none"
          })
          return
        }
        if (!item.ApplyButton) {
          uni.showToast({
            title: t('当前未满足活动领取条件'),
            icon: "none"
          })
          return
        }
        uni.showLoading()
        ApplyAvfAwardV2({ RefId: item.RefId, Typ: item.Typ }).then((res) => {
          if (res?.status?.Code === 'ES_1000') {
            uni.showToast({ title: t('申请成功'), icon: 'none' });
            item.ApplyButton = false
          } else {
            showMess.value = true
            mess.value = res?.status?.Msg
            setTimeout(() => {
              showMess.value = false
              mess.value = ""
            }, 2000)
          }
        });
      },
      goService() {
        mUser.showService = true
      },
      goDetail(item: IActivityListData, type: number) {
        item.aTyp = type
        uni.setStorageSync('activity_details', item);
        goRoute('/pages/view/activity/details');
      },
      theme,
      isPulling,
      pullY,
      isRefreshing,
      pullStart,
      pullMove,
      pullEnd,
      showMess,
      mess,
    };
  }
});
</script>

<style lang="scss" scoped>
.type {
  background-image: url(@/static/electric_purple/activity_type.png);
  background-size: 100% 100%;
  color: rgba(66, 65, 80, 0.75);
  height: 60rpx;
}

.type_sel {
  background-image: url(@/static/electric_purple/activity_type_sel.png);
  background-size: 100% 100%;
  color: white;
  height: 70rpx;
}

.orange .type {
  background-image: url(@/static/orange/activity_type.png);
}

.orange .type_sel {
  background-image: url(@/static/orange/activity_type_sel.png);
  color: #FDECE5;
}

:deep(img) {
  width: 100% !important;
}

:deep(p),
:deep(span) {
  width: 100% !important;
  text-wrap-mode: wrap !important;
}

.can {
  background-image: linear-gradient(to top, #8b38ef, #cf81ff);
}
</style>
