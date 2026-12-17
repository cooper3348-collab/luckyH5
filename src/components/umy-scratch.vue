<template>
  <view class="scratch-wrap" :style="{ width: width, height: height }">
    <!-- 底层内容（奖品区域） -->
    <view class="prize-wrap">
      <slot></slot>
    </view>

    <!-- 涂层 -->
    <canvas
        :canvas-id="'canvasId_' + canvasTime"
        :id="'canvasId_' + canvasTime"
        @touchstart="touchStart"
        @touchmove="touchMove"
        @touchend="touchEnd"
        @mousedown="touchStart"
        @mousemove="touchMove"
        @mouseup="touchEnd"
        @mouseleave="touchEnd"
        class="scratch-canvas"
        :style="{ width: width, height: height }"
    ></canvas>

    <!-- 上一次结果显示在canvas上面 -->
    <view
        v-if="showLastResult"
        class="last-result fz-10 text-[var(--theme-txt-color-3,#ffffff)]"
    >
      {{ lastResult }}
    </view>

  </view>
</template>

<script setup>
import { ref, onMounted, getCurrentInstance,watch } from "vue";

const ctx = ref(null);
const isDrawing = ref(false);
const canvasTime = Date.now();

const props=defineProps({
  width: { type: String, default: '340rpx' },
  cover: { type: String, default: '#999' },
  height: { type: String, default: '340rpx' },
  lastResult: { type: String, default: '' }
});

const emit = defineEmits(['scratch']);

const showLastResult = ref(true);

// 记录刮开点
let canvasWidth = 0;
let canvasHeight = 0;
let scratchPixels = 0;
let totalPixels = 0;
let hasEmittedScratch = false;

// 初始化画布
const initCanvas = () => {
  if(ctx.value==null){
    const instance = getCurrentInstance();
    uni.createSelectorQuery()
        .in(instance)
        .select("#"+'canvasId_' + canvasTime)
        .boundingClientRect((rect) => {
          if (!rect) return;
          canvasWidth = rect.width;
          canvasHeight = rect.height;
          totalPixels = canvasWidth * canvasHeight;
          ctx.value = uni.createCanvasContext('canvasId_' + canvasTime);
          setData()
        })
        .exec();
  }else{
    setData()
  }

};
const setData = () => {
  if (!ctx.value) return;

  // 清空画布
  ctx.value.clearRect(0, 0, canvasWidth, canvasHeight);

  // 重置混合模式
  ctx.value.globalCompositeOperation = 'source-over';

  // 绘制灰色遮罩
  ctx.value.setFillStyle(props.cover);
  ctx.value.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.value.draw();

  scratchPixels = 0;
  hasEmittedScratch = false;
  showLastResult.value = true; // 重置文字显示
}

// 刮动开始
const touchStart = () => {
  isDrawing.value = true;
};

// 刮动中
const touchMove = (e) => {
  if (!isDrawing.value || !ctx.value) return;

  const touch = e.touches ? e.touches[0] : e;
  const x = touch.x;
  const y = touch.y;

  ctx.value.globalCompositeOperation = "destination-out";
  ctx.value.beginPath();
  ctx.value.arc(x, y, 20, 0, Math.PI * 2);
  ctx.value.fill();
  ctx.value.draw(true);

  // 计算刮开面积（简单近似：每刮一次加 20*20 π）
  scratchPixels += Math.PI * 20 * 20;

  if (scratchPixels / totalPixels >= 0.1) { // 刮开超过 10%
    showLastResult.value = false;
    if (!hasEmittedScratch) {
      hasEmittedScratch = true;
      emit('scratch');
    }
  }
};

// 刮动结束
const touchEnd = () => {
  isDrawing.value = false;
};

watch(()=>props.lastResult,()=>{
  console.log(123123123)
  resetCanvas()
})

// 重置画布
const resetCanvas = () => {
  initCanvas();
};

onMounted(() => {
  initCanvas();
});
</script>

<style scoped>
.scratch-wrap {
  position: relative;
}

.prize-wrap {
  position: absolute;
  width: 100%;
  height: 100%;
  background: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1;
}

.scratch-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
}

.last-result {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 3; /* 确保在 canvas 上面 */
  display: flex;
  justify-content: center;
  align-items: center;


  pointer-events: none; /* 不拦截触摸事件 */
}
</style>
