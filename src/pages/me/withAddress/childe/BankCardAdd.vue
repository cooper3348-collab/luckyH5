<script setup lang="ts">
import { useConfig, useUser, appDataStore } from '@/store';
import { ref, onMounted } from 'vue';
import { addBankCard, getCurrencyList, getBankList } from '@/api/cash';
import { getLangApi, t } from '@/i18n';
import { goRoute } from "@/utils/route";
import { onShow } from "@dcloudio/uni-app";

const mUser = useUser();
const mConfig = useConfig();
const props = defineProps<{ query: any }>();
const emits = defineEmits(['close']);
const nameRef = ref();

const form = ref({
} as any);
const handleSubmit = () => {
  if (!form.value.CardNumber.length) {
    return uni.showToast({ icon: 'none', title: t('卡号或者地址不能为空') });
  }

  if (appDataStore().needMsg.BindWithdraw) {
    if (!form.value.SmsCode) {
      uni.showToast({ title: t('请输入验证码'), icon: 'none' });
      return;
    }
  }
  form.value.Currency = props.query.Currency
  form.value.WithdrawChannelId = props.query.WithdrawChannelId
  addBankCard({
    ...form.value,
    CardTyp: +(props.query.typ || 1),
    CardNumber: `${form.value.CardNumber}`
  }).then((res: any) => {
    if (res?.status?.Code === 'ES_1000') {
      mUser.apiRechargeInfo();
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
});

onShow(() => {
  const temp = uni.getStorageSync("selectBank")
  if (temp != undefined && temp != "") {
    form.value.BankName = temp
    uni.removeStorage({
      key: 'selectBank',
      success: function (res) {
        console.log('success');
      }
    });
  }
})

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

function clickSelectBank() {
  goRoute({
    url: '/pages/me/menu?name=BankList&title=' + t("添加提现账户") + "&code=" + props.query?.CurrencyCode
  })
}
</script>
<template>
  <view class="common-container">
    <!-- <van-nav-bar :title="$t('添加') + route.query.name" left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <view class="main" :class="{ 'soll-hpx': mConfig.keyboardHeight > 1 }">
      <view class="card">

        <view class="text-wrap f-row f-a-c j-s-e ">
          <view class="text-[#b3b4c1] fz-14">{{ useUser().user.Name }}</view>
          <uni-icons type="locked" />
        </view>
        <template v-if="+(query.typ || '1') == 1">
          <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx] f-row f-a-c" @tap.stop="clickSelectBank">
            <input type="text" :placeholder="$t('请选择银行名称')" confirm-type="next" v-model="form.BankName" readonly />
            <umy-item-right />
          </view>
          <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">
            <input type="text" :placeholder="$t('银行卡号')" confirm-type="next" v-model="form.CardNumber" />
          </view>
          <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]" v-if="form.Currency == 'INR'">
            <input :placeholder="$t('IFSC')" :value="form.Extra" confirm-type="next" @change="dataIFSC" />
          </view>
          <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">
            <input type="text" :placeholder="$t('所属城市')" confirm-type="next" v-model="form.City" />
          </view>
          <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">
            <input type="text" :placeholder="$t('开户网点')" confirm-type="next" v-model="form.Outlets" />
          </view>
        </template>
        <template v-else>
          <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">
            <input type="text" confirm-type="next"
              :placeholder="+(query.typ || '1') == 7 ? $t('手机号') : +(query.typ || '1') == 6 ? $t('支付宝') : $t('地址|卡号')"
              v-model="form.CardNumber" />
          </view>
        </template>
        <!-- <view class="text-wrap !bg-[#ffffff] !rounded-[18rpx] !py-[16rpx]">
          <input type="text" confirm-type="done" :placeholder="$t('备注')" v-model="form.Remark" />
        </view> -->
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
          <nut-button type="primary" class="theme-color !px-[120rpx] !h-[78rpx]" :disabled="!form.CardNumber"
            @tap="handleSubmit">{{ $t('提交') }}</nut-button>
        </view>
        <view class="f-row f-a-c text-help-link text-[#1a224e] mt-[25rpx] mx-[auto]  f-cc">
          <view>{{ t("遇到问题？联系") }}</view>
          <view class="text-[#a05af6]" @tap="mUser.showService = true">{{ t("人工客服") }}</view>
          <view>{{ t("解决") }}</view>
        </view>
      </view>
    </view>
    <uni-popup mask-click is-mask-click ref="nameRef">
      <umy-upname typ="Name" @close="upClose" showClose />
    </uni-popup>
  </view>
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
      height: 99rpx !important;
      border: 1px solid rgb(238, 238, 238);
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
  }

  :deep(.uni-select) {
    border-color: transparent;
  }
}

:deep(.nut-button--primary) {
  color: var(--theme-txt-color-3, #ffffff);
}

:deep(.uni-select) {
  border-color: transparent !important;
}

:deep(.uni-input-input) {
  font-size: 28rpx;
}

.orange .text-\[\#a05af6\] {
  color: #fc5800 !important;
}

.orange .text-\[\#1a224e\] {
  color: #4E3629 !important;
}
</style>
