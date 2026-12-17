<template>
  <umy-theme class="text-[#000]" :show="false">
    <scroll-view scroll-y class="h-[100%]" @scroll="scroll">
      <!-- 用户信息区域 -->
      <view class="user-header pb-[90rpx] f-col p-r" :class="{ scroll: headScrollSty }">
        <uni-icons v-show="!loading" class="back-icon" type="left" size="22"
          :color="userInfo.Image ? '#fff !important' : '#464d58 !important'" @tap="goBack()"></uni-icons>
        <view class="w-[100%] h-[480rpx] bg-[#eef0f8]" style="position: relative">
          <image v-show="userInfo.Image" :src="imgSrc(userInfo.Image)" mode="aspectFill" class="w-[100%] h-[100%]">
          </image>
          <view @tap="goRoute('/pages/bigStage/bgImg')" hover-class="none" v-if="!Uid && !loading"
            class="flex f-cc w-[80rpx] h-[80rpx]" style="position: absolute; right: 0; bottom: 0">
            <uni-icons type="image" size="30"
              :color="userInfo.Image ? '#fff !important' : '#6371a1 !important'"></uni-icons>
          </view>
        </view>
        <view v-show="!loading" class="user-info z-[100] flex left-[30rpx] right-[36rpx] p-a mt-[385rpx]">
          <image :src="getImageStatic(userInfo.Head)" mode="aspectFill" class="w-[138rpx] h-[138rpx]"
            style="border-radius: 13rpx;" />
          <view class="ml-[20rpx] flex-1 p-r mr-[60rpx]">
            <view class="text mt-[40rpx]" @tap.stop="!Uid && getSignReview()">
              <view class="mb-[20rpx] ">
                <text class="text-profile-nickname font-[700] text-[white]">{{ userInfo.NickName }}</text>
              </view>
              <text class="f-row fz-12" v-if="userInfo.Content">{{ userInfo.Content }}</text>
              <view v-else class="flex f-a-c p-a">
                <image v-if="!Uid" src="/src/static/bigStage/icon/edit.png" mode="aspectFill"
                  class="w-[24rpx] h-[24rpx] mr-[10rpx]" />
                <text class="text-signature-placeholder">{{ $t('暂未设置个性签名') }}...</text>
              </view>
            </view>

          </view>
        </view>
      </view>
      <!-- 近期活动区域 -->
      <navigator
        :url="`/pages/bigStage/dynamic?Uid=${Uid}&userInfo=${encodeURIComponent(JSON.stringify({ Head: userInfo.Head, Content: userInfo.Content, NickName: userInfo.NickName, Image: userInfo.Image }))}`">
        <view class="recent-activities flex f-a-c min-h-[100rpx]">
          <view style="color: #4a4a4a;">{{ $t('近期动态') }}</view>
          <view class="flex-1 flex ml-[26rpx]">
            <div v-for="(item, index) in userInfo.ImageList" :key="index" class="mt-[10rpx]">
              <image v-if="isImage(item.Image)" :src="imgSrc(item.Image)" mode="aspectFill"
                class="w-[90rpx] h-[90rpx] mr-[8rpx]" />
              <!-- <video v-if="isVideo(item.Image)" :src="imgSrc(item.Image)" :controls="false"
                :show-center-play-btn="false" class="w-[90rpx] h-[90rpx] mr-[8rpx]"></video> -->
            </div>

          </view>
          <uni-icons type="right" size="18" color="#999 !important"></uni-icons>

        </view>
      </navigator>
      <template v-if="IsVisible">
        <view class="betting-info">
          <!-- 可见性设置 -->
          <view v-if="!Uid" class="flex j-s-e">
            <text style="color: #aeb3d0;font-size: 24rpx;">{{ $t('对所有人可见') }}</text>
            <switch :color="isOrange ? '#fc5800' : '#8957e5'" :checked="userInfo.IsVisible" style="transform:scale(0.8)"
              @change="IsVisibleChange" />
          </view>
          <!-- 投注信息 -->
          <view class="info-row flex  j-s-e">
            <view class="">
              <text class="info-label">{{ $t('近7天投注额') }}：</text>
              <text class="info-value" style="color: #316cf2;">{{ userInfo.BetAmount7 }}</text>
            </view>
            <view class="">
              <text class="info-label">{{ $t('盈利') }}：</text>
              <text class="info-value green">{{ userInfo.ProfitAmount7 }}</text>
            </view>

          </view>
        </view>

        <!-- 最近游戏 -->
        <view class="recent-games" v-if="userInfo.LotteryList?.length">
          <view class="section-title mb-[30rpx]">{{ $t('最近在玩') }}</view>
          <view class="flex flex-wrap">
            <view class="w-[25%] mb-[20rpx] f-col f-cc" v-for="(game, index) in userInfo.LotteryList" :key="index"
              @tap="goLottery(game)">

              <image :src="imgSrc(game.Image)" mode="aspectFill"
                style="width: 116rpx;height: 116rpx;border-radius: 50%;">
              </image>
              <view class="name">{{ game.name }}</view>
            </view>
          </view>
        </view>

        <!-- 打赏收入 -->
        <view class="reward-income">
          <view class="section-title">{{ $t('打赏收入') }}</view>
          <view class="info-row flex  j-s-e">
            <view class="">
              <text class="info-label">{{ $t('近7天打赏收入') }}：</text>
              <text class="info-value">{{ userInfo.RewardAmount7 }}</text>
            </view>
            <view class="">
              <text class="info-label">{{ $t('打赏总收入') }}：</text>
              <text class="info-value">{{ userInfo.TotalRewardAmount }}</text>
            </view>

          </view>
          <view class="flex flex-wrap">
            <view class="w-[25%] mb-[20rpx] f-col f-cc" v-for="(gift, index) in userInfo.GiftList" :key="index">
              <image :src="imgSrc(gift.Image)" mode="aspectFill"
                style="width: 116rpx;height: 116rpx;border-radius: 50%;">
              </image>
              <view class="name">x {{ gift.Cnt }}</view>
            </view>
          </view>
        </view>

      </template>
      <nut-popup v-model:visible="signaturePopup" safe-area-inset-bottom @close="signaturePopup = false"
        pop-class=" w-[526rpx] !p-[0]" round>
        <view class="f-col  bg-[white]  f-a-c w-[100%]">
          <view class="f-col text-[#000] bg-[white] px-[37rpx] f-a-c w-[100%]">
            <view class="bg-[#902df5] w-[214rpx] h-[8rpx] mx-[auto]" />
            <view class="fz-13 text-[#323232] mt-[22rpx] mb-[10rpx]">{{ $t('编辑个性签名') }}</view>
            <nut-textarea v-model="signatureVal" :border="false" placeholder-style="color:#72798a63" autosize
              max-length="30" :placeholder="t('请输入个性签名')" />
          </view>
          <view class="f-row fz-12 mt-[30rpx] w-[100%]">
            <view class="flex-1 text-[#606060] text-center bg-[#eef0f8] pt-[33rpx] pb-[30rpx]"
              @tap.stop="signaturePopup = false">{{ $t('取消') }}
            </view>
            <view class="flex-1 text-[white] text-center bg-[#902df5] pt-[33rpx] pb-[30rpx]"
              @tap.stop="signatureSubmit()">{{
                $t('确认') }}
            </view>
          </view>
        </view>
      </nut-popup>
    </scroll-view>
  </umy-theme>
</template>

<script setup lang="ts">
import { t } from "@/i18n";
import { reactive, ref, toRefs, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { uploadFile, imgSrc } from '@/api/axios';
import { isImage, isVideo } from '@/utils/fileType'
import { getImgUrl } from '@/utils/staticimg';
import { getHomeSelf, setBgImg, setSignature, setVisibility, getHomeOther } from '@/api/bigStage'
import { userInfoReview } from '@/api/user'

import { useUser } from '@/store';
import { goRoute } from "@/utils/route";
import { useTheme } from '@/store/data/theme';

const userStore = useUser()
const theme = useTheme()
const isOrange = computed(() => theme.getTheme === 'orange')
const loading = ref(true)
const Uid = ref('')
const userInfo = ref({} as OuserInfoRow)
const signatureVal = ref('')
const signaturePopup = ref(false)

const IsVisible = computed(() => {
  if (!Uid.value) {
    return true
  } else {
    return userInfo.value.IsVisible
  }
})
const headScrollSty = ref(false)
const getSignReview = async () => {
  const res = await userInfoReview({ Typ: 4 })
  if (res.data?.IsReview) {
    uni.showToast({
      title: t('您有签名正在审核中，请审核通过后再操作'),
      icon: 'none',
      duration: 3500
    })
  } else {
    signaturePopup.value = true
  }
}
const scroll = (e: any) => {
  const scrollTop = e.detail.scrollTop
  if (scrollTop > 150) {
    headScrollSty.value = true
  } else {
    headScrollSty.value = false
  }
}
const signatureSubmit = async () => {
  if (signatureVal.value.length > 30) return uni.showToast({ title: t('个性签名不能超过30个字符') })
  try {
    const res = await setSignature({ Content: signatureVal.value })
    if (res.status.Code === "ES_1000") {
      uni.showToast({ title: t('设置成功'), icon: 'none' })
      userInfo.value.Content = signatureVal.value
    }
    signaturePopup.value = false
  } catch (error) {
    //TODO handle the exception
    console.log(error)
  }

}
const IsVisibleChange = async (e: any) => {
  try {
    const res = await setVisibility({ IsVisible: e.detail.value })
    if (res.status.Code === "ES_1000") {
      userInfo.value.IsVisible = e.detail.value
      uni.showToast({ title: t('设置成功'), icon: 'none' })
    }
  } catch (error) {
    //TODO handle the exception
  }

}

const getUserInfo = async () => {
  if (Uid.value === '') {
    const res = await getHomeSelf()
    signatureVal.value = res.data.Content
    userInfo.value = res.data
    console.log(res.data)
    loading.value = false
  } else {
    const res = await getHomeOther({ Uid: Number(Uid.value) })
    signatureVal.value = res.data.Content
    userInfo.value = res.data
    console.log(res.data)
    loading.value = false
  }

}
const getImageStatic = (src: string) => {
  if (!src || src.indexOf('.') === -1) {
    return getImgUrl(`@/static/lottery/me/head/${src || 0}.png`);
  } else {
    return imgSrc(src)
  }
}

function goBack() {
  uni.navigateBack();
}

function goLottery(item: any) {
  goRoute('/pages/lottery/oddbet', { LotteryCode: item.LotteryCode, TypCode: item.LotteryType });
}
onLoad((options) => {
  if (options) {
    options.Uid && options.Uid != userStore.user.Id && (Uid.value = options.Uid)
  }
})
onShow(() => {
  getUserInfo()
})
</script>

<style lang="scss" scoped>
.green {
  color: #00b96b;
}


.user-header {
  background: #fff;
  position: relative;

  .back-icon {
    position: absolute;
    top: 28rpx;
    left: 30rpx;
    z-index: 99;
    /* #ifdef APP-PLUS */
    top: var(--status-bar-height);
    /* #endif */
  }



  .text {
    font-size: 22rpx;
    color: rgba(109, 127, 179, 0.53);
  }
}

.recent-activities {
  background-color: #ffffff;
  padding: 14rpx 28rpx 16rpx 36rpx;
  margin-bottom: 16rpx;
  position: relative;

  &:before {
    content: "";
    position: absolute;
    top: 0;
    left: 7rpx;
    width: calc(100% - 14rpx);
    height: 2rpx;
    opacity: 0.25;
    background-color: #6d7fb3;
  }
}

.section-title {
  font-size: 34rpx;
  color: #4a4a4a;
}

.betting-info {
  background-color: #ffffff;
  padding: 33rpx 38rpx 23rpx;
  margin-bottom: 20rpx;
}

.info-row {
  display: flex;
  align-items: center;
  margin: 24rpx 0;
  padding: 25rpx 18rpx;
  border-radius: 13rpx;
  background-color: #f3f4fa;
  font-size: 30rpx;
  color: #868eb2;
}

.blue {
  color: #3366cc;
}

.recent-games,
.reward-income {
  background-color: #ffffff;
  padding: 38rpx 38rpx 20rpx;

  .name {
    margin-top: 15rpx;
    font-size: 24rpx;
    color: #454547;
  }
}

.scroll {
  background-color: #f3f4fa;
}
.orange .bg-\[\#902df5\] {
  background-color: #fc5800 !important;
}
</style>
