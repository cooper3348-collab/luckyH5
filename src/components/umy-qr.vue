<template>
  <view :style="{ width: size, height: size, position: 'relative' }">
    <canvas
        :canvas-id="'canvasId_' + canvasTime"
        :id="'canvasId_' + canvasTime"
        :style="{ width: size, height: size, position: 'absolute', top: 0, left: 0 }"
    ></canvas>
  </view>
</template>

<script lang="ts">
import {defineComponent, nextTick, watch, getCurrentInstance, type PropType} from 'vue';
import UQRCode from 'uqrcodejs';
import {rpxToPx} from '@/utils/rpxtopx';

export default defineComponent({
  props: {
    value: {
      type: String,
      required: true
    },
    size: {
      type: String as PropType<`${number}rpx`>,
      default: '340rpx'
    },
    canvasTime: {
      type: String,
      default: () => Date.now()
    }
  },
  setup(props, { expose }) {
    const canvasTime = props.canvasTime;
    const qr = new UQRCode();
    const instance = getCurrentInstance(); // 获取组件实例

    const showQr = () =>
        nextTick(() => {
          if (!props.value) return;

          const sizeNum = Number(props.size.match(/\d+(?=rpx)/)?.[0] || 340);
          const sizePx = rpxToPx(sizeNum);

          // 获取canvas上下文
          const canvasContext = uni.createCanvasContext('canvasId_' + canvasTime, instance?.proxy);

          // 设置二维码参数
          qr.canvasContext = canvasContext;
          qr.data = props.value;
          qr.size = sizePx;

          // 生成二维码
          qr.make();
          qr.drawCanvas();
        });

    watch(
        () => props.value,
        (newValue) => {
          if (newValue) showQr();
        },
        {immediate: true}
    );
// 对外暴露方法：获取 Canvas 临时文件路径
    const toTempFilePath = (options?: UniApp.CanvasToTempFilePathOptions) =>
        new Promise<UniApp.CanvasToTempFilePathRes>((resolve, reject) => {
          const canvasId = 'canvasId_' + canvasTime
          const canvasContext = uni.createCanvasContext(canvasId, instance?.proxy);
          setTimeout(() => {
            uni.canvasToTempFilePath({
              canvasId,
              x: 0,
              y: 0,
              width: options?.width || rpxToPx(Number(props.size.match(/\d+/)?.[0] || 340)),
              height: options?.height || rpxToPx(Number(props.size.match(/\d+/)?.[0] || 340)),
              destWidth: options?.destWidth,
              destHeight: options?.destHeight,
              quality: options?.quality || 1,
              success: (res) => resolve(res),
              fail: (err) => reject(err)
            });
          }, 300); // 延迟确保 Canvas 绘制完成
        });
    expose({toTempFilePath});
    return {
      canvasTime
    };
  }
});
</script>

<style lang="scss" scoped></style>
