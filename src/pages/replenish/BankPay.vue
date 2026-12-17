<script lang="ts">
import { defineComponent, nextTick } from 'vue';

export default defineComponent({
  name: 'BankPay'
});
</script>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import { rpxToPx } from '@/utils/rpxtopx';
import UQRCode from 'uqrcodejs';
import { t } from '@/i18n';
import { imgSrc } from '@/api/axios';
const props = defineProps<{
  query: any;
}>();
function copy(data: string) {
  uni.setClipboardData({
    data,
    showToast: true
  });
}

// const handleSubmit = () => {
//   updateDepositProof({
//     Proof: Proof.value,
//     OrderNo: props.query.OrderNo?.toString()
//   }).then((res) => {
//     console.log('res', res);
//     if (res.data?.status?.Code === 'ES_1000') {
//       uni.showToast({ title: t('提交成功'), icon: 'none' });
//       setTimeout(() => {
//         // router.replace('/me');
//       }, 500);
//     } else {
//       uni.showToast({ title: t(res.data.status?.Message), icon: 'fail' });
//     }
//   });
// };

function gohome() {
  uni.reLaunch({ url: '/pages/login/index' });
}

onShow(() =>
  nextTick(() => {
    const qr = new UQRCode();
    // 设置二维码内容
    qr.data = props.query.Account;
    // 设置二维码大小，必须与canvas设置的宽高一致
    qr.size = rpxToPx(340);
    // 调用制作二维码方法
    qr.make();
    // 获取canvas上下文
    var canvasContext = uni.createCanvasContext('canvasId01'); // 如果是组件，this必须传入
    // 设置uQRCode实例的canvas上下文
    qr.canvasContext = canvasContext;
    // 调用绘制方法将二维码图案绘制到canvas上
    qr.drawCanvas();
  })
);
</script>

<template>
  <div class="bank-pay-container h-[var(--view-def-h)*2/3] p-[20rpx_20rpx_60rpx]">
    <div class="f-row w-[100%] f-cc">
      <h4>{{ t('银行转账') }}</h4>
    </div>
    <div class="main">
      <div class="tips-wrap">
        <!-- <img :src="tipsIcon" alt="" /> -->
        {{ $t('请转账至指定收款账号') }}
        <!-- <span>7x24客服</span> -->
      </div>
      <div class="card-wrap">
        <div class="title">
          {{ $t('指定收款账户') }}
        </div>
        <div class="info-wrap">
          <div class="name">{{ query.ReceiverName }}</div>
          <div class="num-wrap">
            <span class="label">{{ query.OrgName }}</span>
            <span class="num" @tap="copy(query.Account)">{{ query.Account }}</span>
            <uni-icons type="compose" size="36rpx" @tap="copy(query.Account)" />
            <!-- <img :src="copyIcon" alt="" class="copy-icon" @tap="copy(query.Account)" /> -->
          </div>
          <div class="code_view">
            <umy-img lazy :src="imgSrc(query.Qrcode)" v-if="query?.Qrcode" class="w-[340rpx] h-[340rpx]" />
            <canvas canvas-id="canvasId01" id="canvasId01" class="w-[340rpx] h-[340rpx]" v-else></canvas>
          </div>
        </div>
        <!-- <template v-if="!detailData?.Qrcode">
          <div class="title">
            {{ $t('请上传支付凭证') }}
          </div>
          <div class="upload-wrap">
            <van-uploader reupload :max-count="1" v-model="fileList" @delete="Proof = ''" :after-read="uploadFile"> </van-uploader>
          </div>
        </template> -->
      </div>
    </div>
    <!-- <button class="mt-[30rpx]" type="primary" @tap="gohome">{{ $t('返回首页') }}</button> -->
  </div>
</template>

<style lang="scss" scoped>
.bank-pay-container {
  background-color: rgb(238, 238, 238);

  .main {
    padding: 40rpx 20rpx;

    .tips-wrap {
      display: flex;
      align-items: center;
      color: rgba(51, 51, 51);
      padding: 0 10rpx;
      font-size: 28rpx;
      margin-bottom: 40rpx;

      img {
        width: 36rpx;
        height: 36rpx;
        margin-right: 6rpx;
      }

      span {
        color: rgb(12, 24, 108);
        font-weight: bold;
        margin-left: 6rpx;
      }
    }

    .card-wrap {
      padding: 20rpx 28rpx;
      border-radius: 20rpx;
      background-color: #fff;

      .title {
        font-size: 32rpx;
        color: #000;
        padding: 10rpx 20rpx;
        font-weight: bold;
      }

      .name {
        font-size: 32rpx;
        margin-bottom: 8rpx;
      }

      .info-wrap {
        padding: 20rpx;
        color: rgba(51, 51, 51);

        .num-wrap {
          display: flex;
          align-items: center;
        }

        .label {
          margin-right: 8rpx;
        }
      }

      .upload-wrap {
        padding-left: 40rpx;
        padding-top: 40rpx;
      }
    }
  }

  .footer {
    height: 132rpx;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #fff;
    border-radius: 40rpx 40rpx 0 0;
    display: flex;
    align-items: center;

    .van-button {
      width: 670rpx;
      height: 88rpx !important;
      margin: 0 auto !important;
    }
  }
  .code_view {
    margin-top: 20rpx;
    display: flex;
    width: 100%;
    justify-content: center;
    // border-radius: 40rpx;
    overflow: hidden;
    margin-left: auto;
    margin-right: auto;
  }
}
</style>
