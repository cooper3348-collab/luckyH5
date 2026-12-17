<script setup lang="ts">
import { t } from '@/i18n';
import { ref, onMounted } from 'vue';
import { getBankCardList, type IBankListData, delBankCard } from '@/api/cash';
import { hasWithdrawPassword } from '@/api/user';
import { useUser } from '@/store';
import bankCardAdd from './BankCardAdd.vue';

const mUser = useUser();
const props = defineProps<{ query: any }>();
const isEdit = ref(false);
const show = ref(false);
const hasPwd = ref(false);
const deleteId = ref(0);
const dialogRef = ref();
const addRef = ref();
const addShow = ref(false);

const items = ref([] as IBankListData[]);
const handleChoose = (idx: number) => {
  if (isEdit.value) {
    return;
  }
  mUser.bankIndex = idx;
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
  dialogRef.value.open();
};

const getList = () => {
  getBankCardList(+(props.query.typ || '')).then((res) => {
    items.value = ((res.data as IBankListData[]) || []).filter((X) => (props.query.Currency ? X.Currency == props.query.Currency : true));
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

const onConfirm = (WithdrawPass: string) => {
  if (!WithdrawPass) {
    uni.showToast({ icon: 'none', title: t('请输入提现密码') });
    return;
  }
  delBankCard({ Id: deleteId.value, WithdrawPass: WithdrawPass })
    .then((res) => {
      if (res?.status?.Code === 'ES_1000') {
        uni.showToast({ icon: 'none', title: t('删除成功') });
        show.value = false;
        getList();
      } else if (res.status?.Msg) {
        uni.showToast({ icon: 'none', title: res.status?.Msg, duration: 3000 });
      }
    })
    .finally(() => {
      dialogRef.value.close();
    });
};
</script>

<template>
  <div class="h-[100%]">
    <div class="f-row f-cc p-r py-[20rpx]">
      <span class="edit-text p-a left-[10rpx]" @tap="handleEdit">{{ isEdit ? $t('取消') : $t('编辑') }}</span>
      {{ (props.query?.name || '').toString() || $t('银行卡') }}
      <uni-icons type="closeempty" size="44rpx" class="p-a right-[20rpx] top-[20rpx]" @tap="$emit('close')" />
    </div>
    <scroll-view scroll-y class="common-container h-[calc(100%-88rpx)]">
      <div class="main">
        <div class="add-wrap" @tap="addShow = true">
          <div class="left">
            <uni-icons type="plusempty" color="rgb(51,51,51)" size="32rpx" />
            <span class="text-add-label">{{ $t('添加') }}</span>
          </div>
          <uni-icons type="right" size="32rpx" />
        </div>
        <div class="total">{{ `${$t('共{len}张', { len: items.length })}` }}</div>
        <div class="list">
          <div :class="['p-r item', mUser.bankIndex === item.Id ? 'active' : '']" v-for="item in items" :key="item.Id" @tap="handleChoose(item.Id)">
            <div class="name f-row j-s-e">
              <span>
                {{ item.BankName || item.Remark }}
              </span>
              <span style="color: #0006">{{ item.RealName.replace(/[\s\S]/g, ($1, index) => (index == 0 ? $1 : '*')) }}</span>
            </div>
            <div>
              {{ item.CardNumber }}
            </div>
            <div class="p-a fz-26 text-[#ccc5] right-[0rpx] bottom-[0rpx]" style="transform: rotateZ(-36deg)">{{ item.Currency }}</div>
            <div>{{ item.Outlets }}</div>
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
    <uni-popup mask-click is-mask-click ref="dialogRef" class="base-dialog-overlay">
      <umy-pass @confirm="onConfirm" />
    </uni-popup>
    <nut-popup v-model:visible="addShow" :close-on-click-overlay="false" pop-class="w-[90%]" round>
      <div class="bg-[#eee]">
        <bank-card-add :query="query" @close="(addShow = false), getList()" />
      </div>
    </nut-popup>
    <!--    <uni-popup mask-click is-mask-click ref="addRef" class="base-dialog-overlay">-->
    <!--     -->
    <!--    </uni-popup>-->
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
    top: -54rpx;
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
      height: 190rpx;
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

      .uni-icons {
        position: absolute;
        right: -6rpx;
        top: -6rpx;
      }
    }
  }
}
</style>
