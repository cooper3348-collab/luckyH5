<script setup lang="ts">
import { useConfig, useUser } from '@/store';
import { ref, onMounted } from 'vue';
import { addBankCard, getCurrencyList, getBankList } from '@/api/cash';
import { getLangApi, t } from '@/i18n';

const mUser = useUser();
const mConfig = useConfig();
const dialogRef = ref();
const props = defineProps<{ query: any }>();
const emits = defineEmits(['close']);
const nameRef = ref();

const form = ref({
  RealName: '' //mUser.user.Name
} as any);
const currencyList = ref([] as any);
const bankList = ref([] as any);

const handleSubmit = () => {
  // if (form.value.CardNumber.length < 16 || form.value.CardNumber.length > 19) {
  //   return showToast({ type: 'none', message: t('银行卡号长度为16-19位') });
  // }

  if (!form.value.CardNumber.length) {
    return uni.showToast({ icon: 'none', title: t('卡号或者地址不能为空') });
  }
  if (!form.value.RealName.length) {
    return uni.showToast({ icon: 'none', title: t('名字不能为空') });
  }

  addBankCard({ ...form.value, CardTyp: +(props.query.typ || 1), CardNumber: `${form.value.CardNumber}` }).then((res: any) => {
    if (res?.status?.Code === 'ES_1000') {
      const title = t('设置成功');
      const content = t('添加{name}成功', { name: props.query.name });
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
      // uni.showModal({
      //   title: t('错误'),
      //   content: t('您填写的信息和银行预留的信息不一致。请确认输入资料正确，或换卡重试。'),
      //   showCancel: true,
      //   confirmText: t('确定'),
      //   success({ cancel, confirm }) {
      //     if (confirm) {
      //       // uni.navigateTo({})
      //     }
      //   }
      // });
      // dialogRef1.value.open();
    }
  });
};
const onConfirm = () => {
  // router.back();
  emits('close');
};
onMounted(() => {
  mUser.apiUser().then(() => {
    // :closeOnClickOverlay="false"
    // type="info"
    // :confirmText="$t('立即绑定')"
    // @handleConfirm="router.push('/me/editInfo?keyName=Name')"
    if (!mUser.user?.Name?.trim()) {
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
  getCurrencyList({
    Idx: 1,
    Size: 50,
    Code: '',
    Typ: +(props.query.typ || '1') == 1 ? 1 : 0, //  0:所有币种，1:法币 2:虚拟币
    Lang: getLangApi() || 'zh-cn'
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
          let have = false;
          currencyList.value.map((item: any) => {
            if (item.Code == mUser.user.Currency) {
              form.value.Currency = item.Code;
              have = true;
            }
          });
          if (!have) {
            form.value.Currency = currencyList.value[0].Code;
          }
        }
      }
    }
  });
});

getBankList().then((res: any) => {
  if (res?.status?.Code === 'ES_1000') {
    const { Rows } = res.data;
    if (Rows?.length > 0) {
      console.log(props)
      if (props.query?.CurrencyCode !== undefined) {
        bankList.value = Rows.filter((x: any) => x.Currency == props.query.CurrencyCode).map((item: any) => {
          return {
            ...item,
            text: item.Name,
            value: item.Code
          };
        });
        if (bankList.value.length > 0) {
         // form.value.BankName = bankList.value[0].Name;
        }
      } else {
        bankList.value = Rows.map((item: any) => {
          return {
            ...item,
            text: item.Name,
            value: item.Code
          };
        });
        let have = false;
        bankList.value.map((item: any) => {
          if (item.Currency == mUser.user.Currency) {
            //form.value.BankName = item.Name;
            have = true;
          }
        });
        if (!have) {
         // form.value.BankName = bankList.value[0].Name;
        }
      }
    }
  }
});

function dataCardNumber(c: any) {
  form.value.CardNumber = c.target.value + '';
}
function dataIFSC(c: any) {
  form.value.Extra = c.target.value + '';
}

function upClose(bool: boolean) {
  console.log(bool);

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
</script>
<template>
  <view class="common-container">
    <view class="f-row p-r f-cc h-[100rpx]">
      {{ $t('添加') }}
      <uni-icons type="closeempty" size="44rpx" class="p-a right-[20rpx] top-[20rpx]" @tap="$emit('close')" />
    </view>
    <!-- <van-nav-bar :title="$t('添加') + route.query.name" left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <view class="main" :class="{ 'soll-hpx': mConfig.keyboardHeight > 1 }">
      <view class="card">
        <view class="text-wrap">
          <!-- <view class="label-text">{{ $t('币种') }}</view> -->
          <view class="value">
            <uni-data-select :placeholder="$t('请选择币种')" v-model="form.Currency" :localdata="currencyList" />
          </view>
        </view>
        <view class="text-wrap">
          <!-- <view class="label-text">{{ $t('姓名') }}</view> -->
          <view class="value f-row j-s-e">
            <input class="mt10" type="text" confirm-type="next" :placeholder="$t('请输入姓名')" v-model="form.RealName" />
          </view>
        </view>
        <template v-if="+(query.typ || '1') == 1">
          <view class="text-wrap">
            <input type="text" :placeholder="$t('银行')" confirm-type="next" v-model="form.BankName" />
          </view>
          <view class="text-wrap">
            <input type="text" :placeholder="$t('银行卡号')" confirm-type="next" v-model="form.CardNumber" />
          </view>
          <view class="text-wrap" v-if="form.Currency == 'INR'">
            <input :placeholder="$t('IFSC')" :value="form.Extra" confirm-type="next" @change="dataIFSC" />
          </view>
          <view class="text-wrap">
            <input type="text" :placeholder="$t('所属城市')" confirm-type="next" v-model="form.City" />
          </view>
          <view class="text-wrap">
            <input type="text" :placeholder="$t('开户网点')" confirm-type="next" v-model="form.Outlets" />
          </view>
        </template>
        <template v-else>
          <view class="text-wrap">
            <input
              type="text"
              confirm-type="next"
              :placeholder="+(query.typ || '1') == 7 ? $t('手机号') : +(query.typ || '1') == 6 ? $t('支付宝') : $t('地址|卡号')"
              v-model="form.CardNumber"
            />
          </view>
        </template>
        <view class="text-wrap">
          <input type="text" confirm-type="done" :placeholder="$t('备注')" v-model="form.Remark" />
        </view>
        <nut-button type="primary" class="theme-color" block :disabled="!form.Currency||!form.CardNumber || !form.RealName" @tap="handleSubmit">{{ $t('提交') }}</nut-button>
      </view>
    </view>
    <!-- <BaseDialog
      ref="dialogRef"
      :title="$t('设置成功')"
      :content="$t('添加') + route.query.name + $t('成功')"
      :closeOnClickOverlay="false"
      type="success"
      :confirmText="$t('确定')"
      @handleConfirm="onConfirm"
    />
    <BaseDialog
      ref="dialogRef1"
      :title="$t('错误')"
      :content="$t('您填写的信息和银行预留的信息不一致。请确认输入资料正确，或换卡重试。')"
      :closeOnClickOverlay="false"
      type="error"
      :confirmText="$t('确定')"
    />
    <BaseDialog
      ref="dialogRef2"
      :title="$t('温馨提示')"
      :content="$t('检测到您还未绑定真实姓名')"
      :closeOnClickOverlay="false"
      type="info"
      :confirmText="$t('立即绑定')"
      @handleConfirm="router.push('/me/editInfo?keyName=Name')"
    /> -->
    <uni-popup mask-click is-mask-click ref="nameRef">
      <umy-upname typ="Name" @close="upClose" showClose />
    </uni-popup>
  </view>
</template>

<style lang="scss" scoped>
.main {
  padding: 0rpx 20rpx 30rpx;

  .card {
    border-radius: 20rpx;
    background: #fff;
    padding: 20rpx 28rpx;

    .text-wrap {
      // height: 112rpx;
      // line-height: 112rpx;
      border-radius: 10rpx;
      border: 1px solid rgb(238, 238, 238);
      width: 100%;
      background: #fff;
      padding: 0 30rpx;
      color: rgb(51, 51, 51);
      margin-top: 32rpx;
      position: relative;
      &:first-of-type {
        padding-inline: 0;
      }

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
  }
  :deep(.uni-select) {
    border-color: transparent;
  }
}
button {
  height: 70rpx !important;
  font-size: 26rpx;
  line-height: 70rpx;
  margin-top: 32rpx !important;
  margin-bottom: 20rpx !important;
}
:deep(.nut-button--primary) {
  color: var(--theme-txt-color-3, #ffffff);
}
</style>
