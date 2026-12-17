<template>
  <canvas ref="canvas" :canvas-id="countdown" :style="{ width: width + 'rpx', height: height + 'rpx' }"></canvas>
</template>

<script setup>
import { nextTick, onMounted, watch } from 'vue';
const countdown = 'countdown_' + new Date().getTime();
const props = defineProps({
  text: { type: String, default: '10' },
  fontSize: { type: Number, default: 48 },
  color: { type: String, default: '#000' },
  fontFamily: { type: String, default: 'DS-Digital_Custom' },
  width: { type: Number, default: 200 },
  height: { type: Number, default: 200 }
});

let ctx = null;

function drawText() {
  ctx.font = `${uni.upx2px(props.fontSize)}px ${props.fontFamily}`;
  ctx.setFillStyle(props.color);
  ctx.setTextAlign('center');
  ctx.setTextBaseline('middle');
  ctx.clearRect(0, 0, uni.upx2px(props.width), uni.upx2px(props.height));
  ctx.fillText(props.text, uni.upx2px(props.width) / 2, uni.upx2px(props.height) / 2);
  ctx.draw();
}

onMounted(async () => {
  await nextTick();
  ctx = uni.createCanvasContext(countdown);
  drawText();
});

watch([() => props.text, () => props.fontSize, () => props.color, () => props.fontFamily], drawText);
</script>

<style>
canvas {
  display: block;
  margin: auto;
}
</style>
