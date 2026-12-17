<script setup lang="ts">
import { addWithdrawDigit, getCashOutChannelList, getCurrencyList, getWithdrawChannelList } from '@/api/cash';
import { ref, onMounted, watch } from 'vue';
// import copyIcon from '@/assets/icons/copy.svg';
import { useConfig, useUser } from '@/store';
import { getLangApi, t } from '@/i18n';
import { goBack, goRoute } from '@/utils/route';
const mUser = useUser();

const showToast = uni.showToast;
const dialogRef = ref(false);
const address = ref({ Address: '', Alias: '', Currency: '', PlatformCode: '', RealName: '' });
const props = defineProps<{ query: any }>();
const handleCopy = async () => {
  await uni.setClipboardData({ data: address.value.Address, showToast: true });
};

const handleSubmit = () => {
  addWithdrawDigit(address.value).then((res: any) => {
    console.log(res, '------');

    if (res?.status?.Code === 'ES_1000') {
      const title = t('设置成功');
      const content = t('添加数字地址成功');
      uni.showModal({
        title,
        content,
        showCancel: false,
        confirmText: t('确定'),
        success({ cancel, confirm }) {
          onConfirm(); //回退
        }
      });
      dialogRef.value = true;
    } else {
      showToast({ icon: 'none', title: res.status?.Msg, duration: 3000 });
    }
  });
};
const onConfirm = () => {
  // router.back();
  emits('close');
};

function textInput(e: any) {
  address.value.Address = (e.target.value as string).replace(new RegExp(' ', 'g'), '');
}
const currencyList = ref<
  {
    text: string;
    value: string;
    Code: string;
  }[]
>([]);
const nameRef = ref();
function isName() {
  mUser.apiUser().then(() => {
    if (!mUser.user.Name.trim()) {
      // dialogRef2.value = true;
      uni.showModal({
        title: t('温馨提示'),
        content: t('检测到您还未绑定真实姓名'),
        showCancel: false,
        confirmText: t('立即绑定'),
        success({ confirm }) {
          if (confirm) {
            // 修改名称
            // uni.navigateTo({})
            nameRef.value.open('center');
          }
        }
      });
    }
  });
}

onMounted(() => {
  isName();
  getCurrencyList({
    Idx: 1,
    Size: 50,
    Code: '',
    Typ: 1, //  0:所有币种，1:法币 2:虚拟币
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
            address.value.Currency = currencyList.value[0].Code;
          }
        } else {
          currencyList.value = Rows.map((item: any) => {
            return {
              ...item,
              text: item.Name,
              value: item.Code
            };
          });
          let have = false;
          currencyList.value.map((item: any) => {
            if (item.Code == mUser.user.Currency) {
              address.value.Currency = item.Code;
              have = true;
            }
          });
          if (!have) {
            address.value.Currency = currencyList.value[0].Code;
          }
        }
      }
    }
  });
});
watch(
  () => address.value.Currency,
  () => {
    if (address.value.Currency) {
      get(address.value.Currency);
    }
  }
);
const emits = defineEmits(['close']);
const Platformlist = ref<{ text: string; value: string }[]>([]);
function upClose(bool: boolean) {
  if (bool) {
    nameRef.value.close();
  } else {
    uni.showToast({
      icon: 'none',
      title: t('取消设置操作，请先设置真实姓名')
    });
    emits('close');
  }
}
function get(Currency: string) {
  Platformlist.value = [];
  address.value.PlatformCode = '';
  getCashOutChannelList({
    CurrencyCode: Currency,
    ChannelTyp: 6,
    ChannelCode: (props?.query?.ChannelCode ?? '') + '',
    Device: (mUser.user.DevOs || 1).toString()
  }).then((res: any) => {
    if (res.data?.Rows) {
      Platformlist.value = (
        (res.data.Rows || []) as {
          ChannelCode: string;
          CurrencyCode: string;
          Id: number;
          MaxLimit: string;
          MinLimit: string;
          Name: string;
          PlatChannelCode: string;
          PlatCode: string;
          Rate: string;
        }[]
      ).map((X) => ({
        text: X.Name,
        value: X.PlatCode
      }));
      if (Platformlist.value[0]?.value) {
        address.value.PlatformCode = Platformlist.value[0].value;
      }
    }
  });
}
const mConfig = useConfig();
</script>

<template>
  <div class="virtual-coin-address-container">
    <div class="f-row p-r f-cc h-[100rpx]">
      {{ $t('添加数字货币地址') }}
      <uni-icons type="closeempty" size="44rpx" class="p-a right-[20rpx] top-[20rpx]" @tap="$emit('close')" />
    </div>
    <div class="main" :class="{ 'soll-hpx': mConfig.keyboardHeight > 1 }">
      <div class="card">
        <div class="text-wrap sel">
          <uni-data-select :placeholder="$t('请选择币种')" v-model="address.Currency" :localdata="currencyList" />
        </div>
        <div class="text-wrap">
          <input type="text" confirm-type="next" :placeholder="$t('姓名')" v-model="address.RealName" />
        </div>
        <div class="text-wrap sel">
          <uni-data-select confirm-type="next" :placeholder="$t('请选择平台')" v-model="address.PlatformCode"
            :localdata="Platformlist" />
        </div>
        <div class="text-wrap">
          <input confirm-type="next" class="address-input" type="text" :placeholder="$t('数字货币地址')"
            v-model="address.Address" @change="textInput" />
          <!-- <img :src="copyIcon" class="copy-icon" alt="" @tap="handleCopy" /> -->
        </div>
        <div class="text-wrap">
          <input class="name-input" confirm-type="done" type="text" :placeholder="$t('备注（选填）')"
            v-model="address.Alias" />
        </div>
        <button type="primary" block :disabled="!address.Address || !address.Currency || !address.PlatformCode"
          @tap="handleSubmit">
          {{ $t('提交') }}
        </button>
      </div>
    </div>
    <uni-popup mask-click is-mask-click ref="nameRef">
      <umy-upname typ="Name" @close="upClose" showClose />
    </uni-popup>
    <!-- <nut-dialog
      v-model:visible="dialogRef"
      :title="$t('设置成功')"
      :ok-text="$t('确定')"
      @ok="onConfirm"
      :content="$t('添加数字货币地址成功')"
      no-cancel-btn
    ></nut-dialog>
    <nut-dialog
      v-model:visible="dialogRef2"
      :title="$t('温馨提示')"
      :ok-text="$t('立即绑定')"
      @ok="goRoute('pages/me/menu?name=modifyName')"
      @cancel="goBack()"
      :content="$t('检测到您还未绑定真实姓名')"
      :cancel-text="$t('返回')"
    ></nut-dialog> -->

    <!-- <BaseDialog
      ref="dialogRef"
      :title="$t('设置成功')"
      :content="$t('添加数字货币地址成功')"
      :closeOnClickOverlay="false"
      type="success"
      :confirmText="$t('确定')"
      @handleConfirm="onConfirm"
    />
    <BaseDialog
      ref="dialogRef2"
      :title="$t('温馨提示')"
      :content="$t('检测到您还未绑定真实姓名')"
      :closeOnClickOverlay="false"
      type="info"
      :showCancelButton="true"
      @handleCancel="router.back()"
      :cancel-text="$t('返回')"
      :confirmText="$t('立即绑定')"
      @handleConfirm="router.push('/me/editInfo?keyName=Name')"
    /> -->
  </div>
</template>

<style lang="scss" scoped>
.virtual-coin-address-container {
  background: #eee;
}

.main {


  .card {
    border-radius: 20rpx;
    background: #fff;
    padding: 20rpx 28rpx;

    .text-wrap {

      // height: 112rpx;
      // line-height: 224rpx;
      &.sel {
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
      line-height: 70rpx;
      margin-top: 32rpx !important;
      margin-bottom: 20rpx !important;
      font-size: 26rpx;
    }
  }

  :deep(.uni-select) {
    border-color: transparent;
  }
}
</style>
