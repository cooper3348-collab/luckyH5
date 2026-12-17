<script setup lang="ts">
import { ref, computed } from 'vue';
import {  changeUserHead, hasWithdrawPassword } from '@/api/user';
import { onShow } from '@dcloudio/uni-app';
import { uploadFile } from '@/api/axios';
import { useConfig, useUser } from '@/store';
import { t } from '@/i18n';
const imgUrlRef = ref();
// import { t } from '@/i18n'; // 暂时注释，如果不需要国际化
// import { useRouter } from 'vue-router'; // 暂时注释，如果不需要路由
// import { useUser } from '@/store'; // 暂时注释，如果不需要用户store
// import { hasWithdrawPassword } from '@/api/user'; // 暂时注释，如果不需要API调用
console.log(uni.showToast);

// 响应式数据
const securityPhoneSet = ref(false);
const phone = ref('');
const email = ref('');
const area = ref(''); // 区号，后续可从接口赋值
const mUser = useUser();
const mConfig = useConfig();


const hasPwd = ref(true)
function getHasPsw() {
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = res.data.HasWithdrawPass;
    }
  });
}


const securityPhoneText = computed(() => {
  return securityPhoneSet.value ? t('修改') : t('未设置');
});

const genderBool = computed(() => mConfig.showUserConfig(5) || !mUser.user.Gender);
function showGenderTig() {
  uni.showToast({ icon: 'none', title: t('性别设置后不可二次修改，或者联系客服进行修改！'), position: 'top', duration: 3e3 });
}


const navigateToModifyNickname = () => {
  if (mConfig.showUserConfig(7) || !mUser.user.Name) {
    return uni.navigateTo({
      url: `/pages/me/menu?name=modifyNickname&nickname=${mUser.user.NickName || ''}`
    });
  }

  return uni.showToast({ icon: 'none', title: t('昵称绑定后不可二次修改，或者联系客服进行修改！'), position: 'top', duration: 3e3 });
};
const navigateToModifyName = () => {
  if (mConfig.showUserConfig(4) || !mUser.user.Name) {
    return uni.navigateTo({
      url: `/pages/me/menu?name=modifyName&username=${encodeURIComponent(mUser.user.Name || '')}`
    });
  }
  return uni.showToast({ icon: 'none', title: t('名字绑定后不可二次修改，或者联系客服进行修改！'), position: 'top', duration: 3e3 });
};
const navigateToModifyEmail = () => {
  if (mConfig.showUserConfig(8) || !mUser.user.Email) {
    return uni.navigateTo({
      url: `/pages/me/menu?name=modifyEmail&email=${encodeURIComponent(mUser.user.Email || '')}`
    });
  }
  uni.showToast({ icon: 'none', title: t('邮箱绑定后不可二次修改，或者联系客服进行修改！'), position: 'top', duration: 3e3 });
};
const navigateToModifyBirthday = () => {
  if (mConfig.showUserConfig(6) || !mUser.user.Birthday) {
    return uni.navigateTo({
      url: `/pages/me/menu?name=modifyBirthday&birthday=${encodeURIComponent(mUser.user.Birthday || '')}`
    });
  }
  uni.showToast({ icon: 'none', title: t('生日绑定后不可二次修改，或者联系客服进行修改！'), position: 'top', duration: 3e3 });
};

const navigateToModifyPassword = (type: 'login' | 'withdraw') => {
  let url
  if (type == 'login') {
    url = `/pages/me/menu?name=modifyPassword&type=${type}`
  } else {
    url = `/pages/me/menu?name=modifyPassword&type=${type}&hasPwd=${hasPwd.value ? 1 : 0}`
  }
  uni.navigateTo({
    url: url
  });
};

const navigateToModifyPhone = () => {
  uni.navigateTo({
    url: `/pages/me/menu?name=modifyPhone&phone=${encodeURIComponent(phone.value || '')}&area=${encodeURIComponent(area.value || '')}`
  });
};

const onEditAvatar = () => {
  uni.showModal({
    title: t('上传提醒'),
    content: t('图片上传提醒，您可以自定义上传图片，或使用系统头像'),
    showCancel: true,
    cancelText: t('系统头像'),
    confirmText: t('上传图片'),
    success({ confirm }) {
      if (confirm) {
        uni.chooseImage({
          count: 1,
          success: async (res: any) => {
            const tempFilePath = res.tempFilePaths[0];
            const data = await uploadFile('file', tempFilePath);
            if (data?.status?.Code == 'ES_1000') {
              await upUserInfo(data.data?.FilePath);
            }
          }
        });
      } else {
        imgUrlRef.value.open();
      }
    }
  });
};

async function upUserInfo(FilePath: string, close = false) {
  if (close) {
    imgUrlRef.value.close();
  }
  const resp = await changeUserHead({ Head: FilePath });
  if (resp?.status?.Code === 'ES_1000') {
    await mUser.apiUser(false);
    uni.showToast({ title: t('头像已更新'), icon: 'success' });
  } else {
    uni.showToast({ title: resp?.status?.Msg || t('头像更新失败'), icon: 'none' });
  }
}

onShow(() => {
  mUser.apiUser(false);
  mConfig.apiShowList();
  getHasPsw()
});

// 可以根据需要添加更多方法，例如点击列表项的跳转逻辑
</script>

<template>
  <view class="user-info-page">
    <!-- 个人头像 -->
    <view class="section avatar-section">
      <view>
        <b class="text-[var(--theme-color)] fz-18">{{ mUser.user.Name ? mUser.user.Name : '未设置' }}</b>
        <p class="text-[#666] fz-13">{{ $t('上次登录') }}</p>
        <p class="text-[#666] fz-13">{{ mUser.user.LastLoginTime || '--' }}</p>
      </view>
      <view class="avatar-container" @tap="onEditAvatar">
        <umy-img class="avatar-image" :src="mUser.getUserImg" />
        <umy-img class="edit-icon" src="/static/lottery/me/edit.svg" />
      </view>
    </view>

    <!-- 个人信息列表 -->
    <view class="section info-list">
      <view class="list-item">
        <text class="fz-20 text-[#333]">{{ $t('账户信息') }}</text>
      </view>
      <!-- 昵称 -->
      <view class="list-item" @tap="navigateToModifyNickname">
        <text class="label">{{ t('昵称') }}</text>
        <view class="value-container">
          <text class="value">{{ mUser.user?.NickName }}</text>
          <uni-icons type="arrowright" size="14" color="#999"></uni-icons>
        </view>
      </view>
      <!-- 性别 -->
      <view class="list-item">
        <text class="label">{{ t('性别') }}</text>
        <view class="value-container gender-options">
          <nut-radio-group direction="horizontal" v-model="mUser.user.Gender">
            <nut-radio :label="1" :disabled="!genderBool && mUser.user.Gender != 1"
              @tap="!genderBool && showGenderTig()">{{ t('男') }}</nut-radio>
            <nut-radio style="--theme-color: #e12929" @tap="!genderBool && showGenderTig()"
              :disabled="!genderBool && mUser.user.Gender != 2" :label="2">
              {{ t('女') }}
            </nut-radio>
          </nut-radio-group>
          <!-- <nut-switch
            v-model="mUser.user.Gender"
            inactive-color="#e12929"
            :inactive-text="t('女')"
            :disabled="!genderBool"
            @change="onGenderChange"
            @tap="!genderBool && showGenderTig()"
            :active-text="t('男')"
            :active-value="1"
            :inactive-value="2"
          ></nut-switch> -->
        </view>
      </view>
      <!-- 姓名 -->
      <view class="list-item" @tap="navigateToModifyName">
        <text class="label">{{ t('姓名') }}</text>
        <view class="value-container">
          <text class="value">{{ mUser.user?.Name }}</text>
          <uni-icons type="arrowright" size="14" color="#999"></uni-icons>
        </view>
      </view>
      <!-- 生日 -->
      <view class="list-item" @tap="navigateToModifyBirthday">
        <text class="label">{{ t('生日') }}</text>
        <view class="value-container">
          <text class="value setting-text" v-if="!mUser.user?.Birthday">{{ t('设置') }}</text>
          <text class="value" v-else>{{ mUser.user?.Birthday }}</text>
          <uni-icons type="arrowright" size="14" color="#999"></uni-icons>
        </view>
      </view>
      <!-- 邮箱 -->
      <!-- <view class="list-item" @tap="navigateToModifyEmail">
        <text class="label">{{ t('邮箱') }}</text>
        <view class="value-container">
          <text class="value">{{ mUser.user?.Email }}</text>
          <uni-icons type="arrowright" size="14" color="#999"></uni-icons>
        </view>
      </view> -->
    </view>

    <!-- 账户安全设置 -->
    <view class="section security-list">
      <view class="list-item">
        <text class="fz-20 text-[#333]">{{ $t('安全验证') }}</text>
      </view>
      <!-- 登录密码 -->
      <view class="list-item" @tap="navigateToModifyPassword('login')">
        <text class="label">{{ t('登录密码') }}</text>
        <view class="value-container">
          <text class="value action-text">{{ t('修改') }}</text>
          <uni-icons type="arrowright" size="14" color="#999"></uni-icons>
        </view>
      </view>
      <!-- 提现密码设置 -->
      <view class="list-item" @tap="navigateToModifyPassword('withdraw')">
        <text class="label">{{ t('提现密码设置') }}</text>
        <view class="value-container">
          <text class="value action-text">{{ hasPwd ? t('修改') : t('设置') }}</text>
          <uni-icons type="arrowright" size="14" color="#999"></uni-icons>
        </view>
      </view>
      <!-- 密保手机号 -->
      <view class="list-item last-item" @tap="navigateToModifyPhone">
        <text class="label">{{ t('密保手机号') }}</text>
        <view class="value-container">
          <text class="value action-text">{{ mUser.user?.Phone || securityPhoneText }}</text>
          <uni-icons type="arrowright" size="14" color="#999"></uni-icons>
        </view>
      </view>
    </view>
    <uni-popup ref="imgUrlRef" type="bottom" >
      <view class="w-[100%] f-col f-a-c rounded-[30rpx_30rpx_0_0] p-r bg-[#eee] over unipop">
        <b class="leading-[80rpx] w-[100%] text-center fz-14">{{ t('头像选择') }}</b>
        <uni-icons class="p-a right-[20rpx] top-[20rpx]" size="48rpx" @tap="imgUrlRef.close()" type="closeempty" />
        <scroll-view scroll-y class="h-[690rpx] pb-[30rpx]">
          <view class="bg-[#eee] px-[20rpx] f-row j-auto f-w">
            <umy-img lazy v-for="src in 50" :key="src" class="w-[120rpx] h-[120rpx] mt-[20rpx]"
              @tap="upUserInfo(src - 1 + '', true)" :src="`/static/lottery/me/head/${src - 1}.png`"></umy-img>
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
  padding-top: 20rpx;

  .section {
    background-color: #ffffff;
    margin: 0 20rpx 20rpx;
    border-radius: 16rpx;
    padding: 0 30rpx;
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

  .avatar-container {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    position: relative;

    .avatar-image {
      width: 100%;
      height: 100%;
      border-radius: 50%;
    }

    .edit-icon {
      width: 40rpx;
      height: 40rpx;
      position: absolute;
      right: 0;
      bottom: 0;
    }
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
</style>
