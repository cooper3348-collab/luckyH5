<template>
  <view>
    <div class="f-row f-a-c" v-show="showTyp === 'pk'">
      <view v-for="item in pks[0]" :key="item" :style="size" class="f-row p-r f-cc fz-12 leading-[24rpx] font-[600] bg-size-[100%,100%]">
        <umy-img
          class="p-a w-[100%] h-[100%]"
          :src="
            item == 0 ? 'static/lottery/typeicon/item_5.png' : item == 1 ? 'static/lottery/typeicon/item_2.png' : 'static/lottery/typeicon/item_4.png'
          "
        ></umy-img>
        <span class="fz-12 p-r z-2" v-if="item == 0"> {{ $t('和') }} </span>
        <span class="fz-12 p-r z-2" v-else-if="item == 1"> {{ $t('龙') }} </span>
        <span class="fz-12 p-r z-2" v-else> {{ $t('虎') }}</span>
      </view>
    </div>
    <div class="f-row f-a-c" v-show="showTyp === 'oddeven'">
      <div
        v-for="(item, index) in result.map((x) => +x % 2)"
        :key="'data' + index"
        class="f-row p-r f-cc fz-12 leading-[24rpx] font-[600]"
        :style="size"
      >
        <umy-img
          class="p-a w-[100%] h-[100%]"
          :src="item == 1 ? 'static/lottery/typeicon/item_2.png' : 'static/lottery/typeicon/item_4.png'"
        ></umy-img>
        <span class="fz-12 z-2 p-r">
          {{ +item % 2 == 1 ? $t('单') : $t('双') }}
        </span>
      </div>
    </div>
    <div class="f-row f-a-c" v-show="showTyp === 'size'">
      <div
        v-for="(item, index) in result.map((x) => (+x >= BsBorder ? 2 : 1))"
        :key="item + index"
        class="f-row p-r f-cc fz-12 leading-[24rpx] font-[600]"
        :style="size"
      >
        <umy-img
          class="p-a w-[100%] h-[100%]"
          :src="item == 1 ? 'static/lottery/typeicon/item_2.png' : 'static/lottery/typeicon/item_4.png'"
        ></umy-img>
        <span class="fz-12 z-2 p-r">
          {{ item == 2 ? $t('大') : $t('小') }}
        </span>
      </div>
    </div>
  </view>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { pkResult } from '.';

export default defineComponent({
  props: ['size', 'showTyp', 'BsBorder', 'size', 'result', 'TypCode'],
  name: 'ItemOther',
  setup(props) {
    const pks = pkResult(props.result, props.TypCode);
    const result=props.result
    return { pks,result };
  }
});
</script>
