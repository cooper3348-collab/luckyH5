<script setup lang="ts">
import { t } from '@/i18n/index';
import { ref, onMounted } from 'vue';
import { getWithdrawAddressList, type IWithdrawAddressEditParams, delWithdrawAddress, checkWithdrawPassword } from '@/api/cash';
import { hasWithdrawPassword } from '@/api/user';
import { useUser } from '@/store';

import VirtualCoinAddressAdd from './VirtualCoinAddressAdd.vue';
const VirtualCoinAddressAddRef = ref();
const props = defineProps<{ query: any }>();
const userStore = useUser();
const passRef = ref();
const isEdit = ref(false);
const show = ref(false);
const addShow = ref(false);
const hasPwd = ref(false);
const deleteId = ref(0);
const items = ref([] as IWithdrawAddressEditParams[]);
const handleChoose = (idx: number) => {
  if (isEdit.value) {
    return;
  }
  // userStore.addressIndex = idx;
  // if (router.currentRoute.value.query.sel) {
  //   router.back();
  // }
};

const handleEdit = () => {
  isEdit.value = !isEdit.value;
};

const handleDelete = (Id: number) => {
  if (!hasPwd.value) {
    uni.showToast({ icon: 'none', title: t('请先设置提现密码') });
    return;
  }

  deleteId.value = Id;
  // show.value = true;
  passRef.value.open('center');
  console.log('handleDelete', Id);
};

const getList = () => {
  getWithdrawAddressList().then((res) => {
    if (props.query.CurrencyCode != undefined) {
      items.value = ((res.data as IWithdrawAddressEditParams[]) || []).filter((x: any) => x.Currency == props.query.CurrencyCode);
    } else {
      items.value = (res.data as IWithdrawAddressEditParams[]) || [];
    }
  });
};

onMounted(() => {
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = res.data.HasWithdrawPass;
    }
  });
  getList();
});

const onConfirm = async (WithdrawPass: string) => {
  if (!WithdrawPass) {
    uni.showToast({ icon: 'none', title: t('请输入提现密码') });
    return;
  }
  const res = await checkWithdrawPassword({ WithdrawPass: WithdrawPass });
  if (res.status?.Code !== 'ES_1000') {
    return;
  }
  delWithdrawAddress({ Id: deleteId.value, WithdrawPass: WithdrawPass }).then((res) => {
    if (res.status?.Code === 'ES_1000') {
      uni.showToast({ title: t('删除成功'), icon: 'none' });
      show.value = false;
      getList();
    } else {
      uni.showToast({ title: res.status?.Msg, icon: 'none', duration: 3000 });
    }
  });
};
</script>

<template>
  <div class="h-[100%]">
    <!-- <van-nav-bar :title="$t('地址管理')" fixed left-arrow @tap-left="() => router.back()" :border="false">
      <template #right>
        <span class="edit-text" @tap="handleEdit">{{ isEdit ? $t('取消') : $t('编辑') }}</span>
      </template>
    </van-nav-bar> -->
    <div class="f-row p-r f-cc h-[88rpx]">
      <span class="edit-text p-a left-[10rpx]" @tap="handleEdit">{{ isEdit ? $t('取消') : $t('编辑') }}</span>
      <uni-icons type="closeempty" size="44rpx" class="p-a right-[20rpx] top-[20rpx]" @tap="$emit('close')" />
      {{ $t('地址管理') }}
    </div>
    <scroll-view scroll-y class="common-container h-[calc(100%-88rpx)]">
      <div class="main">
        <div
          class="add-wrap"
          @tap="
            addShow=true
            // router.push({ name: 'VirtualCoinAddressAdd', query: { CurrencyCode: route.query.CurrencyCode, ChannelCode: route.query.ChannelCode } })
          "
        >
          <div class="left">
            <uni-icons type="plusempty" color="rgb(51,51,51)" size="32rpx" />
            <span class="text-add-label">{{ $t('添加') }}</span>
          </div>
          <uni-icons type="right" color="rgb(51,51,51)" size="32rpx" />
        </div>
        <div class="total">{{ `${$t('共{len}张', { len: items.length })}` }}</div>
        <div class="list">
          <div
            :class="['item p-r', userStore.addressIndex === item.Id ? 'active' : '']"
            v-for="(item, idx) in items"
            :key="item.Id"
            @tap="handleChoose(item.Id)"
          >
            <div class="name">{{ item.Address }}</div>
            <div class="fz-12">{{ item.Currency }}</div>
            <div v-if="item.Alias">{{ item.Alias }}</div>
            <uni-icons
              @tap="handleDelete(item.Id)"
              v-show="isEdit"
              class="f-row p-a right-[-20rpx] top-[-20rpx]"
              type="clear"
              size="48rpx"
              color="rgba(0,0,0,0.6)"
            />
          </div>
        </div>
      </div>
    </scroll-view>

    <uni-popup ref="passRef" mask-click is-mask-click class="base-dialog-overlay">
      <umy-pass @confirm="onConfirm" />
    </uni-popup>
    <nut-popup
        v-model:visible="addShow"
        :close-on-click-overlay="false"
        pop-class="w-[80%]"
        round>
      <div class="bg-[#eee]">
        <VirtualCoinAddressAdd :query="{}" @close="addShow=false, getList()" />
      </div>
    </nut-popup>
  </div>
</template>

<style lang="scss" scoped>
.base-dialog-overlay {
  &.van-popup:not(.van-toast) {
    border-radius: 20rpx !important;
    overflow: unset !important;
  }
}
.base-dialog-wrap {
  width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  position: relative;
  .title-icon {
    width: 112rpx;
    height: 112rpx;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    top: -56rpx;
  }
  .title {
    padding: 80rpx 0 40rpx;
    text-align: center;
    font-size: 36rpx;
    color: rgb(51, 51, 51);
    font-weight: 500;
  }
  .content {
    color: rgb(12, 24, 108);
    font-size: 32rpx;
    padding: 0 8rpx;
    text-align: center;
  }
  .btns {
    padding: 60rpx 20rpx 20rpx;
    button {
      line-height: 70rpx;
      height: 70rpx !important;
      margin-bottom: 20rpx !important;
    }
  }
}
.edit-text {
  color: rgb(12, 24, 108);
}
.main {
  padding: 0rpx 20rpx 20rpx;
  .add-wrap {
    display: flex;
    border-radius: 16rpx;
    padding: 20rpx;
    background-color: #fff;
    height: 86rpx;
    align-items: center;
    justify-content: space-between;
    .left {
      display: flex;
      align-items: center;
      > span {
        color: rgb(51, 51, 51);
        margin-left: 8rpx;
      }
    }
  }
  .total {
    color: rgb(51, 51, 51);
    text-align: right;
    padding: 52rpx 20rpx 0;
  }
  .list {
    .item {
      color: rgb(51, 51, 51);
      // height: 190rpx;
      border-radius: 16rpx;
      background: #fff;
      padding: 24rpx 20rpx;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      margin-top: 24rpx;
      border: 2rpx solid transparent;
      transition: all 0.3s;
      position: relative;
      .name {
        font-size: 32rpx;
      }
      &.active {
        border-color: rgb(12, 24, 108);
      }
      .van-icon {
        position: absolute;
        right: -6rpx;
        top: -6rpx;
      }
    }
  }
}
</style>
