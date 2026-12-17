<template>
  <div class="h-[92rpx] bg-[#fff]">
    <scroll-view
      scroll-x
      scroll-with-animation
      :scroll-into-view="'r_tab_' + gamesType[Math.max(0, gamesType.findIndex((x) => x.value == modelValue) - 1)].value"
      :show-scrollbar="false"
      class="w-[100%] h-[100%] px-[20rpx]"
    >
      <div class="myTabs">
        <div
          v-for="item in gamesType"
          :id="`r_tab_${item.value}`"
          :key="item.value"
          class="flex-1 f-row f-a-c px-[10rpx_20rpx] py-[6rpx] item mr-[10rpx]"
          :class="{ active: item.value == modelValue }"
          @tap="changeTab(item.value)"
        >
          <umy-img class="w-[48rpx] h-[48rpx]" :src="getGameImageUrl(item.icon)" />
          <div class="text-n">{{ $t(item.name) }}</div>
        </div>
      </div>
    </scroll-view>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  props: {
    modelValue: {
      type: Number,
      required: true
    }
  },
  emits: ['update:modelValue'],
  setup(props, ctx) {
    function getGameImageUrl(game: string) {
      console.log(game);

      return `src/static/lottery/icons/game/${game}.png`;
    }

    const gamesType = [
      { name: '<t=足球', icon: 'football', value: 1 },
      { name: '<t=篮球', icon: 'basketball', value: 3 },
      { name: '<t=网球', icon: 'tennis', value: 5 },
      { name: '<t=棒球', icon: 'baseball', value: 7 },
      { name: '<t=板球', icon: 'cricket', value: 14 }
    ];

    function changeTab(value: number) {
      ctx.emit('update:modelValue', value);
    }
    return {
      getGameImageUrl,
      gamesType,
      changeTab
    };
  }
});
</script>

<style lang="scss" scoped>
.myTabs {
  display: flex;
  align-items: center;
  height: 92rpx;
  white-space: nowrap;
  .item {
    background-color: #f5f5f5;
    border-radius: 24rpx;
  }
  .active {
    color: #fff;
    background-color: var(--theme-color, #0c186c);
  }
}
</style>
