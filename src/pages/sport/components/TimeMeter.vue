<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import dayjs from 'dayjs';
// import { t } from '@/i18n';
import type { ListItem } from '@/api/fb';

const props = withDefaults(
  defineProps<{
    gameItem: ListItem;
  }>(),
  {
    gameItem: undefined
  }
);

const timer = ref<any>(null);
const timeRemaining = ref(''); // 默认计时器为15秒
const nowTime = ref(0);

const msToTime = (milliseconds: number) => {
  // 获取小时、分钟和秒
  //   let hours = Math.floor(milliseconds / 3600);
  let minutes: any = Math.floor(milliseconds / 60);
  let seconds: any = milliseconds % 60;

  // 如果小时数不为零，则格式化为 HH:MM:SS
  // 如果小时数为零，则格式化为 MM:SS
  //   if (props.gameItem.mc.pe === 1004) {
  //     minutes += 45;
  //   }
  if (minutes < 10) {
    minutes = '0' + minutes;
  }
  if (seconds < 10) {
    seconds = '0' + seconds;
  }

  return minutes + ':' + seconds;
};

const startTimer = () => {
  // const seconds = new Date().getTime() - props.gameItem.bt + 1000;
  let seconds = props.gameItem.mc.s;
  nowTime.value = new Date().getTime() / 1000;
  // 小于0 说明是 未开始的比赛
  timeRemaining.value = dayjs.unix(props.gameItem.bt / 1000).format('MM-DD HH:mm');
  // if (seconds < 0) {
  //     return;
  // }
  if (seconds) {
    timeRemaining.value = msToTime(props.gameItem.mc.s);
  } else {
    return;
  }

  if (props.gameItem.mc.r) {
    timer.value = setInterval(() => {
      const timeDiff = props.gameItem.mc.s / 60;
      if (seconds !== props.gameItem.mc.s) {
        seconds = props.gameItem.mc.s;
        nowTime.value = new Date().getTime() / 1000;
      }
      // 先按足球大于90分钟暂停。不考虑加时赛的情况
      if (timeDiff > 90 || !props.gameItem.mc.r || !props.gameItem.mc.s) {
        clearInterval(timer.value);
        timer.value = null;
      } else {
        const newTime = new Date().getTime() / 1000;
        const num = Math.floor(newTime - nowTime.value);
        if (props.gameItem.mc.s) {
          timeRemaining.value = msToTime(props.gameItem.mc.s + num);
        }
        // console.log('timeRemaining.value', nowTime.value - newTime)
      }
    }, 1000);
  }
};

// const pauseTimer = () => {
//     if (timer.value) {
//         clearInterval(timer.value);
//         timer.value = null;
//     }
// };

// 格式化时间，添加前导零
const zeroPad = (num: number) => {
  return num < 10 ? `0${num}` : num;
};

// 组件卸载前清除计时器
onUnmounted(() => {
  if (timer.value) {
    clearInterval(timer.value);
  }
});

onMounted(() => {
  // 初始化计时器
  startTimer();
});
</script>

<template>
  <div>
    {{ timeRemaining }}
  </div>
</template>

<style lang="scss" scoped></style>
