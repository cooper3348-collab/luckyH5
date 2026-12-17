<template>
  <div v-if="readList.length" class="read_box f-col f-cc" @tap.stop="emit('tapItem', readList[0])">
    <nut-circle-progress :stroke-width="9" radius="28" size="1.4rem" :progress="tsData.reta" custom-color="#a72707" path-color="#dddd"
      >{{}}</nut-circle-progress
    >
    <div class="p-a f-col f-cc w_100 h_100" style="bottom: 0; left: 0">
      <umy-img src="@/static/chat/derw_red.png" class="bottom-[0] !w-[72%] !h-[72%]" />
      <b
        class="fz-10 text-[#a72707] w-[112rpx] h-[38rpx] f-row f-cc text-n-e rounded-[40rpx] over p-a left-[50%]"
        style="background-color: #f8ce96; bottom: 0; transform: translateX(-50%)"
      >
        <div class="f-col f-cc p-a" :style="{ top: animes.top }">
          <span class="h-[38rpx] f-row f-cc" v-for="txt in tsData.texts" :key="txt">
            {{ txt }}
          </span>
        </div>
      </b>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { redPacketList } from '@/api/im/redPacket';
import { t } from '@/i18n';
import { rpxToPx } from '@/utils/rpxtopx';
import gsap from 'gsap';
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
const props = defineProps<{ GroupCode: string }>();
const emit = defineEmits(['tapItem', 'loseEfficacy']);
const readList = ref<ORedPacketList[]>([]);
// let fileId = [] as string[];

const ts = gsap.timeline();
const tl = gsap.timeline();
tl.data = reactive({ saveTime: 0, value: Date.now() });
tl.to(tl.data, {
  onRepeat() {
    tl.data.value = Date.now();
    const current = readList.value[0];
    if (current) {
      const time = Math.max(current.Seconds - Math.floor((tl.data.value - tl.data.saveTime) / 1000) || 0, 0);
      if (time == 0) {
        getRed();
        emit('loseEfficacy', current);
      }
    }
  },
  repeat: -1,
  duration: 1
});

function formatSeconds(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(secs).padStart(2, '0');

  if (hours > 0) {
    const formattedHours = String(hours).padStart(2, '0');
    return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
  } else {
    return `${formattedMinutes}:${formattedSeconds}`;
  }
}

const tsData = computed(() => {
  const current = readList.value[0];
  const data = [t('马上领取')];
  if (current) {
    const time = Math.max(current.Seconds - Math.floor((tl.data.value - tl.data.saveTime) / 1000) || 0, 0);
    const totle = current.Seconds + (tl.data.saveTime - new Date(current.SendAt).getTime()) / 1000;
    data.push(formatSeconds(time));
    data.push(current.Title.slice(0, 6) || t('福利红包'));
    return { texts: [...data, data[0]], reta: +((time * 100) / totle).toFixed(2) };
  }
  return { texts: [...data, data[0]] };
});

const animes = reactive({
  top: '0px',
  idx: 0,
  bool: true
});
function animeFun() {
  ts.clear(true);
  ts.set(animes, { top: rpxToPx(-38) * animes.idx + 'px' }, 0)
    .to(animes, { duration: 0.08, top: rpxToPx(-38) * (animes.idx + 1) + 'px', delay: 3.5 })
    .call(() => {
      const num = (animes.idx + 1) % tsData.value.texts.length;
      animes.idx = num == tsData.value.texts.length - 1 ? 0 : num;
      if (animes.bool) {
        animeFun();
      }
    });
}
onMounted(animeFun);
onUnmounted(() => {
  ts.clear(true);
  tl.clear(true);
  animes.bool = false;
});

function getRed() {
  if (props.GroupCode) {
    redPacketList({ GroupCode: props.GroupCode }).then((res) => {
      if (res.status?.Code == 'ES_1000') {
        tl.data.saveTime = Date.now();
        readList.value = res.data || [];
      }
    });
  }
}
onMounted(getRed);
const currentRate = ref(100);

defineExpose({
  update: getRed
});
</script>

<style lang="scss" scoped>
.read_box {
  position: fixed;
  width: 112rpx;
  height: 112rpx;
  z-index: 9;
  top: calc(50vh - 112rpx);
  right: 10rpx;
}
</style>
