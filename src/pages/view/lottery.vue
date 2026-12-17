<template>
  <umy-theme class="home text-[#000]">
    <view-head v-if="!theme.isElectricFamily" />
    <electric-head v-else :title="decodeURIComponent(data.ShowName)" />
    <back-page>
      <view class="p-[20rpx_15rpx] z-4 bg-[#fff] p-s inset-[-2rpx_0_0_0]">
        <umy-search @search="(val) => (searchKey = val)" :placeholder="$t('请输入彩票名称')" :clearable="true" />
      </view>
      <view class="f-col f-a-c bg-[#fff] over"
        :class="[theme.getTheme != ' electric_purple' ? 'h-[var(--layout-view-h)]' : 'h-[var(--layout-view-h)]']">
        <plat-list id="platList" :code="'LOTTERY'" :items="items" @posList="posList" :hide-type="true"
          :search-key="searchKey" :select-key="selectKey" />
      </view>
    </back-page>
  </umy-theme>
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, onMounted, provide, ref } from 'vue';
import { gameCity } from '@/pages/view/home/game';
import PlatList from '@/pages/view/casino/PlatList.vue';
import BackPage from '@/pages/view/back-page.vue';
import viewHead from '@/pages/view/head.vue';
import { onLoad } from '@dcloudio/uni-app';
import { useTheme } from '@/store';
import { electricHead } from './heads';

export default defineComponent({
  components: { viewHead, BackPage, PlatList, electricHead },
  setup(props, context) {
    const { citys, getGameCity } = gameCity();
    const items = computed(() => (citys.list.find((x) => x.Code === 'LOTTERY')?.PlatList ?? []).filter((x) => x.Code != 'LUK28'));
    const theme = useTheme();
    const searchKey = ref('');

    onMounted(getGameCity);
    const data = ref<any>({});
    const selectKey = ref('');
    onLoad((opt) => {
      data.value = opt as any;
      selectKey.value = data.value.Select;
    });
    const scrollTop = ref<any>();

    const call = ref({
      end: () => {
        console.log('到底了');
      }
    });
    provide('pageCall', call);

    return {
      data,
      citys,
      items,
      scrollTop,
      searchKey,
      selectKey,
      call,
      posList() {
        scrollTop.value = '';
        nextTick(() => {
          scrollTop.value = 'platList';
        });
      },
      theme
    };
  }
});
</script>

<style scoped lang="scss"></style>
