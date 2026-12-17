<script setup lang="ts">
import { addWithdrawDigit, getCashOutChannelList, getCurrencyList, getWithdrawChannelList } from '@/api/cash';
import { ref, onMounted, watch } from 'vue';
// import copyIcon from '@/assets/icons/copy.svg';
import { useConfig, useUser, appDataStore } from '@/store';
import { getLangApi, t } from '@/i18n';
import { goBack, goRoute } from '@/utils/route';
const mUser = useUser();

const showToast = uni.showToast;
const dialogRef = ref(false);
const address = ref({ Address: '', Alias: '', Currency: '', PlatformCode: '', RealName: '' });
const props = defineProps<{ query: any }>();

const handleSubmit = () => {
  if (appDataStore().needMsg.BindWithdraw) {
    if (!address.value.SmsCode) {
      uni.showToast({ title: t('请输入验证码'), icon: 'none' });
      return;
    }
  }
  address.value.PlatformCode = props.query.PlatformCode
  address.value.Currency = props.query.Currency
  addWithdrawDigit(address.value).then((res: any) => {
    console.log(res, '------');

    if (res?.status?.Code === 'ES_1000') {
      mUser.apiRechargeInfo();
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
        } else {
          currencyList.value = Rows.map((item: any) => {
            return {
              ...item,
              text: item.Name,
              value: item.Code
            };
          });
        }
      }
    }
  });
});
const emits = defineEmits(['close']);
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

const mConfig = useConfig();
</script>

<template>
  <div class="virtual-coin-address-container">
    <div class="main" :class="{ 'soll-hpx': mConfig.keyboardHeight > 1 }">
      <div class="card">
        <view class="text-wrap f-row f-a-c j-s-e ">
          <view class="text-[#b3b4c1] fz-14">{{ useUser().user.Name }}</view>
          <uni-icons type="locked" />
        </view>
        <!--        <div class="text-wrap sel  !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">-->
        <!--          <uni-data-select confirm-type="next" :placeholder="$t('请选择平台')" v-model="address.PlatformCode" :localdata="Platformlist" />-->
        <!--        </div>-->
        <div class="text-wrap  !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">
          <input confirm-type="next" class="address-input" type="text" :placeholder="$t('数字货币地址')"
            v-model="address.Address" @change="textInput" />
          <!-- <img :src="copyIcon" class="copy-icon" alt="" @tap="handleCopy" /> -->
        </div>
        <!-- <div class="text-wrap  !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">
          <input class="name-input" confirm-type="done" type="text" :placeholder="$t('备注（选填）')"
            v-model="address.Alias" />
        </div> -->
        <template v-if="appDataStore().needMsg.BindWithdraw">
          <view class="text-wrap f-row j-s-e !bg-[#ffffff] !rounded-[18rpx] !py-[30rpx]">
            <view class="text-[#b3b4c1] fz-14">{{ useUser().user.Phone }}</view>
            <uni-icons type="locked" />
          </view>
          <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[30rpx] pr-[30rpx]">
            <umy-sendSms :data="{
              Scene: 'bind_withdraw'
            }" :needPhone="false" fontSize="28rpx" v-model="address.SmsCode"></umy-sendSms>
          </view>
        </template>
        <view class="!mt-[50rpx] !mx-[auto] f-a-c f-cc f-row">
          <nut-button type="primary" class="theme-color !px-[120rpx]" :disabled="!address.Address" @tap="handleSubmit">
            {{ $t('提交') }}
          </nut-button>
        </view>
        <view class="f-row f-a-c text-help-link text-[#1a224e] mt-[25rpx]  mx-[auto]  f-cc">
          <view>{{ t("遇到问题？联系") }}</view>
          <view class="text-[#a05af6]" @tap="mUser.showService = true">{{ t("人工客服") }}</view>
          <view>{{ t("解决") }}</view>
        </view>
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
.main {


  .card {
    border-radius: 20rpx;
    padding: 0 26rpx;

    .text-wrap {

      // height: 112rpx;
      // line-height: 224rpx;
      &.sel {
        padding-inline: 0;
      }

      border-radius: 10rpx;
      border: 2rpx solid rgb(238, 238, 238);
      height: 99rpx !important;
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
      width: 605prx;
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

:deep(.uni-select) {
  border-color: transparent !important;
}

.orange .text-\[\#a05af6\] {
  color: #fc5800 !important;
}
</style>
