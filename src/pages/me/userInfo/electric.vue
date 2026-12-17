<script setup lang="ts">
import {ref, computed} from 'vue';
import {changeUserHead, systemUserHead, userInfoReview} from '@/api/user';
import {onShow} from '@dcloudio/uni-app';
import {imgSrc, uploadFile} from '@/api/axios';
import {useConfig, useUser} from '@/store';
import {t} from '@/i18n';
import {goRoute} from "@/utils/route";
import UmyImg from "@/components/umy-img.vue";

const imgUrlRef = ref();

const phone = ref('');
const area = ref(''); // 区号，后续可从接口赋值
const mUser = useUser();
const mConfig = useConfig();
const nameIsReview = ref(false)
const headIsReview = ref(false)
const list = ref([] as any)
const showChoose = ref(false)
const securityPhoneText = computed(() => {
  return t('绑定手机号码可以保护账号安全');
});


const navigateToModifyNickname = () => {
  const number = mConfig.getUpdateNick()
  if (nameIsReview.value) {
    return uni.showToast({icon: 'none', title: t('昵称修改审核中'), position: 'top', duration: 3e3});
  } else if (mUser.user.RechargeCnt >= number) {
    return uni.navigateTo({
      url: `/pages/me/menu?name=modifyNickname&nickname=${mUser.user.NickName || ''}`
    });
  } else {
    uni.showToast({
      icon: 'none',
      title: t(`昵称修改需要至少`) + number + t(`次充值，请先充值。`),
      position: 'top',
      duration: 3e3
    })
  }
};

const navigateToModifyPhone = () => {
  if (mUser.user?.Phone) {
    uni.showToast({
      icon: 'none',
      title: t('手机绑定后后不可二次修改，或者联系客服进行修改！'),
      position: 'top',
      duration: 3e3
    })
  } else {
    uni.navigateTo({
      url: `/pages/me/menu?name=modifyPhone&phone=${encodeURIComponent(phone.value || '')}&area=${encodeURIComponent(area.value || '')}`
    });
  }
};
async function uploadImage(){
  showChoose.value=false
  const r = await uni.chooseImage({ count: 1 });
  const tempFilePath = r.tempFilePaths[0];
  const data = await uploadFile('file', tempFilePath);
  if (data?.status?.Code === 'ES_1000') {
    await upUserInfo(data.data?.FilePath);
  }
}
const onEditAvatar = () => {
  if (headIsReview.value) {
    return uni.showToast({icon: 'none', title: t('头像修改审核中'), position: 'top', duration: 3e3});
  } else {
    showChoose.value = true
  }

};

async function upUserInfo(FilePath: string, close = false) {
  if (close) {
    imgUrlRef.value.close();
  }
  const resp = await changeUserHead({Head: FilePath});
  if (resp?.status?.Code === 'ES_1000') {
    await mUser.apiUser(false);
    uni.showToast({title: t('头像已更新'), icon: 'success'});
  } else if (resp?.status?.Code === 'ES_1004') {
    uni.showToast({title: resp?.status?.Msg, icon: 'success'});
    headIsReview.value = true
  } else {
    uni.showToast({title: resp?.status?.Msg || t('头像更新失败'), icon: 'none'});
  }
}

onShow(() => {
  mUser.apiUser(false);
  mConfig.apiShowList();
  userInfoReview({
    Typ: 2
  }).then((res) => {
    nameIsReview.value = res.data.IsReview
  })
  systemUserHead().then((res) => {
    list.value = res.data.Rows
    console.log(list.value)
  })
  userInfoReview({
    Typ: 1
  }).then((res) => {
    headIsReview.value = res.data.IsReview
  })
});
const navigateToModifyBirthday = () => {
  if (mConfig.showUserConfig(6) || !mUser.user.Birthday) {
    return uni.navigateTo({
      url: `/pages/me/menu?name=modifyBirthday&birthday=${encodeURIComponent(mUser.user.Birthday || '')}`
    });
  }
  uni.showToast({
    icon: 'none',
    title: t('生日绑定后不可二次修改，或者联系客服进行修改！'),
    position: 'top',
    duration: 3e3
  });
};
// 可以根据需要添加更多方法，例如点击列表项的跳转逻辑
</script>

<template>
  <view class="user-info-page">
    <view class="section info-list">
      <view class="list-item f-a-c" @tap="onEditAvatar">
        <text class="label">{{ t('修改头像:') }}</text>
        <view class="value-container">
          <div class="f-col f-a-c f-cc">
            <umy-img :src="imgSrc(mUser.user.Head)" class="w-[80rpx] h-[80rpx] rounded-full"
                     :defaultImg="`@/static/lottery/me/head/0.png`"/>
          </div>
          <umy-item-right/>
        </view>
      </view>
      <view class="list-item" @tap="navigateToModifyNickname">
        <text class="label">{{ t('修改昵称:') }}</text>
        <view class="value-container">
          <text class="value">{{ mUser.user?.NickName }}</text>
          <umy-item-right/>
        </view>
      </view>
    </view>
    <view class="bg-[#F4F5FB] h-[23rpx]"/>
    <!-- 账户安全设置 -->
    <view class="section security-list">
      <view class="list-item last-item">
        <text class="label">{{ t('登录账户:') }}</text>
        <view class="value-container  pr-[5rpx]">
          <text class="value action-text">{{ mUser.user.Account }}</text>
          <uni-icons type="locked" size="14" style="color: #999 !important;"></uni-icons>
        </view>
      </view>
      <view class="list-item last-item" @tap="goRoute('/pages/bigStage/homepage?Uid=')">
        <text class="label">{{ t('个人主页:') }}</text>
        <view class="value-container">
          <text class="value action-text">{{ t('设置') }}</text>
          <umy-item-right/>
        </view>
      </view>
      <!-- 密保手机号 -->
      <view class="list-item last-item" @tap="navigateToModifyPhone">
        <text class="label">{{ t('绑定手机:') }}</text>
        <view class="value-container">
          <text class="value action-text">{{ mUser.user?.Phone || securityPhoneText }}</text>
          <umy-item-right/>
        </view>
      </view>
      <!-- 生日 -->
      <view class="list-item" @tap="navigateToModifyBirthday" v-if="mConfig.showCanEditUserConfig(6)">
        <text class="label">{{ t('生日') }}</text>
        <view class="value-container">
          <text class="value setting-text" v-if="!mUser.user?.Birthday">{{ t('设置') }}</text>
          <text class="value" v-else>{{ mUser.user?.Birthday }}</text>
          <umy-item-right/>
        </view>
      </view>
      <view class="list-item last-item">
        <text class="label">{{ t('注册时间:') }}</text>
        <view class="value-container">
          <text class="value action-text">{{ mUser.user.CreatedAt }}</text>
          <uni-icons type="locked" size="14" style="color: #999 !important;"></uni-icons>
        </view>
      </view>
    </view>
    <nut-popup
        popup-name="mulPop"
        :visible="showChoose"
        @update:visible="(v) =>showChoose=v"
        :z-index="10000"
        round
        position="bottom"
    >
      <div class="p-[0rpx] bg-[#fff] text-[#000] rounded-[30rpx_30rpx_0_0]">
        <div class="uni-actionsheet uni-actionsheet_toggle ">
          <div class="uni-actionsheet__menu">
            <div >
              <div class="uni-actionsheet__cell" @tap="uploadImage">{{t('上传图片')}}</div>
              <div class="uni-actionsheet__cell" @tap="showChoose=false;imgUrlRef.open();">{{t('系统头像')}}</div>
            </div>
          </div>
          <div class="uni-actionsheet__action" @tap="showChoose=false">
            <div class="uni-actionsheet__cell" >{{t('取消')}}</div>
          </div>
        </div>
      </div>
    </nut-popup>
    <uni-popup ref="imgUrlRef" type="bottom">
      <view class="w-[100%] f-col f-a-c rounded-[30rpx_30rpx_0_0] p-r bg-[#eee] over">
        <b class="leading-[80rpx] w-[100%] text-center fz-14">{{ t('头像选择') }}</b>
        <uni-icons class="p-a right-[20rpx] top-[20rpx]" size="48rpx" @tap="imgUrlRef.close()" type="closeempty"/>
        <scroll-view scroll-y class="h-[690rpx] pb-[30rpx]">
          <view class="bg-[#eee] px-[20rpx] f-row j-auto f-w">
            <umy-img
                lazy
                v-for="src in list"
                :key="src.Id"
                class="w-[120rpx] h-[120rpx] mt-[20rpx]"
                @tap="upUserInfo(src.Head, true)"
                :src="imgSrc(src.Head)"
            ></umy-img>
          </view>
        </scroll-view>
      </view>
    </uni-popup>
  </view>
</template>

<style lang="scss" scoped>
.user-info-page {
  background-color: #f5f5f5;
  min-height: var(--view-def-h);

  .section {
    background-color: #ffffff;
    border-radius: 16rpx;
    padding: 0 26rpx;
    box-sizing: border-box;

    &.avatar-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 180rpx;
      margin-top: 0;
      margin-bottom: 20rpx;
      border-bottom: 1rpx solid #eee;
    }
  }

  .label {
    font-size: 28rpx;
    color: #333;
  }


  .list-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx 0;
    border-bottom: 1rpx solid #eee;

    &:last-child {
      border-bottom: none;
    }
  }

  .value-container {
    display: flex;
    align-items: center;

    .value {
      font-size: 28rpx;
      color: #999;
      margin-right: 10rpx;

      &.setting-text,
      &.action-text {
        color: #999;
      }
    }

    &.gender-options {
      .gender-radio-group {
        display: flex;
        align-items: center;
      }

      .radio-label {
        display: flex;
        align-items: center;
        font-size: 28rpx;
        color: #333;
        margin-left: 40rpx;

        &:first-child {
          margin-left: 0;
        }
      }

      .radio-wrapper {
        display: flex;
        align-items: center;
      }

      .gender-radio {
        transform: scale(0.7);
      }

      .gender-text {
        margin-left: 5rpx;
      }
    }
  }
}

:deep(.uni-actionsheet) {
  position: unset;
}
:deep(.uni-actionsheet__cell){
  position: relative;
  padding: 20rpx 12rpx;
  text-align: center;
  font-size: 36rpx;
  text-overflow: ellipsis;
  overflow: hidden;
  cursor: pointer;
}

:deep(.uni-actionsheet__action){
  margin-top:12rpx;
  border-radius: 10rpx;
  background-color: #fcfcfd;
}
:deep(.uni-actionsheet__menu){
  margin-top:12rpx;
}
</style>
