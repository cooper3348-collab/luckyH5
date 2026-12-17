<template>
  <div class="TNum">{{ countdown.value }}</div>
</template>
<script setup lang="ts">
import { formatSeconds } from '@/utils/anime';
import { onHide, onShow } from '@dcloudio/uni-app';
import { onMounted, onUnmounted, reactive, ref } from 'vue';
const props = defineProps<{ time: number }>();
const countdown = reactive({ id: props.time, finish: false, value: '00:00:00' });
const emit = defineEmits(['finish']);

function upTime({ date }: { date: number }) {
  if (props.time == countdown.id) {
    if (!countdown.finish && props.time - date <= 0) {
      countdown.finish = true;
      emit('finish');
    }
  } else {
    countdown.id = props.time;
    countdown.finish = false;
  }
  countdown.value = formatSeconds(props.time ? Math.max(0, props.time - date) / 1000 : 0).strTime;
}
onMounted(() => {
  uni.$on('uniapp-fps', upTime);
});
onUnmounted(() => {
  uni.$off('uniapp-fps', upTime);
});
</script>

<style>
canvas {
  display: block;
  margin: auto;
}
</style>
