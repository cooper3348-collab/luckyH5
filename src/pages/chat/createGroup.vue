<template>
  <umy-theme class="lottery text-[#000]">
    <view-head>
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </view-head>
    <div class="h-[94rpx] f-row f-cc bg-[#eee]">{{ $t('创建微群') }}</div>
    <div class="f-col p-[20rpx] pt-[28rpx] back_box bg-[var(--theme-n-color-2,#eeeeee)] h-[100%]">
      <div class="f-col f-a-c p-[24rpx] bg-[var(--theme-n-color-3,#ffffff)]">
        <div class="f-col w-[100%] item-card">
          <Item
            v-for="data in dataUsers"
            @tap.stop="updateData(data)"
            :key="data.Account"
            :src="data.Head"
            :name="data.Account + (data.NickName ? ' (' + data.NickName + ') ' : '')"
          >
            <nut-checkbox v-model="data.check" />
            <!--            <nut-icon size="24" color="rgb(253, 176, 26)" name="passed" v-if="usernames.find((x) => x.Account == data.Account)" />-->
          </Item>

          <div class="f-col fz14 f-cc p-[20rpx]">
            <p v-if="queryData.loading" style="color: #ddd" class="f-row f-a-c">{{ $t('获取中...') }}</p>
            <p @tap.stop="userList(true)" v-else-if="dataUsers.length < queryData.Count && !queryData.loading">
              {{ $t('获取更多') }}
            </p>
            <p v-else>
              {{ $t('没有更多了') }}
            </p>
          </div>
        </div>
        <nut-sticky position="bottom" offset-bottom="20" class="w-[600rpx]">
          <nut-button
            type="primary"
            style="width: 100%"
            class="mt-[24rpx] mb-[24rpx] w-[100%]"
            :disabled="!usernames.length"
            color="var(--theme-color, #0c186c)"
            @tap.stop="openDialog"
          >
            {{ $t('创建群聊') }}
          </nut-button>
          <div class="f-row j-s-e mt-[20rpx]">
            <nut-button style="width: 48%" type="primary" :disabled="usernames.length == dataUsers.length" @tap.stop="usernames = [...dataUsers]">
              {{ $t('全选') }}({{ usernames.length }})
            </nut-button>
            <nut-button style="width: 48%" :disabled="!usernames.length" type="primary" @tap.stop="usernames = []">{{ $t('清空') }}</nut-button>
          </div>
        </nut-sticky>
      </div>
    </div>
    <nut-dialog v-model:visible="show" :title="t('设置群信息')" :close-on-click-overlay="false" show-cancel-button @ok="onConfirm">
      <view class="form-box">
        <!-- 上传头像 -->
        <view class="f-col f-a-c j-c-c mb-[20rpx]">
          <image v-if="rdata.AvatarUrl" :src="rdata.AvatarUrl" class="w-[100rpx] h-[100rpx]" mode="aspectFill" />
          <nut-button type="primary" size="small" @tap="chooseAvatar">
            {{ rdata.AvatarUrl ? t('重新上传') : t('上传群头像') }}
          </nut-button>
        </view>

        <!-- 群名称 -->
        <nut-input v-model="rdata.Name" :placeholder="t('设置群名称')" clearable />

        <!-- 群简介 -->
        <nut-input v-model="rdata.Introduction" :placeholder="t('设置简介')" type="textarea" clearable />
      </view>
    </nut-dialog>
  </umy-theme>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';
import { Item } from './components';
import { createGroup, type userInfo } from '@/api/im/group';
import { t } from '@/i18n';
import { getFriendList } from '@/api/im/friend';
import UmyTheme from '@/components/umy-theme.vue';
import viewHead from '@/pages/view/head.vue';
const usernames = ref<userInfo[]>([]);
const dataUsers = ref<userInfo[]>([]);
const queryData = reactive({
  Count: 0,
  loading: false
});
const show = ref(false);
const rdata = ref({
  AvatarUrl: '',
  Name: '',
  Introduction: '',
  UserAccount: []
});

function openDialog() {
  Object.assign(rdata.value, {
    Name: '',
    AvatarUrl: '',
    Introduction: '',
    UserAccount: (usernames.value || []).map((x) => x.Account)
  });
  show.value = true;
}
function chooseAvatar() {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0];
      // 先本地显示
      rdata.value.AvatarUrl = tempFilePath;
    }
  });
}
async function onConfirm() {
  if (!rdata.value.Name) {
    uni.showToast({
      icon: 'none',
      title: t('群名称不能为空')
    });
    return false;
  }
  const data = await createGroup(rdata.value);
  if (data.status?.Code === 'ES_1000') {
    uni.showToast({
      icon: 'success',
      title: t('创建成功')
    });
    uni.setStorageSync('ChatPageVal', 'PageGroup');
    uni.navigateBack();
  }
}
const goBack = () => {
  uni.navigateBack();
};
const page = reactive({ Idx: 1, Size: 10 });
async function userList(bool = false) {
  if (queryData.loading) {
    return;
  }
  if (bool) {
    page.Idx += 1;
  }
  queryData.loading = true;

  const req = await getFriendList(page);
  if (req.status?.Code == 'ES_1000') {
    dataUsers.value.push(...(req.data?.List || []));
    queryData.Count = req.data?.Count || 0;
  }
  queryData.loading = false;
}

function updateData(item: userInfo) {
  const index = usernames.value.findIndex((x) => x.Account == item.Account);
  if (index > -1) {
    item.check = false;
    usernames.value.splice(index, 1);
  } else {
    item.check = true;
    usernames.value.push(item);
  }
}

onMounted(() => {
  userList();
});
</script>

<style scoped lang="scss">
:deep(.nut-popup) {
  --nut-white: var(--theme-n-color-3, #ffffff);
}
</style>
