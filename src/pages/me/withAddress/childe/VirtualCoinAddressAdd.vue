<script setup lang="ts">
import { getLangApi, t } from '@/i18n';
// import BaseDialog from '@/components/Dialog/BaseDialog.vue';
import { addWithdrawAddress, getCurrencyList } from '@/api/cash';
// import { useUserStore } from "@/stores/user";

import { ref, onMounted, computed, watch } from 'vue';
import { useConfig, useUser, appDataStore } from '@/store';
// import copyIcon from '@/assets/icons/copy.svg';
// import { showToast } from 'vant';
const showToast = (msg: string) => uni.showToast({ icon: 'none', title: msg });
const props = defineProps<{ query: any }>();
const mUser = useUser();
const form = ref({} as any);
const emits = defineEmits(['close']);
const address = ref('');
const currencyList = ref([] as any);
const handleCopy = async () => {
  uni.setClipboardData({ data: address.value, showToast: true });
};

const handleSubmit = () => {
  if (appDataStore().needMsg.BindWithdraw) {
    if (!form.value.SmsCode) {
      uni.showToast({ title: t('请输入验证码'), icon: 'none' });
      return;
    }
  }

  if (!form.value.Address.startsWith(currencyInfo.value?.AddStart)) {
    uni.showToast({
      title: currencyInfo.value?.Code + t('协议 地址必须') + currencyInfo.value?.AddStart + t('开头'),
      icon: "none"
    })
    return
  }
  form.value.Currency = props.query.Currency
  form.value.WithdrawChannelId = props.query.WithdrawChannelId
  addWithdrawAddress(form.value).then((res: any) => {
    if (res.status?.Code === 'ES_1000') {
      // dialogRef.value.open();
      mUser.apiRechargeInfo();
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
        currencyList.value = Rows.map((item: any) => {
          return {
            ...item,
            text: item.Name,
            value: item.Code
          };
        });
      }
    }
  });
});

const currencyInfo = computed(() =>
  currencyList.value.find(
    (x: any) => x.Code === props.query.Currency
  )
)

const code = computed(() =>
  currencyInfo.value?.Code?.replace('USDT_', '') ?? ''
)

function textInput(e: any) {
  form.value.Address = (e.target.value as string).replace(new RegExp(' ', 'g'), '');
}
const mConfig = useConfig();

</script>

<template>
  <div class="virtual-coin-address-container">
    <div class="main" :class="{ 'soll-hpx': mConfig.keyboardHeight > 1 }">
      <div class="card">
        <div class="f-col fz-14 text-[#555557] !bg-[#ffffff] !rounded-[18rpx] !py-[45rpx] px-[40rpx]">
          <view class="f-row f-a-c j-s-e">
            <view>{{ t('请选择钱包协议') }}</view>
            <view class="f-row f-a-c">
              <view>{{ t('什么是') }}</view>
              <view class="text-[#a05af6]">{{ t('钱包协议') }}</view>
              <view>{{ '?' }}</view>
            </view>
          </view>
          <view
            class="mt-[50rpx] border-[#b259f3] border-1 rounded-[10rpx] w-[160rpx] py-[23rpx] f-row f-a-c f-cc text-[#a33ef1] fz-16 bg-[#f2eafa]">
            {{ code }}
          </view>
        </div>
        <div class="text-wrap  !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">
          <div class="f-row f-a-c">
            <input class="address-input" confirm-type="next" type="done" :placeholder="$t('地址')" v-model="form.Address"
              @change="textInput" />
            <uni-icons type="compose" @tap="handleCopy" />
          </div>
        </div>

        <template v-if="appDataStore().needMsg.BindWithdraw">
          <view class="text-wrap f-row j-s-e !bg-[#ffffff] !rounded-[18rpx] !py-[30rpx]">
            <view class="text-[#b3b4c1] fz-14">{{ useUser().user.Phone }}</view>
            <uni-icons type="locked" />
          </view>
          <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[30rpx] pr-[30rpx]">
            <umy-sendSms :data="{
              Scene: 'bind_withdraw'
            }" :needPhone="false" fontSize="28rpx" v-model="form.SmsCode"></umy-sendSms>
          </view>
        </template>
        <view class="!mt-[50rpx] !mx-[auto] f-a-c f-cc f-row">
          <nut-button type="primary" class="theme-color !px-[120rpx]" :disabled="!form.Address" @tap="handleSubmit">{{
            $t('提交')
            }}</nut-button>
        </view>
        <view class="f-row f-a-c text-help-link text-[#1a224e] mt-[25rpx]  mx-[auto] f-cc">
          <view>{{ t("遇到问题？联系") }}</view>
          <view class="text-[#a05af6]" @tap="mUser.showService = true">{{ t("人工客服") }}</view>
          <view>{{ t("解决") }}</view>
        </view>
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
.main {


  .card {
    border-radius: 20rpx;
    padding: 0 26rpx;

    .text-wrap {
      // height: 112rpx;
      // line-height: 112rpx;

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
      width: 605prx;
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

:deep(.uni-select) {
  border-color: transparent !important;
}

.orange .text-\[\#a05af6\] {
  color: #fc5800 !important;
}

.orange .text-\[\#1a224e\] {
  color: #4E3629 !important;
}
</style>
