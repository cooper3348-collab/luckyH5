<template>
  <umy-theme class="home text-[#000]">
    <electric-head :title="$t('优惠大厅')" />
    <back-page
        :title="theme.isElectricFamily ? undefined : $t('活动详情')"
        class="text-[#000]"
        classMain="viewContent text-[#000] bg-[#eee]"
    >
      <uni-load-more status="loading" v-if="loading" />
      <view class="f-col w-[100%] p-[20rpx]" v-else-if="activityList.length">
        <view
            v-for="list in activityList"
            :key="list.Id"

            class="f-col rounded-[20rpx] over mb-[20rpx_!important] bg-[white]"
            :class="{
          'border-1 border-[var(--theme-txt-color-2)]': !theme.isElectricFamily
        }"
        >
          <view class="f-col p-[26rpx]" >
            <image :src="imgSrc(list.Image)" class="w-[100%] h-[299rpx]" />
<!--            <view class="fz-18 text-[#101f43]">-->
<!--              {{ list.Name }}-->
<!--            </view>-->
<!--            <view v-html="showTableHtml(list.Description)" class="f-col w-full mt-[10rpx] text-[#828898] fz-12"/>-->
            <view class="f-row text-[#a859f6] j-s-e fz-12 mt-[26rpx]">
              <view class="f-row">
                <view class="bg-[#eef0f8] rounded-[8rpx] py-[20rpx] px-[23rpx] mr-[22rpx]"  @tap.stop="goDetail(list)">{{$t('活动详情')}}</view>
                <view class="bg-[#eef0f8] rounded-[8rpx] py-[20rpx] px-[23rpx]" @tap.stop="goService">{{$t('联系客服')}}</view>
              </view>
              <view class=" rounded-[8rpx] py-[20rpx] px-[23rpx] text-[white] can"  @tap.stop="handleSubmit(list)">{{$t('一键申请')}}</view>
            </view>
            <!-- <img src="" /> -->
          </view>
        </view>
      </view>
      <nut-empty v-else :description="$t('没有活动~')"></nut-empty>
    </back-page>

  </umy-theme>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
// import { useConfig, useUser } from '@/store';
import {ApplyAvfAward, getActivityList, receiveActivityCoupons} from '@/api/user';
import {getLangApi, t} from '@/i18n';
import { useConfig, useTheme, useUser } from '@/store';
import { goRoute } from '@/utils/route';
import { defineComponent, onMounted, reactive, ref } from 'vue';
import viewHead from '../head.vue';
import {electricHead} from "@/pages/view/heads";
import backPage from "@/pages/view/back-page.vue";
import {imgSrcReplace, showHtml, showTableHtml} from "@/utils/imgSrcReplace";
export default defineComponent({
  methods: {showTableHtml, imgSrcReplace, showHtml},
  components: {backPage, viewHead, electricHead },
  setup() {
    const data = reactive({
      Idx: 1,
      Size: 100,
      ApplyState:0,
      ActivityClass:2,
    });
    const activityList = ref<IActivityListData[]>([]);
    const mConfing = useConfig();
    const theme = useTheme();
    mConfing.ElectricNavName = '<t=优惠大厅';
    const mUser = useUser();
    const loading = ref(false);
    onMounted(async () => {
      mUser.apiWallet().then();
      getData().then()
    });
    const getData=async ()=>{
      loading.value = true;
      const res = await getActivityList({ ...data, Currency: mUser.user.Currency, Lang: getLangApi() });
      loading.value = false;
      if (res?.status?.Code == 'ES_1000') {
        activityList.value = res.data?.Rows || [];
      }
    }
    const handleSubmit = (item) => {
      loading.value = true;
      ApplyAvfAward({ RefId: item.RefId,Typ:item.Typ}).then((res) => {
        if (res?.status?.Code === 'ES_1000') {
          uni.showToast({ title: t('申请成功'), icon: 'none' });
          item.ApplyButton=false
        } else {
          uni.showToast({ title: res?.status?.Msg, icon: 'none' });
        }
        loading.value = false;
      });
    };

    return {
      data,
      activityList,
      imgSrc,
      loading,
      handleSubmit,
      goService(){
        mUser.showService=true
      },
      goDetail(item: IActivityListData) {
        uni.setStorageSync('activity_details', item);
        goRoute('/pages/view/activity/details');
      },
      theme
    };
  }
});
</script>

<style lang="scss" scoped>
.light_green {
  :deep(.light_green_bar) {
    background-color: #fff;
    background-image: url(@/static/light_green/head.png);
    background-size: 750rpx;
    background-repeat: no-repeat;
    background-position: left bottom;
  }
}
.type{
  background-image: url(@/static/electric_purple/activity_type.png);
  background-size: 100% 100%;
  color: rgba(66, 65, 80, 0.75);
  height: 70rpx;
}
.type_sel{
  background-image: url(@/static/electric_purple/activity_type_sel.png);
  background-size: 100% 100%;
  color:white;
  height: 80rpx;
}
.orange .type {
  background-image: url(@/static/orange/activity_type.png);
}
.orange .type_sel {
  background-image: url(@/static/orange/activity_type_sel.png);
}
:deep(img) {
  width: 100% !important;
}
:deep(p),
:deep(span) {
  width: 100% !important;
  text-wrap-mode: wrap !important;
}
.can{
   background-image: linear-gradient(to top, #8b38ef, #cf81ff);
}
</style>
