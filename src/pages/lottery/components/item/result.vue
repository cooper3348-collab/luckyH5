<template>
  <template v-if="typ == 'zodiac'">
    <div
      v-for="data in result"
      :key="data"
      class="f-s f-row f-cc mr1"
      :class="{ ['lh' + (size || 26) + ' wh' + (size || 26)]: true }"
      v-bind="{ lottery_sx: images[numKey(+data, date)] }"
    ></div>
  </template>
  <template v-else-if="typ == 'size'">
    <div
      v-for="(data, idx) in result"
      :key="data"
      class="f-s f-row f-cc mr1"
      :class="{ ['lh' + (size || 26) + ' wh' + (size || 26)]: true }"
      v-bind="{
        lottery_item: BS?.[idx] == 2 ? 'item_4.png' : 'item_2.png'
      }"
    >
      <b class="fz-12">
        {{ BS?.[idx] == 2 ? $t('大') : $t('小') }}
      </b>
    </div>
  </template>
  <template v-else-if="typ == 'sum'">
    <div
      v-for="(data, idx) in result"
      :key="idx"
      class="f-s f-row f-cc mr1"
      :class="[{ ['lh' + (size || 26) + ' wh' + (size || 26)]: true }, rgbValue(data).split('.')[0]]"
    >
      <b class="fz-12">
        {{ data }}
      </b>
    </div>
  </template>
  <template v-else-if="typ == 'oddeven'">
    <div
      v-for="data in result"
      :key="data"
      class="f-s f-row f-cc mr1"
      :class="{ ['lh' + (size || 26) + ' wh' + (size || 26)]: true }"
      v-bind="{
        lottery_item: +data % 2 == 1 ? 'item_4.png' : 'item_2.png'
      }"
    >
      <b class="fz-12">
        {{ +data % 2 == 1 ? $t('单') : $t('双') }}
      </b>
    </div>
  </template>
  <template v-else-if="typ == 'pk'">
    <div
      v-for="data in result"
      :key="data"
      class="f-s f-row f-cc mr1"
      :class="{ ['lh' + (size || 26) + ' wh' + (size || 26)]: true }"
      v-bind="{
        lottery_item: data == 0 ? 'item_5.png' : data == 1 ? 'item_2.png' : 'item_4.png'
      }"
    >
      <b class="fz-12" v-if="data == 0"> {{ $t('和') }} </b>
      <b class="fz-12" v-else-if="data == 1"> {{ $t('龙') }} </b>
      <b class="fz-12" v-else> {{ $t('虎') }}</b>
    </div>
  </template>
  <template v-else-if="typ == 'animal'">
    <div
      v-for="data in result"
      :key="data"
      class="f-s f-row f-cc mr1"
      :style="{
        width: (size || 26) * 1.2 + 'px',
        height: (size || 26) + 'px',
        lineHeight: (size || 26) + 'px'
      }"
      :class="['animal_' + +data]"
    >
      <b class="fz-12" style="opacity: 0">{{ data }}</b>
    </div>
  </template>
  <template v-else>
    <div
      v-for="(data, o) in result"
      :key="data + '_' + o"
      class="f-s f-row f-cc mr1"
      :class="['lh' + (size || 26), resultTyp, resultTyp + '_' + data, ' wh' + (size || 26), { result_box_rgb: resultTyp === 'LHC' && !!symbolAdd }]"
      v-bind="imgbgFun[resultTyp] && imgbgFun[resultTyp](+data)"
    >

      <b
        v-if="resultTyp != 'KC3'"
        class="fz-12"
        :style="{
          color: imgbgFun[resultTyp] && imgbgFun[resultTyp](+data)?.color ? imgbgFun[resultTyp](+data).color : '#000'
        }"
      >
        {{ data }}
      </b>
      <div
        class="f-s f-row f-cc mr1 symbolAdd"
        v-show="resultTyp === 'LHC' && !!symbolAdd"
        :class="{ ['lh' + (size || 26) + ' wh' + (size || 26)]: true }"
        v-bind="{ lottery_sx: images[numKey(+data, date)] }"
      ></div>
    </div>
  </template>
</template>

<script setup lang="ts">
import { onMounted, watch, ref, computed } from 'vue';
import { shengxiao } from '../result/shengxiao';

defineProps<{
  result: (string | number)[];
  resultTyp: string;
  symbolAdd?: true;
  size?: number;
  typ?: 'number' | 'size' | 'oddeven' | 'zodiac' | 'pk' | 'animal' | 'sum';
  BS?: (1 | 2)[];
  totalNum?: number;
  date?: string;
}>();

const emit = defineEmits(['update:animeLoad']);

const { images, numKey } = shengxiao();

const imgbgFun: any = {
  BTSSC: () => ({ lottery_typeicon: 'Hei.png' }),
  SSC: () => ({ lottery_typeicon: 'Hei.png' }),
  PK10: (num: number) => ({
    lottery_item: 'item_' + (5 + Math.min(10, num)) + '.png',
    color: '#fff'
  }),
  C11X5: () => ({ lottery_typeicon: 'Hei.png' }),
  KLSF: (num: number) => ({
    lottery_typeicon: num > 18 ? 'Huang.png' : 'Hei.png'
  }),
  KC3: (num: number) => ({
    lottery_item: 'item_' + (15 + Math.min(6, num)) + '.png',
    color: '#fff'
  }),
  C3D: () => ({ lottery_typeicon: 'Hei.png' }),
  LUK28: () => ({ lottery_typeicon: 'Hei.png' }),
  LHC: (num: number) => {
    let R = [1, 2, 7, 8, 12, 13, 18, 19, 23, 24, 29, 30, 34, 35, 40, 45, 46]; //red
    let B = [3, 4, 9, 10, 14, 15, 20, 25, 26, 31, 36, 37, 41, 42, 47, 48]; //blue
    // let G = [5, 6, 11, 16, 17, 21, 22, 27, 28, 32, 33, 38, 39, 43, 44, 49];
    if (R.indexOf(num) > -1) {
      return { lottery_rgb: 'R.png' };
    } else if (B.indexOf(num) > -1) {
      return { lottery_rgb: 'B.png' };
    } else {
      return { lottery_rgb: 'G.png' };
    }
  }
};
const rgbValue = (name) => {
  const R = [3, 6, 9, 12, 15, 18, 21, 24]; // red
  const B = [2, 5, 8, 11, 17, 20, 23, 26]; // blue
  const G = [1, 4, 7, 10, 16, 19, 22, 25]; // green
  if (name + '' == '') {
    return { lottery_rgb: '' };
  }

  if (R.includes(name)) return 'item_23.png';
  if (B.includes(name)) return 'item_1.png';
  if (G.includes(name)) return 'item_22.png';
  return 'item_0.png'; // 默认值
};
</script>

<style lang="scss" scoped>
.troll-leave-active {
  animation: bounce-in 0.1s;
}
.troll-enter-active {
  animation: bounce-out 0.1s;
}

@keyframes bounce-in {
  0% {
    transform: translateY(-100%);
  }

  100% {
    transform: translateY(0);
  }
}
@keyframes bounce-out {
  0% {
    transform: translateY(0);
  }

  100% {
    transform: translateY(1100%);
  }
}
.dark_green {
  b.fz-12 {
    color: #222939;
  }
}

.RGBALL {
  border-radius: 80px;
  &_0,
  &_2,
  &_4,
  &_6,
  &_8 {
    b {
      color: #fff !important;
    }
    background-color: rgb(236 99 86) !important;
    border: 1px solid rgb(236 99 86);
  }

  &_1,
  &_3,
  &_5,
  &_7,
  &_9 {
    b {
      color: #fff !important;
    }
    border: 1px solid rgb(149 201 63);
    background: rgb(149 201 63) !important;
  }
  &_5,
  &_0 {
    background-image: linear-gradient(167deg, rgb(100 55 191) 50%, transparent 50%, transparent 100%) !important;
  }
}

div.result_box_rgb {
  & + div.result_box_rgb {
    &:last-of-type {
      position: relative;
      margin-left: 24px;
      &::before {
        content: '➕';
        position: absolute;
        left: -20px;
        font-size: 12px;
      }
    }
  }
  .symbolAdd {
    position: absolute;
    transform: scale(1.2) translateY(100%);
  }
}

.animal_1 {
  // background-image: url(@/assets/images/home/pk6/image1.png);
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
}
.animal_2 {
  // background-image: url(@/assets/images/home/pk6/image2.png);
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
}
.animal_3 {
  // background-image: url(@/assets/images/home/pk6/image3.png);
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
}
.animal_4 {
  // background-image: url(@/assets/images/home/pk6/image4.png);
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
}
.animal_5 {
  // background-image: url(@/assets/images/home/pk6/image5.png);
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
}
.animal_6 {
  // background-image: url(@/assets/images/home/pk6/image6.png);
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
}
.item_0 {
  color: #b5b1c6;
  background-color: #f7fbff;
  border-width: 1px;
  border-radius: 50%;
  border-color: #b5b1c6;
}
.item_22 {
  color: #18c66b;
  background-color: #e7fbef;
  border-width: 1px;
  border-radius: 50%;
  border-color: #18c66b;
}
.item_23 {
  color: #ff6363;
  background-color: #ffefef;
  border-width: 1px;
  border-radius: 50%;
  border-color: #ff6363;
}
.item_1 {
  color: #0094ef;
  background-color: #e7f7ff;
  border-width: 1px;
  border-radius: 50%;
  border-color: #0094ef;
}
</style>
