<template>
  <view 
    class="like-animation-container"
    :class="{ 'show': isVisible }"
  >
    <text class="iconfont icon-like-fill text-red-500"></text>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  }
});

const isVisible = ref(false);

watch(() => props.show, (newVal) => {
  if (newVal) {
    isVisible.value = true;
    
    // 动画结束后隐藏
    setTimeout(() => {
      isVisible.value = false;
    }, 600);
  }
});
</script>

<style scoped>
.like-animation-container {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
  z-index: 9999;
  pointer-events: none;
}

.like-animation-container.show {
  animation: likeAnimation 0.6s ease-in-out;
}

.like-animation-container.iconfont {
  font-size: 80px;
}

@keyframes likeAnimation {
  0% {
    transform: translate(-50%, -50%) scale(0);
    opacity: 0;
  }
  20% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 1;
  }
  40% {
    transform: translate(-50%, -50%) scale(0.9);
    opacity: 1;
  }
  60% {
    transform: translate(-50%, -50%) scale(1.1);
    opacity: 1;
  }
  80% {
    transform: translate(-50%, -50%) scale(0.95);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
  }
}
</style>
