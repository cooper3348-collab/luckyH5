<script setup lang="ts">
import { getLangApi, t } from '@/i18n';
// import BaseDialog from '@/components/Dialog/BaseDialog.vue';
import { addWithdrawAddress, getCurrencyList } from '@/api/cash';
// import { useUserStore } from "@/stores/user";

import { ref, onMounted } from 'vue';
import { useConfig } from '@/store';
// import copyIcon from '@/assets/icons/copy.svg';
// import { showToast } from 'vant';
const showToast = (msg: string) => uni.showToast({ icon: 'none', title: msg });
const props = defineProps<{ query: any }>();

const form = ref({} as any);
const dialogRef = ref(false);
const name = ref('');
const emits = defineEmits(['close']);
const address = ref('');
const currencyList = ref([] as any);

const handleCopy = async () => {
  uni.setClipboardData({ data: address.value, showToast: true });
};

const handleSubmit = () => {
  addWithdrawAddress({ ...form.value }).then((res: any) => {
    if (res.status?.Code === 'ES_1000') {
      // dialogRef.value.open();
      const title = t('设置成功');
      const content = t('添加地址成功');
      uni.showModal({
        title,
        content,
        showCancel: false,
        confirmText: t('确定'),
        success({ cancel, confirm }) {
          onConfirm(); //回退
        }
      });
    } else {
      showToast(res.data.status?.Msg);
    }
  });
};
const onConfirm = () => {
  emits('close');
};
onMounted(() => {
  getCurrencyList({
    Idx: 1,
    Size: 50,
    Code: '',
    Typ: 2, //  0:所有币种，1:法币 2:虚拟币
    Lang: getLangApi()
  }).then((res: any) => {
    if (res?.status?.Code === 'ES_1000') {
      const { Rows } = res?.data || {};
      if (Rows?.length > 0) {
        if (props.query?.CurrencyCode !== undefined) {
          currencyList.value = Rows.filter((x: any) => x.Code == props.query.CurrencyCode).map((item: any) => {
            return {
              ...item,
              text: item.Name,
              value: item.Code
            };
          });
          if (currencyList.value.length > 0) {
            form.value.Currency = currencyList.value[0].Code;
          }
        } else {
          currencyList.value = Rows.map((item: any) => {
            return {
              ...item,
              text: item.Name,
              value: item.Code
            };
          });
          form.value.Currency = currencyList.value[0].Code;
        }
      }
    }
  });
});

function textInput(e: any) {
  form.value.Address = (e.target.value as string).replace(new RegExp(' ', 'g'), '');
}
const mConfig = useConfig();
</script>

<template>
  <div class="virtual-coin-address-container">
    <div class="f-row p-r f-cc h-[100rpx]">
      {{ $t('添加提现地址') }}
      <uni-icons type="closeempty" size="44rpx" class="p-a right-[20rpx] top-[20rpx]" @tap="$emit('close')" />
    </div>
    <div class="main" :class="{ 'soll-hpx': mConfig.keyboardHeight > 1 }">
      <div class="card">
        <div class="text-wrap">
          <uni-data-select :placeholder="$t('请选择币种')" v-model="form.Currency" :localdata="currencyList" />
        </div>
        <div class="text-wrap">
          <input type="text" confirm-type="next" :placeholder="$t('虚拟币公链')" disabled />
        </div>
        <div class="text-wrap">
          <input class="name-input" type="text" confirm-type="next" :placeholder="$t('姓名')" v-model="form.RealName" />
        </div>
        <!-- <div class="text-wrap">
          <input class="name-input" type="text" :placeholder="$t('网路')" v-model="form.Network" />
        </div> -->
        <div class="text-wrap">
          <div class="f-row f-a-c">
            <input class="address-input" confirm-type="next" type="done" :placeholder="$t('地址')" v-model="form.Address" @change="textInput" />
            <uni-icons type="compose" @tap="handleCopy" />
          </div>
          <!-- <img :src="copyIcon" class="copy-icon" alt="" @tap="handleCopy" /> -->
        </div>
        <button class="theme-color" type="primary" block :disabled="!form.Currency||!form.Address || !form.RealName" @tap="handleSubmit">{{ $t('提交') }}</button>
      </div>
    </div>
    <!-- <BaseDialog
      ref="dialogRef"
      :title="$t('设置成功')"
      :content="$t('添加地址成功')"
      :closeOnClickOverlay="false"
      type="success"
      :confirmText="$t('确定')"
      @handleConfirm="onConfirm"
    /> -->
  </div>
</template>

<style lang="scss" scoped>
.virtual-coin-address-container {
  background: rgb(245, 245, 245);
}

.main {
  padding: 0rpx 20rpx 30rpx;

  .card {
    border-radius: 20rpx;
    background: #fff;
    padding: 20rpx 28rpx;

    .text-wrap {
      // height: 112rpx;
      // line-height: 112rpx;
      &:first-of-type {
        padding-inline: 0;
      }
      border-radius: 10rpx;
      border: 2rpx solid rgb(238, 238, 238);
      width: 100%;
      background: #fff;
      padding: 0 30rpx;
      color: rgb(51, 51, 51);
      margin-top: 32rpx;
      position: relative;

      .label-text {
        position: absolute;
        left: 30rpx;
        top: -32rpx;
        color: rgb(153, 153, 153);
        font-size: 24rpx;
      }

      input {
        width: 100%;
        background: #fff;
        height: 70rpx;
        font-size: 24rpx;
        &.address-input {
          padding-right: 60rpx;
        }
      }

      .copy-icon {
        position: absolute;
        right: 20rpx;
        top: 50%;
        transform: translateY(-50%);
        width: 48rpx;
        height: 48rpx;
      }

      .van-dropdown-menu {
        position: absolute;
        top: 32rpx;
        height: 40rpx;
        padding: 0 30rpx;
        left: 0;
        right: 0;
      }
    }

    button {
      height: 70rpx !important;
      margin-top: 32rpx !important;
      font-size: 26rpx;
      line-height: 70rpx;
      margin-bottom: 20rpx !important;
    }
  }
  :deep(.uni-select) {
    border-color: transparent;
  }
}
</style>
