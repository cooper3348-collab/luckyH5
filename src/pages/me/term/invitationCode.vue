<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { inviteCodeList } from '@/api/user';
import { useUser } from '@/store';
import AddInvitation from './add.vue';
import viewHead from '@/pages/view/head.vue';
const userStore = useUser();
const showAdd = ref(false);
const selectItem = ref({
  name: '',
  code: '',
  id: 0,
  SubRebate: 0,
  typ: 0
});
const list: any = ref([]);
const getData = () => {
  inviteCodeList().then((res) => {
    list.value = res.data || [];
  });
};

const clickItem = (item: any) => {
  selectItem.value = {
    id: item.Id,
    name: item.DisplayName,
    code: item.SpreadCode,
    SubRebate: item.SubRebate,
    typ: item.Typ
  };
  showAdd.value = true;
};
const clickAdd = () => {
  selectItem.value.id = 0;
  selectItem.value.SubRebate = 0;
  selectItem.value.typ = 2;
  selectItem.value.name = '';
  showAdd.value = true;
};

onMounted(() => {
  getData();
});
const goBack = () => {
  //强制关闭本页
  uni.navigateBack();
};
</script>

<template>
  <umy-theme class="text-[#000]">
    <view-head>
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </view-head>
    <scroll-view scroll-y class="p-r w-[100%] h-[var(--layout-nonav-view-h)]">
      <div class="h-[94rpx] f-row f-cc bg-[#eee]">{{ $t('邀请码') }}</div>
      <div class="f-col m-[20rpx]">
        <div
          class="f-row j-s-e f-a-c pt-[44rpx] pb-[44rpx] pl-[24rpx] pr-[24rpx] mb-[20rpx] item"
          v-for="item in list"
          :key="item.Id"
          @tap.stop="clickItem(item)"
        >
          <div>{{ item.DisplayName }}</div>
          <div class="f-a-c f-row">
            <span>{{ item.SpreadCode }}</span>
            <uni-icons type="right" class="ml-[20rpx]" />
          </div>
        </div>
      </div>
      <div v-if="userStore.user.IsAgent" @tap="clickAdd" class="add pt-[24rpx] pb-[24rpx] ml-[40rpx] mr-[40rpx]">{{ $t('新增邀请码') }}</div>
    </scroll-view>
    <AddInvitation :select-item="selectItem" v-model:show="showAdd" @reload="getData()" />
  </umy-theme>
</template>

<style lang="scss" scoped>
.baskets_box {
  background-color: white;
}
.item {
  color: #333333;
  border-radius: 20rpx;
  background-color: var(--theme-n-color-3, #ffffff);
  font-size: 28rpx;
  span {
    color: var(--theme-color, #0c186c);
  }
}
.add {
  background-color: var(--theme-color, #0c186c);
  border-radius: 16rpx;
  color: white;
  text-align: center;
}
</style>
