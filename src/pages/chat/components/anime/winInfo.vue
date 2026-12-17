<template>
  <div class="nocor fixed w-[100%] f-row f-cc" style="z-index: 99" :style="{ top: top || '250rpx' }">
    <div class="p-r h-[90rpx] w-[100%] f-row f-cc" :style="{ left: animeStyle.left, opacity: animeStyle.opacity, top: animeStyle.top }">
      <div class="anime p-a h-[90rpx] px-[90rpx]">
        <div class="f-row h_100 f-cc text-[#fff] max-w-[calc(100%_-_90rpx)] fz-14">
          <span class="over text-n-e">{{ animeStyle.LotteryName }}</span>
          <span class="mx-[8rpx] f-s">{{ $t('中奖') }}</span>
          <span class="f-s">{{ animeStyle.Amount }} {{ animeStyle.Currency }}</span>
        </div>
        <div class="w-[200rpx] h-[50rpx] p-a top-[12rpx]" style="z-index: 99; left: 50%; transform: translateX(-50%) translateY(-100%)">
          <svg width="99" height="26" class="w-[198rpx] h-[48rpx]" viewBox="0 0 99 26" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M96.307 15.376h-2.711l-.422-10.378h3.555l-.422 10.378zm-3.156 1.533h3.645v3.645H93.15v-3.645zM77.196 10.066c1.57-.207 2.83-.496 3.778-.866l-1.2-2.067c-.77.474-1.63.837-2.578 1.089V5.377c1.378-.548 2.4-1.414 3.067-2.6h7.777c-.192 2.356-.725 4.23-1.6 5.623a7.822 7.822 0 0 1-3.533 3.066c-1.496.667-3.4 1.104-5.711 1.311v-2.71zm-9.022 9.978c3.348-.296 6.007-1.296 7.978-3h-7.423v-2.8h7.978v-1.289h2.934v1.289h7.977v2.8h-7.422c1.97 1.704 4.63 2.704 7.978 3v2.822c-4.43-.355-7.763-1.652-10-3.889-2.237 2.237-5.57 3.534-10 3.89v-2.823zm.333-10.6 4.822-1.756v-4.91h2.867v9.666h-2.867v-1.911l-4.822 1.756V9.444zm3.2-6.333.978 4.2h-2.689l-.978-4.2h2.69zm11.422 4.8c.697-.623 1.23-1.43 1.6-2.423h-3.022l1.422 2.423zM57.663 2.555v2.577h8.044v12.556h-8.044v5.089h-2.89v-5.089H46.73V5.132h8.045V2.555h2.889zm-2.89 12.266V8h-5.155v6.822h5.156zm8.045 0V8h-5.155v6.822h5.155zM43.107 17.465v5.245H25.396v-5.245h17.711zm-18.844-2.933h4.755l-.355-.933h-2.734V8.776h16.645V13.6h-2.711l-.356.933h4.756v2.222h-20v-2.222zm.244-11.467h8.289v-.733h2.933v.733h8.29V5.31h-8.29v.644h7.378v2.2H25.418v-2.2h7.378V5.31h-8.289V3.065zm15.711 17.712v-1.2H28.285v1.2h11.933zm-.533-9.112v-1H28.818v1h10.867zm-7.645 2.867h4.445l.355-.933h-5.155l.356.933zM2.307 8.643h4.511V6.51H3.085V3.754h3.733V2.332h2.867v1.422h5.244V2.332h2.867v1.422h3.733V6.51h-3.733v2.133h4.511v2.8h-3.289c.726 1.289 1.897 2.23 3.511 2.822v2.978a14.172 14.172 0 0 1-1.844-.778c.489 1.867.763 3.8.822 5.8h-2.733a22.879 22.879 0 0 0-1.311-7.088h1.266c-1.214-1.038-2.096-2.282-2.644-3.734H8.529a8.691 8.691 0 0 1-1.6 2.689h.645c-.148 2.726-.674 5.444-1.578 8.156H2.974c.844-2.075 1.407-4.156 1.689-6.245-.741.46-1.6.86-2.578 1.2v-2.978c1.615-.592 2.785-1.533 3.511-2.822H2.307v-2.8zm5.245 11.289h1.822V12.51h2.822v10.266H7.552v-2.844zm7.377-11.289V6.51H9.685v2.133h5.244zm.823 4.978a33.097 33.097 0 0 1 1.444 8.644h-2.733a29.954 29.954 0 0 0-1.622-8.644h2.91z"
              fill="#fff"
            />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M93.596 15.376h2.711l.422-10.378h-3.555l.422 10.378zm-.444 5.178h3.644v-3.645h-3.644v3.645zm5.176-5.645h.468v7.645h-7.644v-7.645h.423L91.091 3h7.721l-.484 11.91z"
              fill="url(#moebej11ia)"
            />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M78.196 9.916a25.71 25.71 0 0 1-1 .15v2.711c.342-.03.676-.066 1-.107a24.156 24.156 0 0 0 1.445-.226c.32-.06.629-.128.928-.2.373-.09.73-.19 1.072-.299.45-.144.872-.303 1.266-.479A7.822 7.822 0 0 0 86.441 8.4c.61-.973 1.054-2.18 1.332-3.623.12-.623.21-1.29.267-2h-7.777a5.589 5.589 0 0 1-1.468 1.702 6.057 6.057 0 0 1-.599.408c-.31.185-.643.348-1 .49v2.845a10.425 10.425 0 0 0 1.094-.355 9.357 9.357 0 0 0 1.484-.734l1.2 2.067a12.611 12.611 0 0 1-2.133.597c-.207.041-.422.081-.645.119zm3.511-4.428h3.022c-.09.241-.189.47-.298.69a5.888 5.888 0 0 1-.88 1.31c-.133.15-.273.29-.422.423l-1.422-2.423zm-5.511-2.71h-2.867v4.91l-4.822 1.756v2.845l4.822-1.756v1.911h2.867V2.777zm-7.467 11.466v2.8h7.423c-.968.836-2.1 1.503-3.4 2-1.347.516-2.873.85-4.578 1v2.822c.693-.055 1.36-.134 2-.236 3.443-.548 6.108-1.764 7.994-3.647l.006-.006c1.887 1.887 4.553 3.105 8 3.653.64.102 1.306.18 2 .236v-2.822c-1.705-.15-3.231-.484-4.579-1-1.299-.497-2.432-1.164-3.399-2h7.422v-2.8h-7.977v-1.289h-2.934v1.289H68.73zm16.821-2h4.068v5.92l.556.05v6.82l-2.16-.174c-3.94-.316-7.28-1.35-9.84-3.25-2.56 1.9-5.9 2.934-9.84 3.25l-2.16.173v-6.82l.555-.049v-3.1l-.222.081V8.044l1.48-.54L66.5 1.112h4.83V.777h6.867v1.504c.12-.153.228-.314.324-.484l.573-1.02h11.118l-.177 2.163c-.208 2.544-.796 4.764-1.898 6.52a9.811 9.811 0 0 1-2.586 2.784zM69.018 3.111l.978 4.2h2.689l-.978-4.2h-2.689z"
              fill="url(#7253w6jipb)"
            />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M59.663.555v2.577h8.044v16.556h-8.044v5.089h-6.89v-5.089H44.73V3.132h8.045V.555h6.889zm-4.89 17.133v5.089h2.89v-5.089h8.044V5.132h-8.044V2.555h-2.89v2.577H46.73v12.556h8.045zm0-9.689v6.822h-5.155V8h5.156zm-3.155 2v2.822h1.156V10h-1.156zm11.2-2v6.822h-5.155V8h5.155zm-3.155 2v2.822h1.155V10h-1.155z"
              fill="url(#3go657vo2c)"
            />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M43.107 17.465H25.396v5.245h17.711v-5.245zm-14.822 2.111v1.2h11.933v-1.2H28.285zm-4.889-.822v5.956h21.711v-5.956h1.156v-6.222h-1.69v-2.378h.534V7.31h.911V1.065H37.73V.332h-6.933v.733h-8.289V7.31h.911v2.844h.511v2.378h-1.666v1.63c.087.036.176.07.266.103v2.978c-.088-.03-.177-.06-.266-.092v1.603h1.133zm2.533-5.155h2.734l.355.933h-4.755v2.222h20v-2.222h-4.756l.356-.933h2.71V8.776H25.93V13.6zm13.756-2.934H28.818v1h10.867v-1zm-8 2.934h5.155l-.355.933H32.04l-.356-.933zm-6.267-5.445h17.69v-2.2h-7.379V5.31h8.29V3.065h-8.29v-.733h-2.933v.733h-8.289V5.31h8.289v.644h-7.378v2.2z"
              fill="url(#8yo9ofbyod)"
            />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M1.085 6.643V1.754h3.733V.332h6.867v1.422h1.244V.332h6.867v1.422h3.733v4.89h.778v6.143l.222.082v1.663h-.266v2.222h.266v3.264l-1.216-.405c.103.854.167 1.718.193 2.593l.061 2.06h-9.371v.51H5.55v-.488H0l1.121-2.755c.286-.7.535-1.4.75-2.097l-1.786.622v-7.19l.222-.08V6.642h.778zm4.51 4.8a5.827 5.827 0 0 1-1.868 2 7.715 7.715 0 0 1-1.642.822v2.978c.127-.044.251-.09.374-.135a13.41 13.41 0 0 0 1.626-.732 10.973 10.973 0 0 0 .578-.333 23.829 23.829 0 0 1-.476 2.513c-.14.578-.303 1.155-.487 1.732a27.42 27.42 0 0 1-.726 2h3.022c.261-.785.491-1.57.69-2.356a31.298 31.298 0 0 0 .711-3.8 29.809 29.809 0 0 0 .177-2h-.645l.01-.012.02-.021a8.895 8.895 0 0 0 .615-.803 8.63 8.63 0 0 0 .955-1.853h7.556a8.961 8.961 0 0 0 2.02 3.153l.03.03a9.832 9.832 0 0 0 .594.55h-1.266a23.805 23.805 0 0 1 .607 2c.422 1.653.656 3.33.702 5.035l.002.054h2.733a26.9 26.9 0 0 0-.315-3.381c-.088-.553-.194-1.1-.317-1.64l-.015-.067a24.742 24.742 0 0 0-.175-.712 14.627 14.627 0 0 0 1.844.778v-2.978a7.712 7.712 0 0 1-1.642-.822 5.828 5.828 0 0 1-1.869-2h3.289v-2.8h-4.511V6.51h3.733V3.754h-3.733V2.332h-2.867v1.422H9.685V2.332H6.818v1.422H3.085V6.51h3.733v2.133H2.307v2.8h3.289zm10.696 4.14c-.16-.66-.34-1.313-.54-1.962h-2.91a29.988 29.988 0 0 1 1.355 5.645c.138.989.226 1.989.267 3h2.733a34.376 34.376 0 0 0-.128-2 33.002 33.002 0 0 0-.777-4.683zm-4.095-3.073H9.374v7.422H7.55v2.845h4.645V12.51zm2.733-6v2.133H9.685V6.51h5.244z"
              fill="url(#lhm05qjmqe)"
            />
            <defs>
              <linearGradient id="moebej11ia" x1="56.045" y1="-.446" x2="56.045" y2="22.554" gradientUnits="userSpaceOnUse">
                <stop offset=".43" stop-color="#7A4CF9" />
                <stop offset=".62" stop-color="#D074F5" />
              </linearGradient>
              <linearGradient id="7253w6jipb" x1="56.045" y1="-.445" x2="56.045" y2="22.555" gradientUnits="userSpaceOnUse">
                <stop offset=".43" stop-color="#7A4CF9" />
                <stop offset=".62" stop-color="#D074F5" />
              </linearGradient>
              <linearGradient id="3go657vo2c" x1="56.045" y1="-.445" x2="56.045" y2="22.555" gradientUnits="userSpaceOnUse">
                <stop offset=".43" stop-color="#7A4CF9" />
                <stop offset=".62" stop-color="#D074F5" />
              </linearGradient>
              <linearGradient id="8yo9ofbyod" x1="56.045" y1="-.446" x2="56.045" y2="22.554" gradientUnits="userSpaceOnUse">
                <stop offset=".43" stop-color="#7A4CF9" />
                <stop offset=".62" stop-color="#D074F5" />
              </linearGradient>
              <linearGradient id="lhm05qjmqe" x1="56.044" y1="-.446" x2="56.044" y2="22.554" gradientUnits="userSpaceOnUse">
                <stop offset=".43" stop-color="#7A4CF9" />
                <stop offset=".62" stop-color="#D074F5" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import gsap from 'gsap';
import { reactive } from 'vue';
defineProps<{ top?: string }>();
const animeData = reactive<
  {
    LotteryName: string;
    Amount: string;
    Currency: string;
    Id: string;
  }[]
>([]);
const animeStyle = reactive({
  LotteryName: '游戏名称游戏名称游戏名称游戏名称',
  Amount: '1000',
  AnimeID: '-1',
  Currency: 'CNY',
  left: '100vw',
  opacity: 1,
  top: '0px'
});
const ts = gsap.timeline();
ts.data = false;

function anime() {
  ts.data = true;
  ts.set(
    animeStyle,
    {
      onComplete() {
        let Lottery = animeData.shift();
        animeStyle.AnimeID = Lottery?.Id || '';
        animeStyle.LotteryName = Lottery?.LotteryName || '';
        animeStyle.Amount = Lottery?.Amount || '0';
        animeStyle.Currency = Lottery?.Currency || '-';
      },
      left: '100vw',
      top: '0px',
      opacity: 0
    },
    0
  )
    .to(animeStyle, { duration: 0.25, left: '0vw', opacity: 1 }, 0.01)
    .to(animeStyle, { duration: 2 }, 0.25)
    .to(animeStyle, { duration: 0.25, opacity: 0, left: '-100%', ease: 'power1.out' }, 2.25)
    .call(() => {
      updateVs();
      if (animeData.length > 0) {
        ts.play(0);
      } else {
        ts.pause(0);
      }
    });
}

function updateVs() {
  const length = animeData.length;
  const vs = Math.max(1, Math.min(10, length / 2.5)); //加速
  ts.timeScale(vs);
}

function addAnime(item: { LotteryName: string; Amount: string; Currency: string; Id: string }) {
  if (item.Id && item.Currency && item.Amount && item.LotteryName && !animeData.find((x) => x.Id == item.Id) && animeStyle.AnimeID != item.Id) {
    animeData.push(item);
    if (!ts.data) {
      anime();
    }
  } else {
    console.warn(item, '暂不支持此类动画');
  }
  if (ts.paused()) {
    ts.play(0);
  } else {
    updateVs();
  }
}
// addAnime({ LotteryName: 'string', Amount: 'string', Currency: 'string', Id: 'string' });
defineExpose({
  addAnime
});
</script>

<style scoped lang="scss">
.anime {
  background-image: linear-gradient(90deg, #7731be00 0, #7731bee6 36%, #7731bee6 64%, #7731be00 100%);
}

</style>
