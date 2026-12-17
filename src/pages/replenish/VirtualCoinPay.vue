<template>
  <div class="virtual-coin-pay-container h-[var(--view-def-h)*2/3] p-[20rpx_20rpx_60rpx]">
    <div class="f-row w-[100%] f-cc">
      <h4>{{ $t('虚拟币转账') }}</h4>
    </div>
    <!-- <van-nav-bar :title="t('虚拟币转账')" left-arrow @tap-left="() => router.back()" :border="false" /> -->
    <div class="main">
      <div class="tips-wrap">
        {{ $t('打开并登录交易网站，复制充值讯息，完成转账') }}
      </div>
      <div class="virtual-coin-wrap">
        <image class="coin-img" :src="imgSrc(query?.CurrencyImg || '')" alt="" />
        <div class="coin-name">{{ query?.coin }}</div>
        <div class="coin-desc">({{ query?.CurrencyName }})</div>
      </div>
      <div class="error-tips">{{ query?.coin }} ({{ query?.CurrencyName }})，{{ $t('若币种类型错误，则款项无法找回') }}</div>
      <div class="min-text">{{ $t('最低存款') }}：{{ query?.MinLimit }}</div>
      <div class="qrcode-wrap" ref="canvasRef">
        <image :src="imgSrc(query.Qrcode)" @tap.stop="showCoin = true" v-if="query?.Qrcode" class="w-[340rpx] h-[340rpx]" />
        <canvas id="canvasId" canvas-id="canvasId" class="w-[340rpx] h-[340rpx]" v-else></canvas>
        <!-- <QrcodeVue :value="query?.Addr || ''" @tap.stop="showCoin = true" v-else :size="148" :margin="1" level="H" /> -->
        <!-- <QrcodeVue :value="route.query?.Addr" :size="128" level="H" /> -->
        <!-- <img :src="q" alt="" /> -->
      </div>
      <div class="save-btn" @tap="saveImg">{{ $t('保存图片') }}</div>
      <div class="pay-title">{{ $t('充值地址') }}</div>
      <div class="address-wrap">
        <span>{{ query?.Addr }}</span>
        <uni-icons type="compose" alt="" class="copy-icon" @tap="copy(query?.Addr)" />
      </div>
      <div class="attention">{{ $t('注意') }}</div>
      <ol>
        <li>
          {{ $t('请勿向上述地址支付任何非') + '（' + query?.CurrencyName + '）' + $t('资产，否则无法找回。') }}
        </li>
        <li>
          {{ $t('您支付至上述地址后，需要整个网路节点的加密安全确认，请耐心等待') }}
        </li>
        <li>{{ $t('每个地址仅可充值一次，如需再次充值请重新索取。') }}</li>
        <li>
          {{ $t('地址有效期限为24小时，时效到期地址自动失效，切勿储存地址进行充值。') }}
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { imgSrc } from '@/api/axios';
import { t } from '@/i18n';
import { onShow } from '@dcloudio/uni-app';
import UQRCode from 'uqrcodejs';
import { rpxtopx } from '@/utils/rpxtopx';
const canvasRef = ref();
const showCoin = ref(false);
const props = defineProps<{
  query: any;
}>();
function copy(data: string) {
  uni.setClipboardData({
    data,
    showToast: true
  });
}

onShow(async () => {
  await nextTick();
  var qr = new UQRCode();
  // 设置二维码内容
  qr.data = props.query?.Addr;
  // 设置二维码大小，必须与canvas设置的宽高一致
  qr.size = rpxtopx(340);
  // 调用制作二维码方法
  qr.make();
  // 获取canvas上下文
  var canvasContext = uni.createCanvasContext('canvasId'); // 如果是组件，this必须传入
  // 设置uQRCode实例的canvas上下文
  qr.canvasContext = canvasContext;
  // 调用绘制方法将二维码图案绘制到canvas上
  qr.drawCanvas();
});
//virtual-coin-pay?Id=22&OrgName=&BankCode=&AccountTyp=2&ChainName=波场&CurrencyName=波场USDT&ContractAddr=&ReceiverName=&Account=12313242354564577857&PayChannelClass=0&PayChannelId=48&PayChannelCode=TRC20&MinLimit=10&MaxLimit=1000000&DailyLimit=1000000&ShowName=&CurrencyCode=USDT_TRC20&TodayUsedLimit=900&money=100&OrderNo=20241120143128769882

const saveImg = () => {
  uni.saveImageToPhotosAlbum({
    filePath: imgSrc(props.query.Qrcode),
    success() {
      uni.showToast({
        title: t('图片保存成功')
      });
    }
  });
};
</script>

<style lang="scss" scoped>
.virtual-coin-pay-container {
  .main {
    padding: 40rpx 100rpx;
    .tips-wrap {
      text-align: center;
      color: rgba(51, 51, 51);
      font-size: 26rpx;
      font-weight: bold;
    }
    .virtual-coin-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-top: 50rpx;
      .coin-img {
        width: 72rpx;
        height: 72rpx;
      }
      .coin-name {
        font-size: 36rpx;
        color: rgba(51, 51, 51);
        font-weight: bold;
        margin-top: 6rpx;
      }
      .coin-desc {
        font-size: 24rpx;
        color: rgb(153, 153, 153);
      }
    }
    .error-tips {
      color: rgb(203, 2, 2);
      font-size: 24rpx;
      text-align: center;
      margin-top: 46rpx;
    }
    .min-text {
      font-size: 32rpx;
      color: rgba(51, 51, 51);
      text-align: center;
      margin: 12rpx 0 20rpx;
    }
    .save-btn {
      width: 250rpx;
      height: 60rpx;
      line-height: 60rpx;
      text-align: center;
      border-radius: 200rpx;
      box-shadow: 0 2rpx 8rpx rgba(123, 123, 123, 0.25);
      margin: 36rpx auto 0;
      color: rgba(51, 51, 51);
    }
    .pay-title {
      font-size: 36rpx;
      color: rgba(51, 51, 51);
      font-weight: bold;
      margin-top: 88rpx;
      text-align: center;
    }

    .address-wrap {
      font-size: 24rpx;
      color: rgba(51, 51, 51);
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 14rpx;
    }
    .attention {
      margin: 0 -20rpx;
      font-size: 24rpx;
      font-weight: bold;
      color: rgba(51, 51, 51);
      margin-top: 40rpx;
    }
    .qrcode-wrap {
      display: flex;
      justify-content: center;
    }
    ol {
      margin: 0 -20rpx;
      li {
        position: relative;
        color: rgb(102, 102, 102);
        font-size: 24rpx;
        margin-top: 16rpx;
        padding-left: 20rpx;
        &::before {
          content: '';
          width: 8rpx;
          height: 8rpx;
          background-color: rgb(102, 102, 102);
          border-radius: 50%;
          position: absolute;
          left: 0;
          top: 14rpx;
        }
      }
    }
  }
}
</style>
