<template>
  <view class="f-col f-a-c py-[12rpx]">
    <view class="w-[698rpx]  f-a-c mb-[10rpx]" v-if="data.ImageAs?.length>0">
      <nut-swiper :init-page="state.page" :auto-play="2000" >
        <nut-swiper-item v-for="(item, index) in data.ImageAs" :key="index" :id="`popup-item-${index}`">
          <umy-img :src="imgSrc(item)" class="w-[698rpx]  rounded-[20rpx]"/>
        </nut-swiper-item>
      </nut-swiper>
    </view>
    <view
        class="w-[698rpx]  f-row  bg-[#f4f6fa] f-a-c j-s-e  text-[var(--theme-n-color-4)]"
        v-if="mList.length>0"
    >
      <umy-img src="src\static\electric_purple\notice1.png" class="h-[30rpx]"/>
      <div class="f-g ml-[10rpx] fz-11 over"
           style="--nut-noticebar-box-padding: 0 0;--nut-noticebar-across-height:50rpx">
        <nut-noticebar
            direction='across'
            :speed='50'
            :standTime='1000'
            :text="mList.map(x=>{
              return x.Content
            }).join('&nbsp&nbsp&nbsp&nbsp')"
            background="rgba(251, 248, 220, 0)"
            custom-color="#000"

            :left-icon="false"
        ></nut-noticebar>
      </div>
    </view>
    <umy-img :src="imgSrc(data.WeekRchgImage)" class="w-[698rpx] mt-[20rpx]  rounded-[20rpx]" @tap.stop="clickItem(data.WeekRchgImageDetail)"/>
    <umy-img :src="imgSrc(data.InviteRewardImage)" class="w-[698rpx] mt-[30rpx]  rounded-[20rpx]"
             @tap.stop="clickItem(data.InviteRewardImageDetail)"/>
    <umy-img :src="imgSrc(data.RchgImage)" class="w-[698rpx] mt-[30rpx]  rounded-[20rpx]" @tap.stop="clickItem(data.RchgImageDetail)"/>
    <umy-img :src="imgSrc(data.BetImage)" class="w-[698rpx] mt-[30rpx]  rounded-[20rpx]" @tap.stop="clickItem(data.BetImageDetail)"/>
    <umy-img :src="imgSrc(data.RchgRebateImage)" class="w-[698rpx] mt-[30rpx]  rounded-[20rpx]"
             @tap.stop="clickItem(data.RchgRebateImageDetail)"/>
    <umy-img :src="imgSrc(data.VipImage)" class="w-[698rpx] mt-[30rpx]  rounded-[20rpx]" @tap.stop="clickItem(data.ViPImageDetail)"/>
  </view>
</template>

<script setup lang="ts">
import {onShow} from '@dcloudio/uni-app';
import {invitePlanCfg, marqueeList} from "@/api/user";
import {inject, reactive, type Ref, ref} from "vue";
import {imgSrc} from "@/api/axios";
import {t} from "@/i18n";
import UmyImg from "@/components/umy-img.vue";
import {stripHtml} from "@/utils/imgSrcReplace";

const data = ref({} as any)
const mList = ref([] as any)

function getHome() {
  invitePlanCfg().then((x) => {
    console.log(x);
    data.value = x
  });
  marqueeList({
    Position: 2
  }).then((res) => {
    mList.value=res.data.map((x)=>{
      return {
        ...x,
        Content:stripHtml(x.Content)
      }
    })
  })
}

const state = reactive({
  page: 0,
  list: []
});
const navCode = inject<Ref<string>>('shareNavCode');
const navTitle = inject<Ref<string>>('shareHeadTitle');

function clickItem(url: any) {
  uni.setStorageSync('shareDescDetail', url)
  navCode.value = "descDetail";
  navTitle.value = t('活动详情')
}

onShow(getHome);
</script>

<style lang="scss" scoped>
:deep(.nut-swiper-inner) {
  height: unset !important;
}
</style>
