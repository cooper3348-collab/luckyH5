<script setup lang="ts">
import { t } from '@/i18n/index';
import { ref, onMounted } from 'vue';
import { type IWithdrawAddressEditParams, delWithdrawDigit, checkWithdrawPassword, getWithdrawDigitList, getCashOutChannelList } from '@/api/cash';
import { hasWithdrawPassword } from '@/api/user';
// import { showToast } from 'vant';
import { useUser } from '@/store';
import DigitalWalletAdd from './DigitalWalletAdd.vue';
const showToast = uni.showToast;
// import Empty from '@/components/Empty/index.vue';
const mUser = useUser();

const isEdit = ref(false);
// const show = ref(false);
const props = defineProps<{ query: any }>();
const addRef = ref();
const hasPwd = ref(false);
const passRef = ref();
const deleteId = ref(0);
const haveChannel = ref(true);
const items = ref([] as IWithdrawAddressEditParams[]);
const handleChoose = (item: IWithdrawAddressEditParams) => {
  if (isEdit.value) {
    return;
  }
  // userStore.digitalData = item;
  // if (router.currentRoute.value.query.sel) {
  //   router.back();
  // }
};

const handleEdit = () => {
  isEdit.value = !isEdit.value;
};

const handleDelete = (Id: number) => {
  if (!hasPwd.value) {
    showToast({ icon: 'none', title: t('请先设置提现密码') });
    return;
  }

  deleteId.value = Id;
  // show.value = true;
  passRef.value.open('bottom');
  console.log('handleDelete', Id);
};

const getList = () => {
  if (props.query.ChannelCode == undefined) {
    getWithdrawDigitList().then((res) => {
      items.value = (res.data as IWithdrawAddressEditParams[]) || [];
      if (isEdit.value && items.value.length == 0) {
        isEdit.value = false;
      }
    });
  } else {
    getCashOutChannelList({
      CurrencyCode: (props.query?.CurrencyCode ?? '') + '',
      ChannelTyp: 6,
      ChannelCode: (props.query?.ChannelCode ?? '') + '',
      Device: (mUser.user.DevOs || 1) + ''
    }).then((res: any) => {
      let platList: string[] = [];
      if (res.data?.Rows) {
        platList = (
          (res.data.Rows || []) as {
            PlatCode: string;
          }[]
        ).map((X) => X.PlatCode);
      } else {
        platList = [];
        haveChannel.value = false;
      }
      getWithdrawDigitList().then((res) => {
        items.value = ((res.data as IWithdrawAddressEditParams[]) || []).filter((x: any) => platList.some((plat) => plat === x.PlatformCode));
        if (isEdit.value && items.value.length == 0) {
          isEdit.value = false;
        }
      });
    });
  }
};

onMounted(() => {
  getList();
  hasWithdrawPassword().then((res) => {
    if (res.data) {
      hasPwd.value = !!res.data.HasWithdrawPass;
    }
  });
});

const onConfirm = async (WithdrawPass: string) => {
  if (!WithdrawPass) {
    showToast({ icon: 'none', title: t('请输入提现密码') });
    return;
  }
  const res = await checkWithdrawPassword({ WithdrawPass: WithdrawPass });
  if (res?.status?.Code !== 'ES_1000') {
    return;
  }
  delWithdrawDigit({ Id: deleteId.value })
    .then((res) => {
      if (res?.status?.Code === 'ES_1000') {
        showToast({ icon: 'none', title: t('删除成功') });
        // show.value = false;
        getList();
        passRef.value.close();
      } else {
        showToast({ icon: 'none', title: res.status?.Msg, duration: 3000 });
      }
    })
    .finally(() => passRef.value.close());
};
</script>

<template>
  <div class="h-[100%]">
    <div class="f-row p-r f-cc h-[100rpx] fz-16">
      <span class="edit-text left-[10rpx] p-a" @tap="handleEdit">{{ isEdit ? $t('取消') : $t('编辑') }}</span>
      {{ props.query.sel ? $t('请选择货币地址') : $t('数字货币管理') }}
      <uni-icons type="closeempty" size="44rpx" class="p-a right-[20rpx] top-[20rpx]" @tap="$emit('close')" />
    </div>
    <!-- <div>
      <uni-icons type="plusempty" color="rgb(51,51,51)" size="32rpx" />
      <span class="edit-text" @tap="handleEdit">{{ isEdit ? $t('取消') : $t('编辑') }}</span>
    </div> -->
    <scroll-view scroll-y class="common-container h-[calc(100%-88rpx)]">
      <div class="main">
        <div class="add-wrap" v-if="haveChannel" @tap="addRef.open()">
          <!-- @tap="router.push({ name: 'digitalWalletAdd', query: { CurrencyCode: route.query.CurrencyCode, ChannelCode: route.query.ChannelCode } })" -->
          <div class="left">
            <uni-icons type="plusempty" color="rgb(51,51,51)" size="32rpx" />
            <span class="text-add-label">{{ $t('添加') }}</span>
          </div>
          <uni-icons type="right" color="rgb(51,51,51)" size="32rpx" />
        </div>
        <div class="total">{{ `${$t('共{len}张', { len: items.length })}` }}</div>
        <div class="list" v-if="items.length">
          <div :class="['item', mUser.digitalData.Id == item.Id ? 'active' : '']" v-for="item in items" :key="item.Id" @tap="handleChoose(item)">
            <div class="name text-n-e over">
              <van-text-ellipsis :content="item.Address" :expand-text="t('详情')" :collapse-text="t('收起')" />
            </div>
            <div class="f-row j-s-e fz-14 mt-[12rpx]" style="color: #666">
              <span>
                {{ item.PlatformName || item.Address }}
              </span>
              <span> {{ item.CurrencyName }}（{{ item.Currency }}） </span>
            </div>
            <div class="f-row fz-12 mt-[12rpx]" v-if="item.Alias" style="color: #888">
              {{ item.Alias }}
            </div>
            <uni-icons
              @tap="handleDelete(item.Id)"
              v-show="isEdit"
              type="clear"
              size="48rpx"
              class="right-[-16rpx] p-a top-[-16rpx]"
              color="rgba(0,0,0,0.6)"
            />
          </div>
        </div>
        <!-- <Empty v-else :des="$t('您还未绑定数字货币地址!')" /> -->
      </div>
    </scroll-view>
    <uni-popup ref="passRef" mask-click is-mask-click class="base-dialog-overlay">
      <!-- <div class="base-dialog-wrap">
        <div class="title">{{ $t('请输入提现密码') }}</div>
        <van-field v-model="WithdrawPass" :placeholder="$t('请输入提现密码')" />
        <div class="btns">
          <van-button type="primary" block @tap="onConfirm">{{ $t('确定') }}</van-button>
        </div>
      </div> -->
      <umy-pass @confirm="onConfirm" />
    </uni-popup>
    <uni-popup mask-click is-mask-click ref="addRef" class="base-dialog-overlay">
      <div class="bg-[#eee]">
        <digital-wallet-add :query="{}" @close="addRef.close(),getList()" />
      </div>
    </uni-popup>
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
    .van-button {
      height: 88rpx !important;
      margin-bottom: 20rpx !important;
    }
  }
}
.edit-text {
  color: rgb(12, 24, 108);
}
.main {
  padding: 20rpx;
  .add-wrap {
    display: flex;
    border-radius: 16rpx;
    padding: 20rpx;
    background-color: #fff;
    height: 96rpx;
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
